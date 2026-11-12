import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import {
  getFunctionLinks,
  getFunctionType,
  getFunctionTypes,
  getGroups,
  getNodes,
  getObjects,
  workingCopy,
  type Cmi,
  type CmiObject,
  type DeviceNode,
  type Page,
  type FunctionLink,
  type Group,
  type Hass,
} from "./api";
import { errorText, translator, type TextKey } from "./localize";
import { sharedStyles } from "./styles";

export type Selection =
  | { kind: "node"; entryId: string; node: DeviceNode }
  | {
      kind: "object";
      entryId: string;
      node: number;
      group: string;
      instance: number;
      section: string | null;
    };

// groups with the pages of a function (CORA devices have them too): an object opens into sections
const FUNCTION_GROUPS = new Set(["function", "cora"]);
const PARAMETERS = "parameters";
// the folder above a list of bus objects, by the name of its class
const PARENT_PREFIXES: [string, string][] = [
  ["can_", "can_bus"],
  ["dl_", "dl_bus"],
  ["modbus_", "modbus"],
];
const FUNCTION_SECTIONS = ["inputs", PARAMETERS, "outputs"];

/** One level of the tree that is read when it is opened. */
interface Branch<T> {
  loading: boolean;
  error?: string;
  items?: T[];
}

export class TreeView extends LitElement {
  @property({ attribute: false }) hass!: Hass;
  @property({ attribute: false }) cmis: Cmi[] = [];
  @property({ attribute: false }) selection: Selection | null = null;
  @property({ attribute: false }) pages: Record<string, Page[]> = {};

  @state() private _open = new Set<string>();
  @state() private _nodes: Record<string, Branch<DeviceNode>> = {};
  @state() private _groups: Record<string, Branch<Group>> = {};
  @state() private _objects: Record<string, Branch<CmiObject>> = {};
  @state() private _links: Record<string, Branch<FunctionLink>> = {};

  private get _t() {
    return translator(this.hass.language);
  }

  /** What is exported, by the paths of the tree: an entry is marked with all above it. */
  private _exported = new Set<string>();
  private _exportedPoints = new Map<string, Set<string>>();

  private _collectExported(): void {
    this._exported = new Set();
    this._exportedPoints = new Map();
    const add = (key: string) => this._exported.add(key);
    for (const [entryId, pages] of Object.entries(this.pages)) {
      for (const page of pages) {
        for (const obj of workingCopy(page).objects) {
          const device = `${entryId}/${obj.node}`;
          const objectClass = `${device}/${obj.object_class}`;
          add(entryId);
          add(device);
          add(objectClass);
          add(`${objectClass}/${obj.instance}`);
          const parent = PARENT_PREFIXES.find(([prefix]) =>
            obj.object_class.startsWith(prefix),
          );
          if (parent) {
            add(`${device}/${parent[1]}`);
          }
          if (obj.object_class === "system") {
            add(`${device}/system_${obj.instance}`);
          }
          if (FUNCTION_GROUPS.has(obj.object_class)) {
            const section = obj.point.startsWith("i")
              ? "inputs"
              : obj.point.startsWith("o")
                ? "outputs"
                : PARAMETERS;
            add(`${objectClass}/${obj.instance}/${section}`);
            const key = `${objectClass}/${obj.instance}`;
            const points = this._exportedPoints.get(key) ?? new Set<string>();
            this._exportedPoints.set(key, points.add(obj.point));
          }
        }
      }
    }
  }

  private _dot(exported: boolean) {
    if (!exported) {
      return nothing;
    }
    const title = this._t("tree.exported");
    return html`<span class="dot" title=${title} aria-label=${title}></span>`;
  }

