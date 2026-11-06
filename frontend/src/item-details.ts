import { LitElement, css, html, nothing, svg } from "lit";
import { property, state } from "lit/decorators.js";

import {
  getDetails,
  refreshNode,
  sameObject,
  setCredentials,
  workingCopy,
  type Details,
  type DeviceNode,
  type Hass,
  type Level,
  type Page,
  type PageObject,
  type Point,
} from "./api";
import { errorText, pointLabel, translator, type TextKey } from "./localize";
import type { PageStore } from "./page-store";
import { sharedStyles } from "./styles";

const DEFAULT_SCAN_INTERVAL = 30;
const NEW_PAGE = "__new_page__";

// inline: the icon elements of Home Assistant are not guaranteed to be loaded in a panel
const EXPORT_ICON = svg`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23,12L19,8V11H10V13H19V16M1,18V6C1,4.89 1.9,4 3,4H15A2,2 0 0,1 17,6V9H15V6H3V18H15V15H17V18A2,2 0 0,1 15,20H3A2,2 0 0,1 1,18Z"/></svg>`;

const REMOVE_ICON = svg`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M7,13V11H17V13H7M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z"/></svg>`;

// the value an object stands for: naming it in the description would only repeat the object
const MAIN_POINT = "value";

/** Summary and current values of an object, and its links to API pages. */
export class ObjectDetails extends LitElement {
  @property({ attribute: false }) hass!: Hass;
  @property() entryId = "";
  @property({ type: Number }) node = 0;
  @property() group = "";
  @property({ type: Number }) instance = 0;
  @property() section: string | null = null;
  @property({ attribute: false }) pages: Page[] = [];
  @property({ attribute: false }) store!: PageStore;

  @state() private _details: Details | null = null;
  @state() private _error = "";
  @state() private _loading = false;
  // the data point being exported and whether it goes on a new page
  @state() private _exporting: string | null = null;
  @state() private _creatingPage = false;
  @state() private _newPageName = "";

  private get _t() {
    return translator(this.hass.language);
  }

  private get _managedPages(): Page[] {
    return this.pages
      .filter((page) => page.managed)
      .sort((a, b) =>
        workingCopy(a).title.localeCompare(workingCopy(b).title),
      );
  }

  protected override willUpdate(changed: Map<string, unknown>): void {
    if (
      ["entryId", "node", "group", "instance", "section"].some((key) =>
        changed.has(key),
      )
    ) {
      void this._load(false);
    }
  }

  private get _requestKey(): string {
    return [this.entryId, this.node, this.group, this.instance, this.section].join("/");
  }

  private async _load(refresh: boolean): Promise<void> {
    const request = this._requestKey;
    this._loading = true;
    this._error = "";
    if (!refresh) {
      this._details = null;
      this._closeExport();
    }
    try {
      const details = await getDetails(
        this.hass,
        this.entryId,
        this.node,
        this.group,
        this.instance,
        this.section,
        refresh,
      );
      // an answer for an object that is no longer selected must not replace the current one
      if (request === this._requestKey) {
        this._details = details;
      }
    } catch (err) {
      if (request === this._requestKey) {
        this._error = errorText(this._t, err);
      }
    } finally {
      this._loading = false;
    }
  }

  private _pointLabel(point: Point): string {
    return point.label ?? pointLabel(this._t, this.group, point.point ?? "");
  }

  private _description(point: Point): string {
    const name = this._details?.name ?? "";
    return point.point === MAIN_POINT
      ? name
      : `${name} ${this._pointLabel(point)}`.trim();
  }

  private _object(point: Point): PageObject {
    return {
      node: this.node,
      object_class: this.group,
      instance: this.instance,
      point: point.point ?? "",
      description: this._description(point),
      writable: false,
    };
  }

  private async _edit(
    page: Page,
    change: (objects: PageObject[]) => PageObject[],
  ): Promise<void> {
    this._error = "";
    try {
      await this.store.edit(this.entryId, page.id, (draft) => ({
        objects: change(draft.objects),
      }));
    } catch (err) {
      this._error = errorText(this._t, err);
    }
  }

