import {
  LitElement,
  css,
  html,
  nothing,
  svg,
  type TemplateResult,
} from "lit";
import { property, state } from "lit/decorators.js";

import {
  MAX_PASSWORD_LENGTH,
  MAX_TEXT_LENGTH,
  getDetails,
  refreshNode,
  sameObject,
  setCredentials,
  setMessageMonitoring,
  workingCopy,
  type Details,
  type DeviceNode,
  type Hass,
  type Level,
  type OnError,
  type Page,
  type PageObject,
  type Point,
  type Schedule,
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

/** A line of the values: most stand for one data point, a line of a schedule for several. */
interface Row {
  id: string;
  label: string;
  value: TemplateResult | string | null;
  emptyHint?: string;
  objects: PageObject[];
  changeable: boolean;
  hint?: string;
  /** An action: exporting it asks first, like the menu of the controller when pressing it. */
  action?: boolean;
  onError?: { modes: OnError[]; default: OnError };
}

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
  // the name being edited in a line: which one, and its text so far
  @state() private _editing: string | null = null;
  @state() private _editName = "";

  private get _t() {
    return translator(this.hass.language);
  }

  private _focused = false;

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

  private _newObject(point: string, description: string): PageObject {
    return {
      node: this.node,
      object_class: this._details?.object_class ?? this.group,
      instance: this._details?.instance ?? this.instance,
      point,
      description,
      writable: false,
    };
  }

  private _pointRow(point: Point): Row {
    const label = this._pointLabel(point);
    const name = this._details?.name ?? "";
    // the label of a system value says it all, its list is only a grouping
    const description = this._details?.object_class
      ? label
      : point.point === MAIN_POINT
        ? name
        : `${name} ${label}`.trim();
    return {
      id: point.point ?? label,
      label,
      value: point.value,
      emptyHint: point.action ? undefined : this._t("details.no_value"),
      action: point.action,
      onError: point.on_error,
      objects: point.point
        ? [
            {
              ...this._newObject(point.point, description),
              ...(point.on_error ? { on_error: point.on_error.default } : {}),
            },
          ]
        : [],
      changeable: point.changeable,
    };
  }

  private _scheduleRows(schedule: Schedule): Row[] {
    const t = this._t;
    const program = schedule.programs.find((other) => other.selected)?.label ?? "";
    const prefix = `${this._details?.name ?? ""} P${program}`.trim();
    const days: Row = {
      id: "days",
      label: t("schedule.days"),
      value: html`<span class="days">
        ${schedule.days.map(
          (day) =>
            html`<span class="day ${day.active ? "active" : ""}">${day.label}</span>`,
        )}
      </span>`,
      objects: schedule.days.map((day) =>
        this._newObject(day.point, `${prefix} ${day.label}`),
      ),
      changeable: true,
    };
    const windows = schedule.windows.map((window, position): Row => {
      const number = position + 1;
      return {
        id: `window${number}`,
        label: t("schedule.window", { number }),
        value: `${window.begin.value} – ${window.end.value}`,
        objects: [
          this._newObject(
            window.begin.point,
            `${prefix} F${number} ${t("schedule.begin")}`,
          ),
          this._newObject(
            window.end.point,
            `${prefix} F${number} ${t("schedule.end")}`,
          ),
        ],
        changeable: true,
      };
    });
    const all: Row = {
      id: "all",
      label: t("schedule.program_all"),
      value: null,
      objects: [...days.objects, ...windows.flatMap((row) => row.objects)],
      changeable: true,
      hint: t("schedule.hint"),
    };
    return [all, days, ...windows];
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

  private _confirmed(row: Row): boolean {
    return (
      !row.action ||
      confirm(this._t("details.action_confirm", { name: row.label }))
    );
  }

  /** Add what is not on the page yet; what is there keeps its name and setting. */
  private _addToPage(page: Page, row: Row): void {
    this._closeExport();
    if (!this._confirmed(row)) {
      return;
    }
    void this._edit(page, (objects) => [
      ...objects,
      ...row.objects.filter(
        (wanted) => !objects.some((obj) => sameObject(obj, wanted)),
      ),
    ]);
  }

  private _removeFromPage(page: Page, row: Row): void {
    void this._edit(page, (objects) =>
      objects.filter(
        (obj) => !row.objects.some((wanted) => sameObject(obj, wanted)),
      ),
    );
  }

  private _toggleWritable(page: Page, row: Row, writable: boolean): void {
    void this._edit(page, (objects) =>
      objects.map((obj) =>
        row.objects.some((wanted) => sameObject(obj, wanted))
          ? { ...obj, writable }
          : obj,
      ),
    );
  }

  private _startEditing(key: string, name: string): void {
    this._editing = key;
    this._editName = name;
  }

  /** Save the name; an empty one keeps the old name, as a value on a page needs one. */
  private _saveName(page: Page, row: Row): void {
    const name = this._editName.trim();
    this._editing = null;
    if (name) {
      void this._edit(page, (objects) =>
        objects.map((obj) =>
          sameObject(obj, row.objects[0]) ? { ...obj, description: name } : obj,
        ),
      );
    }
  }

  private _renderOnError(page: Page, row: Row, linked: PageObject) {
    const t = this._t;
    if (!row.onError) {
      return nothing;
    }
    const current = linked.on_error ?? "unavailable";
    // a mode set earlier stays selectable, even if the setting on the controller changed since
    const modes = row.onError.modes.includes(current)
      ? row.onError.modes
      : [...row.onError.modes, current];
    return html`<select
      class="on-error small"
      title=${t("on_error.label")}
      aria-label=${t("on_error.label")}
      @change=${(event: Event) => {
        const onError = (event.target as HTMLSelectElement).value as OnError;
        void this._edit(page, (objects) =>
          objects.map((obj) =>
            sameObject(obj, row.objects[0]) ? { ...obj, on_error: onError } : obj,
          ),
        );
      }}
    >
      ${modes.map(
        (mode) =>
          html`<option value=${mode} ?selected=${mode === current}>
            ${t(`on_error.${mode}`)}
          </option>`,
      )}
    </select>`;
  }

  private _renderName(page: Page, row: Row, name: string) {
    const t = this._t;
    const key = `${page.id}/${row.id}`;
    if (this._editing !== key) {
      return html`<button
        class="name"
        title=${t("details.edit_name", { name })}
        aria-label=${t("details.edit_name", { name })}
        @click=${() => this._startEditing(key, name)}
      >
        ${name}
      </button>`;
    }
    return html`<input
      class="name-input"
      type="text"
      maxlength=${MAX_TEXT_LENGTH}
      aria-label=${t("details.edit_name", { name })}
      .value=${this._editName}
      @input=${(event: Event) => {
        this._editName = (event.target as HTMLInputElement).value;
      }}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === "Enter") {
          (event.target as HTMLInputElement).blur();
        } else if (event.key === "Escape") {
          // nothing is left to save when the field loses the focus by going away
          this._editing = null;
        }
      }}
      @blur=${() => {
        if (this._editing === key) {
          this._saveName(page, row);
        }
      }}
    />`;
  }

  protected override updated(): void {
    const input = this.renderRoot.querySelector<HTMLInputElement>(".name-input");
    if (input && !this._focused) {
      input.focus();
      input.select();
      this._focused = true;
    } else if (!input) {
      this._focused = false;
    }
  }

  private async _createPage(row: Row): Promise<void> {
    if (!this._confirmed(row)) {
      this._closeExport();
      return;
    }
    this._error = "";
    try {
      await this.store.create(this.entryId, {
        title: this._newPageName,
        scan_interval: DEFAULT_SCAN_INTERVAL,
        objects: row.objects,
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

  private _renderLink(page: Page, row: Row, linked: PageObject[]) {
    const t = this._t;
    const title = workingCopy(page).title;
    const partly = linked.length < row.objects.length;
    return html`<li class="link">
      <span class="page-title">
        ${title}
        ${partly
          ? html`<span class="chip">${t("details.partly")}</span>`
          : nothing}
      </span>
      ${row.objects.length === 1
        ? this._renderName(page, row, linked[0].description)
        : html`<span class="spacer"></span>`}
      ${this._renderOnError(page, row, linked[0])}
      ${row.changeable
        ? html`<label class="check small" title=${t("details.writable_hint")}>
            <input
              type="checkbox"
              .checked=${linked.every((obj) => obj.writable)}
              @change=${(event: Event) =>
                this._toggleWritable(
                  page,
                  row,
                  (event.target as HTMLInputElement).checked,
                )}
            />
            ${t("details.writable")}
          </label>`
        : nothing}
      ${partly
        ? html`<button
            class="icon"
            title=${t("details.complete")}
            aria-label=${t("details.complete")}
            @click=${() => this._addToPage(page, row)}
          >
            ${EXPORT_ICON}
          </button>`
        : nothing}
      <button
        class="icon danger"
        title=${t("details.remove", { page: title })}
        aria-label=${t("details.remove", { page: title })}
        @click=${() => this._removeFromPage(page, row)}
      >
        ${REMOVE_ICON}
      </button>
    </li>`;
  }

  private _renderExportButton(row: Row, available: Page[]) {
    const t = this._t;
    const open = this._exporting === row.id;
    return html`<button
      class="icon"
      title=${t("details.export")}
      aria-label=${t("details.export")}
      aria-expanded=${open ? "true" : "false"}
      @click=${() => {
        this._closeExport();
        if (!open) {
          this._exporting = row.id;
          this._creatingPage = !available.length;
        }
      }}
    >
      ${EXPORT_ICON}
    </button>`;
  }

  private _renderExportForm(row: Row, available: Page[]) {
    const t = this._t;
    const cancel = html`<button type="button" @click=${this._closeExport}>
      ${t("common.cancel")}
    </button>`;
    const hint = row.hint
      ? html`<p class="muted small export-hint">${row.hint}</p>`
      : nothing;
    if (this._creatingPage) {
      return html`${hint}<form
          class="row export-form"
          @submit=${(event: Event) => {
            event.preventDefault();
            void this._createPage(row);
          }}
        >
          <input
            class="grow"
            type="text"
            maxlength=${MAX_TEXT_LENGTH}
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
    return html`${hint}
      <div class="row export-form">
        <select
          class="grow"
          aria-label=${t("details.choose_page")}
          @change=${(event: Event) => {
            const choice = (event.target as HTMLSelectElement).value;
            const page = available.find((other) => other.id === choice);
            if (page) {
              this._addToPage(page, row);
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

  private _renderRow(row: Row) {
    if (!row.objects.length) {
      return html`<div class="point-head">
        <span class="point-label">${row.label}</span>
        <span class="point-value">${row.value ?? "–"}</span>
        <span class="icon-gap"></span>
      </div>`;
    }
    const links = this._managedPages.flatMap((page) => {
      const linked = workingCopy(page).objects.filter((obj) =>
        row.objects.some((wanted) => sameObject(obj, wanted)),
      );
      return linked.length ? [{ page, linked }] : [];
    });
    const available = this._managedPages.filter(
      (page) => !links.some((link) => link.page.id === page.id),
    );
    return html`<div class="point">
      <div class="point-head">
        <span class="point-label">${row.label}</span>
        ${row.value !== null
          ? html`<span
              class="point-value ${this._details?.has_error ? "error-value" : ""}"
              >${row.value}</span
            >`
          : row.emptyHint
            ? html`<span class="point-value muted" title=${row.emptyHint}>–</span>`
            : nothing}
        ${this._renderExportButton(row, available)}
      </div>
      ${links.length
        ? html`<ul>
            ${links.map(({ page, linked }) =>
              this._renderLink(page, row, linked),
            )}
          </ul>`
        : nothing}
      ${this._exporting === row.id
        ? this._renderExportForm(row, available)
        : nothing}
    </div>`;
  }

  private _renderSchedule(schedule: Schedule) {
    return html`<div class="tabs" role="tablist">
        ${schedule.programs.map(
          (program) =>
            html`<button
              role="tab"
              class=${program.selected ? "selected" : ""}
              aria-selected=${program.selected ? "true" : "false"}
              title=${this._t("schedule.program", { number: program.label })}
              ?disabled=${this._loading}
              @click=${() => {
                this.section = program.section;
              }}
            >
              ${program.label}
            </button>`,
        )}
      </div>
      ${this._scheduleRows(schedule).map((row) => this._renderRow(row))}`;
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
        <h2>
          ${details.object_class
            ? details.name
            : `${details.instance}: ${details.name}`}
        </h2>
        ${details.pair ? html`<span class="chip">${t("tree.pair")}</span>` : nothing}
        <span class="spacer"></span>
        <button ?disabled=${this._loading} @click=${() => this._load(true)}>
          ${t("common.refresh")}
        </button>
      </div>
      ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
      ${details.has_error
        ? html`<p class="error small" role="status">${t("details.error")}</p>`
        : nothing}
      ${Object.keys(details.fields).length
        ? html`<h3>${t("details.summary")}</h3>
            <dl>
              ${Object.entries(details.fields).map(
                ([key, value]) =>
                  html`<dt>${t(`field.${key}` as TextKey)}</dt>
                    <dd>${value ?? "–"}</dd>`,
              )}
            </dl>`
        : nothing}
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
        ${details.section_label ??
        (this.section
          ? t(`section.${this.section}` as TextKey)
          : t("details.values"))}
      </h3>
      ${details.schedule ? this._renderSchedule(details.schedule) : nothing}
      ${details.points.length || details.schedule
        ? nothing
        : html`<p class="muted small">${t("details.empty")}</p>`}
      ${details.points.map((point, position) => {
        const headingOf = (other?: Point) =>
          other?.action ? t("details.actions") : (other?.section ?? null);
        const heading = headingOf(point);
        const previous = headingOf(details.points[position - 1]);
        return html`${heading && heading !== previous
          ? html`<div class="point-section muted small">${heading}</div>`
          : nothing}
        ${this._renderRow(this._pointRow(point))}`;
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
      .error-value {
        color: var(--error-color);
      }
      .link select.on-error {
        min-height: 24px;
        padding: 2px 4px;
        font-size: 0.75rem;
      }
      .tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-bottom: 8px;
      }
      .tabs button {
        min-width: 36px;
        min-height: 32px;
        padding: 0 8px;
      }
      .tabs button.selected {
        color: var(--text-primary-color, #fff);
        background: var(--primary-color);
        border-color: var(--primary-color);
      }
      .days {
        display: inline-flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 2px;
      }
      .day {
        font-size: 0.75rem;
        padding: 1px 4px;
        border-radius: 4px;
        color: var(--secondary-text-color);
        opacity: 0.6;
      }
      .day.active {
        color: var(--text-primary-color, #fff);
        background: var(--primary-color);
        opacity: 1;
      }
      .export-hint {
        padding-left: 16px;
        margin: 4px 0;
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
        flex: 0 1 auto;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      button.name {
        flex: 1 1 0;
        min-width: 60px;
        min-height: 28px;
        padding: 0 6px;
        border: 0;
        text-align: left;
        color: var(--secondary-text-color);
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      button.name:hover {
        color: var(--primary-color);
      }
      .link .name-input {
        flex: 1 1 0;
        min-width: 60px;
        min-height: 20px;
        padding: 2px 6px;
        font-size: 0.875rem;
      }
      .spacer {
        flex: 1;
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
  @state() private _messages = false;
  @state() private _messagesError: string | null = null;

  private get _t() {
    return translator(this.hass.language);
  }

  protected override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("node")) {
      this._messages = this.node.messages;
      this._messagesError = null;
      this._stored = { ...this.node.credentials };
      this._passwords = {};
      this._errors = {};
    }
  }

  private async _setMessages(enabled: boolean): Promise<void> {
    this._busy = true;
    this._messagesError = null;
    try {
      await setMessageMonitoring(this.hass, this.entryId, this.node.node, enabled);
      this._messages = enabled;
    } catch (err) {
      this._messagesError = errorText(this._t, err);
    } finally {
      this._busy = false;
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
          maxlength=${MAX_PASSWORD_LENGTH}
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
        <dd title=${node.serial ? t("node.serial_tooltip", { serial: node.serial }) : ""}>
          ${node.version ?? "–"}
        </dd>
      </dl>
      ${node.supported
        ? html`<h3>${t("node.messages")}</h3>
            <label class="check">
              <input
                type="checkbox"
                .checked=${this._messages}
                ?disabled=${this._busy}
                @change=${(event: Event) =>
                  void this._setMessages((event.target as HTMLInputElement).checked)}
              />
              ${t("node.messages_monitor")}
            </label>
            <p class="muted small">${t("node.messages_hint")}</p>
            ${this._messagesError
              ? html`<div class="error small">${this._messagesError}</div>`
              : nothing}`
        : nothing}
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