  protected override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("pages")) {
      this._collectExported();
    }
    if (changed.has("cmis")) {
      for (const cmi of this.cmis) {
        if (!this._nodes[cmi.entry_id]) {
          this._open = new Set(this._open).add(cmi.entry_id);
          void this._loadNodes(cmi.entry_id);
        }
      }
    }
  }

  private async _load<T>(
    read: () => Promise<T[]>,
    store: (branch: Branch<T>) => void,
  ): Promise<void> {
    store({ loading: true });
    try {
      store({ loading: false, items: await read() });
    } catch (err) {
      store({ loading: false, error: errorText(this._t, err) });
    }
  }

  private _loadNodes(entryId: string): Promise<void> {
    return this._load(
      () => getNodes(this.hass, entryId),
      (branch) => {
        this._nodes = { ...this._nodes, [entryId]: branch };
      },
    );
  }

  private _toggle(key: string): boolean {
    const open = new Set(this._open);
    const opened = !open.delete(key);
    if (opened) {
      open.add(key);
    }
    this._open = open;
    return opened;
  }

  private _select(selection: Selection): void {
    this.dispatchEvent(
      new CustomEvent("select-item", { detail: selection, composed: true }),
    );
  }

  private _nodeClicked(entryId: string, node: DeviceNode): void {
    this._select({ kind: "node", entryId, node });
    const key = `${entryId}/${node.node}`;
    if (node.supported && this._toggle(key) && !this._groups[key]) {
      void this._load(
        () => getGroups(this.hass, entryId, node.node),
        (branch) => {
          this._groups = { ...this._groups, [key]: branch };
        },
      );
    }
  }

  private _groupClicked(entryId: string, node: number, group: Group): void {
    const key = `${entryId}/${node}/${group.key}`;
    if (group.system_group !== null) {
      this._select({
        kind: "object",
        entryId,
        node,
        group: group.key,
        instance: group.system_group,
        section: null,
      });
      return;
    }
    if (!group.implemented || !this._toggle(key)) {
      return;
    }
    if (group.folder) {
      if (!this._groups[key]) {
        void this._load(
          () => getGroups(this.hass, entryId, node, group.key),
          (branch) => {
            this._groups = { ...this._groups, [key]: branch };
          },
        );
      }
      return;
    }
    void this._loadObjects(entryId, node, group.key, key);
  }

  private async _loadObjects(
    entryId: string,
    node: number,
    groupKey: string,
    key: string,
  ): Promise<void> {
    const store = (branch: Branch<CmiObject>) => {
      this._objects = { ...this._objects, [key]: branch };
    };
    if (FUNCTION_GROUPS.has(groupKey)) {
      await this._load(
        async () => (await getObjects(this.hass, entryId, node, groupKey)) ?? [],
        store,
      );
      await this._loadFunctionTypes(entryId, node, groupKey, key);
      return;
    }
    // a list carries the current values, so it is read every time it opens, which can take
    // seconds: until then the last known state is shown
    const known = await getObjects(this.hass, entryId, node, groupKey, true).catch(
      () => null,
    );
    if (known) {
      store({ loading: false, items: known });
    }
    try {
      const items = await getObjects(this.hass, entryId, node, groupKey);
      store({ loading: false, items: items ?? [] });
    } catch (err) {
      store({
        loading: false,
        items: known ?? undefined,
        error: errorText(this._t, err),
      });
    }
  }

  /**
   * Name functions without a designation by their type, one after the other as they come in:
   * reading a type can take over a second, and a controller may have many functions.
   */
  private async _loadFunctionTypes(
    entryId: string,
    node: number,
    group: string,
    key: string,
  ): Promise<void> {
    const apply = (types: Record<number, string | null>) => {
      const branch = this._objects[key];
      this._objects = {
        ...this._objects,
        [key]: {
          ...branch,
          loading: false,
          items: branch?.items?.map((other) =>
            types[other.instance]
              ? { ...other, function_type: types[other.instance] }
              : other,
          ),
        },
      };
    };
    const isMissing = (object: CmiObject) => !object.function_type;
    if ((this._objects[key]?.items ?? []).some(isMissing)) {
      // all at once where the option of the C.M.I. allows it
      await getFunctionTypes(this.hass, entryId, node, group).then(
        apply,
        () => undefined,
      );
    }
    const missing = (this._objects[key]?.items ?? []).filter(
      (object) => object.unnamed && isMissing(object),
    );
    for (const object of missing) {
      if (!this._open.has(key)) {
        return;
      }
      try {
        apply({
          [object.instance]: await getFunctionType(
            this.hass,
            entryId,
            node,
            object.instance,
            group,
          ),
        });
      } catch {
        // the number and the placeholder of the device stay
        return;
      }
    }
  }

  /** Forget everything read below a device, after it was refreshed. */
  reloadNode(entryId: string, node: number): void {
    const prefix = `${entryId}/${node}`;
    const without = <T>(branches: Record<string, T>) =>
      Object.fromEntries(
        Object.entries(branches).filter(
          ([key]) => key !== prefix && !key.startsWith(`${prefix}/`),
        ),
      );
    this._groups = without(this._groups);
    this._objects = without(this._objects);
    this._links = without(this._links);
    this._open = new Set(
      [...this._open].filter(
        (key) => key !== prefix && !key.startsWith(`${prefix}/`),
      ),
    );
    void this._loadNodes(entryId);
  }

  private _status<T>(
    branch: Branch<T> | undefined,
    empty: string,
  ): TemplateResult | typeof nothing {
    if (!branch || branch.loading) {
      return html`<div class="status muted small">
        ${this._t("common.loading")}
      </div>`;
    }
    if (branch.error) {
      return html`<div class="status error small">${branch.error}</div>`;
    }
    return branch.items?.length
      ? nothing
      : html`<div class="status muted small">${empty}</div>`;
  }

  private _caret(open: boolean, visible = true): TemplateResult {
    return html`<span class="caret" aria-hidden="true"
      >${visible ? (open ? "▾" : "▸") : ""}</span
    >`;
  }

  private _renderObject(
    entryId: string,
    node: number,
    group: string,
    object: CmiObject,
    depth: number,
  ) {
    const selection = this.selection;
    if (FUNCTION_GROUPS.has(group)) {
      return this._renderFunction(entryId, node, group, object, depth);
    }
    const selected =
      selection?.kind === "object" &&
      selection.entryId === entryId &&
      selection.node === node &&
      selection.group === group &&
      selection.instance === object.instance;
    return html`<li>
      <button
        class="item depth${depth} ${selected ? "selected" : ""}"
        aria-current=${selected ? "true" : "false"}
        @click=${() =>
          this._select({
            kind: "object",
            entryId,
            node,
            group,
            instance: object.instance,
            section: null,
          })}
      >
        ${this._caret(false, false)}
        <span class="name">${object.instance}: ${object.name}</span>
        ${this._dot(
          this._exported.has(`${entryId}/${node}/${group}/${object.instance}`),
        )}
        ${object.has_error
          ? html`<span class="chip error-chip">${this._t("tree.error")}</span>`
          : nothing}
        <span class="value small ${object.has_error ? "error-value" : "muted"}">
          ${object.values.join(" · ")}
        </span>
      </button>
    </li>`;
  }

  private _renderFunction(
    entryId: string,
    node: number,
    group: string,
    object: CmiObject,
    depth: number,
  ): TemplateResult {
    const key = `${entryId}/${node}/${group}/${object.instance}`;
    const open = this._open.has(key);
    const name = object.unnamed
      ? (object.function_type ?? object.name)
      : object.name;
    return html`<li>
      <button
        class="item depth${depth}"
        aria-expanded=${open ? "true" : "false"}
        @click=${() => this._toggle(key)}
      >
        ${this._caret(open)}
        <span class="name">${object.instance}: ${name}</span>
        ${this._dot(this._exported.has(key))}
        ${!object.unnamed && object.function_type
          ? html`<span class="value muted small">${object.function_type}</span>`
          : nothing}
      </button>
      ${open
        ? html`<ul>
            ${FUNCTION_SECTIONS.map((section) =>
              this._renderSection(
                entryId,
                node,
                group,
                object.instance,
                section,
                this._t(`section.${section}` as TextKey),
                depth + 1,
              ),
            )}
          </ul>`
        : nothing}
    </li>`;
  }

  private _renderSection(
    entryId: string,
    node: number,
    group: string,
    instance: number,
    section: string,
    label: string,
    depth: number,
    points?: string[],
  ): TemplateResult {
    const selection = this.selection;
    const selected =
      selection?.kind === "object" &&
      selection.entryId === entryId &&
      selection.node === node &&
      selection.group === group &&
      selection.instance === instance &&
      selection.section === section;
    const hasLinks = section === PARAMETERS;
    const key = `${entryId}/${node}/${group}/${instance}/${section}`;
    const open = hasLinks && this._open.has(key);
    const links = this._links[key];
    // without a password there is nothing to open, the details say why
    const canOpen = hasLinks && !links?.error && links?.items?.length !== 0;
    return html`<li>
      <button
        class="item depth${depth} ${selected ? "selected" : ""}"
        aria-current=${selected ? "true" : "false"}
        @click=${() => {
          this._select({
            kind: "object",
            entryId,
            node,
            group,
            instance,
            section,
          });
          if (hasLinks && this._toggle(key) && !links?.items) {
            void this._load(
              () => getFunctionLinks(this.hass, entryId, node, instance, group),
              (branch) => {
                this._links = { ...this._links, [key]: branch };
              },
            );
          }
        }}
      >
        ${this._caret(open, canOpen)}
        <span class="name">${label}</span>
        ${this._dot(
          this._exported.has(
            `${entryId}/${node}/${group}/${instance}/${section}`,
          ) ||
            (points ?? []).some((point) =>
              this._exportedPoints
                .get(`${entryId}/${node}/${group}/${instance}`)
                ?.has(point),
            ),
        )}
      </button>
      ${open && links?.items?.length
        ? html`<ul>
            ${links.items.map((link) =>
              this._renderSection(
                entryId,
                node,
                group,
                instance,
                link.section,
                link.label,
                depth + 1,
                link.points,
              ),
            )}
          </ul>`
        : nothing}
    </li>`;
  }

  private _renderGroup(
    entryId: string,
    node: number,
    group: Group,
    depth = 2,
  ): TemplateResult {
    const t = this._t;
    const key = `${entryId}/${node}/${group.key}`;
    const open = this._open.has(key);
    const systemSelected =
      group.system_group !== null &&
      this.selection?.kind === "object" &&
      this.selection.entryId === entryId &&
      this.selection.node === node &&
      this.selection.group === group.key;
    const children: Branch<unknown> | undefined = group.folder
      ? this._groups[key]
      : this._objects[key];
    return html`<li>
      <button
        class="item depth${depth} ${systemSelected ? "selected" : ""}"
        ?disabled=${!group.implemented}
        aria-expanded=${open ? "true" : "false"}
        @click=${() => this._groupClicked(entryId, node, group)}
      >
        ${this._caret(open, group.implemented && group.system_group === null)}
        <span class="name">${group.label}</span>
        ${this._dot(this._exported.has(key))}
        ${group.implemented
          ? nothing
          : html`<span class="chip">${t("tree.later")}</span>`}
      </button>
      ${open
        ? html`${this._status(children, t("tree.no_objects"))}
            <ul>
              ${group.folder
                ? this._groups[key]?.items?.map((child) =>
                    this._renderGroup(entryId, node, child, depth + 1),
                  )
                : this._objects[key]?.items?.map((object) =>
                    this._renderObject(
                      entryId,
                      node,
                      group.key,
                      object,
                      depth + 1,
                    ),
                  )}
            </ul>`
        : nothing}
    </li>`;
  }

  private _renderNode(entryId: string, node: DeviceNode) {
    const t = this._t;
    const key = `${entryId}/${node.node}`;
    const open = this._open.has(key);
    const branch = this._groups[key];
    const selected =
      this.selection?.kind === "node" &&
      this.selection.entryId === entryId &&
      this.selection.node.node === node.node;
    return html`<li>
      <button
        class="item depth1 ${selected ? "selected" : ""}"
        title=${node.serial ? t("node.serial_tooltip", { serial: node.serial }) : ""}
        aria-expanded=${open ? "true" : "false"}
        @click=${() => this._nodeClicked(entryId, node)}
      >
        ${this._caret(open, node.supported)}
        <span class="name">${t("tree.can_id", { node: node.node })} · ${node.type}</span>
        ${this._dot(this._exported.has(key))}
        <span class="value muted small">
          ${node.version ? `v${node.version}` : ""}
          ${node.supported ? "" : t("tree.no_menu")}
        </span>
        ${node.changed
          ? html`<span class="chip warning">${t("tree.changed")}</span>`
          : nothing}
      </button>
      ${open
        ? html`${this._status(branch, t("common.none"))}
            <ul>
              ${branch?.items?.map((group) =>
                this._renderGroup(entryId, node.node, group),
              )}
            </ul>`
        : nothing}
    </li>`;
  }

  private _renderCmi(cmi: Cmi) {
    const t = this._t;
    const open = this._open.has(cmi.entry_id);
    const branch = this._nodes[cmi.entry_id];
    return html`<li>
      <button
        class="item depth0"
        aria-expanded=${open ? "true" : "false"}
        @click=${() => this._toggle(cmi.entry_id)}
      >
        ${this._caret(open)}
        <span class="name cmi">${cmi.title}</span>
        ${this._dot(this._exported.has(cmi.entry_id))}
        ${cmi.state === "loaded"
          ? nothing
          : html`<span class="chip warning">${t("cmi.not_loaded")}</span>`}
      </button>
      ${open
        ? html`${this._status(branch, t("tree.no_devices"))}
            <ul>
              ${branch?.items?.map((node) =>
                this._renderNode(cmi.entry_id, node),
              )}
            </ul>`
        : nothing}
    </li>`;
  }

  protected override render() {
    return html`<ul class="root">
      ${this.cmis.map((cmi) => this._renderCmi(cmi))}
    </ul>`;
  }

  static override styles = [
    sharedStyles,
    css`
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .item {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 2px 8px;
        width: 100%;
        text-align: left;
        color: var(--primary-text-color);
        border: 0;
        border-radius: 8px;
        padding: 8px;
      }
      .item:disabled {
        color: var(--secondary-text-color);
        opacity: 1;
      }
      .item.selected {
        background: var(--secondary-background-color);
        box-shadow: inset 3px 0 0 var(--primary-color);
      }
      .depth1 {
        padding-left: 24px;
      }
      .depth2 {
        padding-left: 40px;
      }
      .depth3 {
        padding-left: 56px;
      }
      .depth4 {
        padding-left: 72px;
      }
      .depth5 {
        padding-left: 88px;
      }
      .depth6 {
        padding-left: 104px;
      }
      .caret {
        display: inline-block;
        width: 1em;
        color: var(--secondary-text-color);
      }
      .name {
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .name.cmi {
        font-weight: 500;
      }
      .error-chip {
        color: var(--error-color);
        background: transparent;
        border: 1px solid var(--error-color);
      }
      .error-value {
        color: var(--error-color);
      }
      .dot {
        flex: none;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--primary-color);
      }
      .value {
        margin-left: auto;
        overflow-wrap: anywhere;
      }
      .status {
        padding: 6px 8px 6px 64px;
      }
      @media (max-width: 500px) {
        .depth1 {
          padding-left: 16px;
        }
        .depth2 {
          padding-left: 24px;
        }
        .depth3 {
          padding-left: 32px;
        }
        .depth4 {
          padding-left: 40px;
        }
        .depth5 {
          padding-left: 48px;
        }
        .depth6 {
          padding-left: 56px;
        }
        .status {
          padding-left: 32px;
        }
      }
    `,
  ];
}

if (!customElements.get("ta-cmi-tree-view")) {
  customElements.define("ta-cmi-tree-view", TreeView);
}