  private _addToPage(page: Page, point: Point): void {
    const wanted = this._object(point);
    this._closeExport();
    void this._edit(page, (objects) => [
      ...objects.filter((obj) => !sameObject(obj, wanted)),
      wanted,
    ]);
  }

  private _removeFromPage(page: Page, point: Point): void {
    const wanted = this._object(point);
    void this._edit(page, (objects) =>
      objects.filter((obj) => !sameObject(obj, wanted)),
    );
  }

  private _toggleWritable(page: Page, point: Point, writable: boolean): void {
    const wanted = this._object(point);
    void this._edit(page, (objects) =>
      objects.map((obj) =>
        sameObject(obj, wanted) ? { ...obj, writable } : obj,
      ),
    );
  }

  private async _createPage(point: Point): Promise<void> {
    this._error = "";
    try {
      await this.store.create(this.entryId, {
        title: this._newPageName,
        scan_interval: DEFAULT_SCAN_INTERVAL,
        objects: [this._object(point)],
      });
      this._closeExport();
    } catch (err) {
      this._error = errorText(this._t, err);
    }
  }

  private _closeExport(): void {
    this._exporting = null;
    this._creatingPage = false;
    this._newPageName = "";
  }

  private _renderLink(page: Page, point: Point, linked: PageObject) {
    const t = this._t;
    const title = workingCopy(page).title;
    return html`<li class="link">
      <span class="page-title">${title}</span>
      ${point.changeable
        ? html`<label class="check small" title=${t("details.writable_hint")}>
            <input
              type="checkbox"
              .checked=${linked.writable}
              @change=${(event: Event) =>
                this._toggleWritable(
                  page,
                  point,
                  (event.target as HTMLInputElement).checked,
                )}
            />
            ${t("details.writable")}
          </label>`
        : nothing}
      <button
        class="icon danger"
        title=${t("details.remove", { page: title })}
        aria-label=${t("details.remove", { page: title })}
        @click=${() => this._removeFromPage(page, point)}
      >
        ${REMOVE_ICON}
      </button>
    </li>`;
  }

  private _renderExportButton(point: Point, available: Page[]) {
    const t = this._t;
    const open = this._exporting === point.point;
    return html`<button
      class="icon"
      title=${t("details.export")}
      aria-label=${t("details.export")}
      aria-expanded=${open ? "true" : "false"}
      @click=${() => {
        this._closeExport();
        if (!open) {
          this._exporting = point.point;
          this._creatingPage = !available.length;
        }
      }}
    >
      ${EXPORT_ICON}
    </button>`;
  }

  private _renderExportForm(point: Point, available: Page[]) {
    const t = this._t;
    const cancel = html`<button type="button" @click=${this._closeExport}>
      ${t("common.cancel")}
    </button>`;
    if (this._creatingPage) {
      return html`<form
        class="row export-form"
        @submit=${(event: Event) => {
          event.preventDefault();
          void this._createPage(point);
        }}
      >
        <input
          class="grow"
          type="text"
          aria-label=${t("details.new_page_name")}
          placeholder=${t("details.new_page_name")}
          .value=${this._newPageName}
          @input=${(event: Event) => {
            this._newPageName = (event.target as HTMLInputElement).value;
          }}
        />
        <button class="primary" ?disabled=${!this._newPageName.trim()}>
          ${t("details.create_page")}
        </button>
        ${cancel}
      </form>`;
    }
    return html`<div class="row export-form">
      <select
        class="grow"
        aria-label=${t("details.choose_page")}
        @change=${(event: Event) => {
          const choice = (event.target as HTMLSelectElement).value;
          const page = available.find((other) => other.id === choice);
          if (page) {
            this._addToPage(page, point);
          } else if (choice === NEW_PAGE) {
            this._creatingPage = true;
          }
        }}
      >
        <option value="" selected disabled>${t("details.choose_page")}</option>
        ${available.map(
          (page) =>
            html`<option value=${page.id}>${workingCopy(page).title}</option>`,
        )}
        <option value=${NEW_PAGE}>+ ${t("details.new_page")}</option>
      </select>
      ${cancel}
    </div>`;
  }

  private _renderPoint(point: Point) {
    const t = this._t;
    const label = this._pointLabel(point);
    if (point.point === null) {
      return html`<div class="point-head">
        <span class="point-label">${label}</span>
        <span class="point-value">${point.value ?? "–"}</span>
        <span class="icon-gap"></span>
      </div>`;
    }
    const wanted = this._object(point);
    const links = this._managedPages.flatMap((page) => {
      const linked = workingCopy(page).objects.find((obj) =>
        sameObject(obj, wanted),
      );
      return linked ? [{ page, linked }] : [];
    });
    const available = this._managedPages.filter(
      (page) => !links.some((link) => link.page.id === page.id),
    );
    return html`<div class="point">
      <div class="point-head">
        <span class="point-label">${label}</span>
        ${point.value !== null
          ? html`<span class="point-value">${point.value}</span>`
          : html`<span class="point-value muted" title=${t("details.no_value")}>–</span>`}
        ${this._renderExportButton(point, available)}
      </div>
      ${links.length
        ? html`<ul>
            ${links.map(({ page, linked }) =>
              this._renderLink(page, point, linked),
            )}
          </ul>`
        : nothing}
      ${this._exporting === point.point
        ? this._renderExportForm(point, available)
        : nothing}
    </div>`;
  }

  protected override render() {
    const t = this._t;
    const details = this._details;
    if (this._error && !details) {
      return html`<div class="error">${this._error}</div>`;
    }
    if (!details) {
      return html`<div class="muted">${t("common.loading")}</div>`;
    }
    return html`
      <div class="row">
        <h2>${details.instance}: ${details.name}</h2>
        ${details.pair ? html`<span class="chip">${t("tree.pair")}</span>` : nothing}
        <span class="spacer"></span>
        <button ?disabled=${this._loading} @click=${() => this._load(true)}>
          ${t("common.refresh")}
        </button>
      </div>
      ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
      <h3>${t("details.summary")}</h3>
      <dl>
        ${Object.entries(details.fields).map(
          ([key, value]) =>
            html`<dt>${t(`field.${key}` as TextKey)}</dt>
              <dd>${value ?? "–"}</dd>`,
        )}
      </dl>
      ${details.settings.length
        ? html`<details>
            <summary>${t("details.settings")}</summary>
            <dl>
              ${details.settings.map(
                (row) =>
                  html`<dt>${row.label ?? row.section ?? ""}</dt>
                    <dd>${row.value}</dd>`,
              )}
            </dl>
          </details>`
        : nothing}
      <h3>
        ${this.section
          ? t(`section.${this.section}` as TextKey)
          : t("details.values")}
      </h3>
      ${details.points.length
        ? nothing
        : html`<p class="muted small">${t("details.empty")}</p>`}
      ${details.points.map((point, position) => {
        const heading = point.section ?? null;
        const previous = details.points[position - 1]?.section ?? null;
        return html`${heading && heading !== previous
          ? html`<div class="point-section muted small">${heading}</div>`
          : nothing}
        ${this._renderPoint(point)}`;
      })}
      ${this.pages.some((page) => page.managed && page.draft)
        ? html`<p class="muted small">${t("details.draft_hint")}</p>`
        : nothing}
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      .point-section {
        margin-top: 8px;
      }
      .icon-gap {
        flex: none;
        width: 32px;
      }
      .point-head,
      .link {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 32px;
      }
      .point-label {
        flex: 1 1 auto;
        min-width: 0;
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .point-value {
        text-align: right;
        overflow-wrap: anywhere;
      }
      button.icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 32px;
        height: 32px;
        min-height: 0;
        padding: 0;
        border: 0;
      }
      button.icon[aria-expanded="true"] {
        background: var(--secondary-background-color);
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .link {
        padding-left: 16px;
        font-size: 0.875rem;
      }
      .page-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .link label.check {
        min-height: 0;
        white-space: nowrap;
      }
      .export-form {
        padding-left: 16px;
        margin: 4px 0 8px;
      }
      .grow {
        flex: 1 1 160px;
        min-width: 0;
      }
      details {
        margin-top: 12px;
      }
      summary {
        cursor: pointer;
        color: var(--primary-color);
        margin-bottom: 8px;
      }
    `,
  ];
}

const LEVELS: Level[] = ["fachmann", "experte"];

/** Facts about a device, its passwords and the refresh of its cache. */
export class NodeDetails extends LitElement {
  @property({ attribute: false }) hass!: Hass;
  @property() entryId = "";
  @property({ attribute: false }) node!: DeviceNode;

  @state() private _passwords: Partial<Record<Level, string>> = {};
  @state() private _stored: Record<Level, boolean> = {
    fachmann: false,
    experte: false,
  };
  @state() private _errors: Partial<Record<Level, string>> = {};
  @state() private _busy = false;

  private get _t() {
    return translator(this.hass.language);
  }

  protected override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("node")) {
      this._stored = { ...this.node.credentials };
      this._passwords = {};
      this._errors = {};
    }
  }

  private async _save(level: Level, password: string | null): Promise<void> {
    this._busy = true;
    this._errors = { ...this._errors, [level]: undefined };
    try {
      await setCredentials(
        this.hass,
        this.entryId,
        this.node.node,
        level,
        password,
      );
      this._stored = { ...this._stored, [level]: password !== null };
      this._passwords = { ...this._passwords, [level]: "" };
    } catch (err) {
      this._errors = { ...this._errors, [level]: errorText(this._t, err) };
    } finally {
      this._busy = false;
    }
  }

  private async _refresh(): Promise<void> {
    this._busy = true;
    try {
      await refreshNode(this.hass, this.entryId, this.node.node);
      this.dispatchEvent(
        new CustomEvent("node-refreshed", {
          detail: { entryId: this.entryId, node: this.node.node },
          composed: true,
        }),
      );
    } finally {
      this._busy = false;
    }
  }

  private _renderLevel(level: Level) {
    const t = this._t;
    const password = this._passwords[level] ?? "";
    return html`<form
      class="level"
      @submit=${(event: Event) => {
        event.preventDefault();
        void this._save(level, password);
      }}
    >
      <div class="row">
        <label for=${level}>${t(`node.level.${level}`)}</label>
        ${this._stored[level]
          ? html`<span class="chip">${t("node.stored")}</span>`
          : nothing}
      </div>
      <div class="row">
        <input
          id=${level}
          type="password"
          autocomplete="off"
          .value=${password}
          @input=${(event: Event) => {
            this._passwords = {
              ...this._passwords,
              [level]: (event.target as HTMLInputElement).value,
            };
          }}
        />
        <button ?disabled=${this._busy || !password}>${t("node.save")}</button>
        ${this._stored[level]
          ? html`<button
              type="button"
              class="danger"
              ?disabled=${this._busy}
              @click=${() => this._save(level, null)}
            >
              ${t("node.remove")}
            </button>`
          : nothing}
      </div>
      ${this._errors[level]
        ? html`<div class="error small">${this._errors[level]}</div>`
        : nothing}
    </form>`;
  }

  protected override render() {
    const t = this._t;
    const node = this.node;
    return html`
      <div class="row">
        <h2>${t("tree.can_id", { node: node.node })} · ${node.type}</h2>
        <span class="spacer"></span>
        ${node.supported
          ? html`<button ?disabled=${this._busy} @click=${this._refresh}>
              ${t("node.refresh")}
            </button>`
          : nothing}
      </div>
      <h3>${t("node.title")}</h3>
      <dl>
        <dt>${t("node.type")}</dt>
        <dd>${node.type}</dd>
        <dt>${t("node.version")}</dt>
        <dd>${node.version ?? "–"}</dd>
        <dt>${t("node.serial")}</dt>
        <dd>${node.serial ?? "–"}</dd>
      </dl>
      ${node.supported
        ? html`<h3>${t("node.credentials")}</h3>
            <p class="muted small">${t("node.credentials_hint")}</p>
            ${LEVELS.map((level) => this._renderLevel(level))}`
        : html`<p class="muted">${t("tree.no_menu")}</p>`}
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      .level {
        margin-top: 12px;
      }
      .level label {
        font-weight: 500;
      }
      .level .row + .row {
        margin-top: 4px;
      }
    `,
  ];
}

if (!customElements.get("ta-cmi-object-details")) {
  customElements.define("ta-cmi-object-details", ObjectDetails);
}
if (!customElements.get("ta-cmi-node-details")) {
  customElements.define("ta-cmi-node-details", NodeDetails);
}
