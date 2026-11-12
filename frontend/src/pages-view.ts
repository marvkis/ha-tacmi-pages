import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import {
  MAX_TEXT_LENGTH,
  sameObject,
  workingCopy,
  type Cmi,
  type Draft,
  type Hass,
  type OnError,
  type Page,
  type PageObject,
} from "./api";
import { errorText, pointLabel, translator, type TextKey } from "./localize";
import type { PageStore } from "./page-store";
import { sharedStyles } from "./styles";

const DEFAULT_SCAN_INTERVAL = 30;

/** All API pages per C.M.I.: drafts are edited and published here. */
export class PagesView extends LitElement {
  @property({ attribute: false }) hass!: Hass;
  @property({ attribute: false }) cmis: Cmi[] = [];
  @property({ attribute: false }) pages: Record<string, Page[]> = {};
  @property({ attribute: false }) store!: PageStore;

  @state() private _busy = new Set<string>();
  @state() private _messages: Record<string, { text: string; error: boolean }> = {};

  private get _t() {
    return translator(this.hass.language);
  }

  /** Run a change and show its outcome at the page; saving a field does not block the buttons. */
  private async _run(
    key: string,
    action: () => Promise<string | void>,
    { blocking = true } = {},
  ): Promise<void> {
    if (blocking) {
      this._busy = new Set(this._busy).add(key);
    }
    const { [key]: _old, ...messages } = this._messages;
    this._messages = messages;
    try {
      const text = await action();
      if (text) {
        this._messages = { ...this._messages, [key]: { text, error: false } };
      }
    } catch (err) {
      this._messages = {
        ...this._messages,
        [key]: { text: errorText(this._t, err), error: true },
      };
    } finally {
      if (blocking) {
        const busy = new Set(this._busy);
        busy.delete(key);
        this._busy = busy;
      }
    }
  }

  private _save(
    entryId: string,
    page: Page,
    change: (draft: Draft) => Partial<Draft>,
  ): void {
    void this._run(
      page.id,
      async () => {
        await this.store.edit(entryId, page.id, change);
      },
      { blocking: false },
    );
  }

  private _new(entryId: string): void {
    void this._run(entryId, async () => {
      await this.store.create(entryId, {
        title: this._t("pages.default_name"),
        scan_interval: DEFAULT_SCAN_INTERVAL,
        objects: [],
      });
    });
  }

  private _publish(entryId: string, page: Page): void {
    void this._run(page.id, async () => {
      const result = await this.store.publish(entryId, page.id);
      const published = this._t("pages.published", { id: result.page_id });
      return result.warnings.length
        ? `${published} ${this._t("pages.warnings", { keys: result.warnings.join(", ") })}`
        : published;
    });
  }

  private _discard(entryId: string, page: Page): void {
    const title = workingCopy(page).title;
    if (confirm(this._t("pages.confirm_discard", { title }))) {
      void this._run(page.id, () => this.store.discard(entryId, page.id));
    }
  }

  private _delete(entryId: string, page: Page): void {
    const title = workingCopy(page).title;
    if (confirm(this._t("pages.confirm_delete", { title }))) {
      void this._run(page.id, () => this.store.remove(entryId, page.id));
    }
  }

  /** Stay in the app, except when the browser is asked to open a new tab or window. */
  private _openInApp(event: MouseEvent): void {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    const link = event.currentTarget as HTMLAnchorElement;
    history.pushState(null, "", link.getAttribute("href"));
    window.dispatchEvent(
      new CustomEvent("location-changed", {
        bubbles: true,
        composed: true,
        detail: { replace: false },
      }),
    );
  }

  private _objectLabel(obj: PageObject): string {
    const t = this._t;
    const objectClass = t(`class.${obj.object_class}` as TextKey);
    const point = pointLabel(t, obj.object_class, obj.point);
    return `${t("tree.can_id", { node: obj.node })} · ${objectClass} ${obj.instance} · ${point}`;
  }

  /** Whether a substitute value is defined is only known in the details of the input. */
  private _renderOnError(
    obj: PageObject,
    update: (change: Partial<PageObject>) => void,
  ) {
    const t = this._t;
    const current = obj.on_error ?? "unavailable";
    const modes: OnError[] =
      current === "substitute"
        ? ["unavailable", "substitute", "status"]
        : ["unavailable", "status"];
    return html`<label class="on-error small muted">
      ${t("on_error.label")}
      <select
        @change=${(event: Event) =>
          update({ on_error: (event.target as HTMLSelectElement).value as OnError })}
      >
        ${modes.map(
          (mode) =>
            html`<option value=${mode} ?selected=${mode === current}>
              ${t(`on_error.${mode}`)}
            </option>`,
        )}
      </select>
    </label>`;
  }

  private _renderObject(entryId: string, page: Page, obj: PageObject) {
    const t = this._t;
    const update = (change: Partial<PageObject>) =>
      this._save(entryId, page, (draft) => ({
        objects: draft.objects.map((other) =>
          sameObject(other, obj) ? { ...other, ...change } : other,
        ),
      }));
    return html`<li class="object">
      <div class="muted small">
        ${this._objectLabel(obj)}
        ${obj.writable ? html` · <span class="chip">${t("details.writable")}</span>` : nothing}
      </div>
      ${/_input$/.test(obj.object_class)
        ? this._renderOnError(obj, update)
        : nothing}
      <div class="row">
        <input
          class="grow"
          type="text"
          maxlength=${MAX_TEXT_LENGTH}
          aria-label=${t("pages.description")}
          .value=${obj.description}
          @change=${(event: Event) =>
            update({ description: (event.target as HTMLInputElement).value })}
        />
        <button
          class="danger"
          @click=${() =>
            this._save(entryId, page, (draft) => ({
              objects: draft.objects.filter((other) => !sameObject(other, obj)),
            }))}
        >
          ${t("pages.remove_object")}
        </button>
      </div>
    </li>`;
  }

  private _renderManaged(entryId: string, page: Page) {
    const t = this._t;
    const draft = workingCopy(page);
    const busy = this._busy.has(page.id);
    return html`
      <div class="fields">
        <label>
          <span class="muted small">${t("pages.title")}</span>
          <input
            type="text"
            maxlength=${MAX_TEXT_LENGTH}
            .value=${draft.title}
            @change=${(event: Event) =>
              this._save(entryId, page, () => ({
                title: (event.target as HTMLInputElement).value,
              }))}
          />
        </label>
        <label>
          <span class="muted small">${t("pages.interval")}</span>
          <input
            type="number"
            min="1"
            max="300"
            .value=${String(draft.scan_interval)}
            @change=${(event: Event) =>
              this._save(entryId, page, () => ({
                scan_interval: Number((event.target as HTMLInputElement).value),
              }))}
          />
        </label>
        <label class="check small" title=${t("pages.interval_entity_hint")}>
          <input
            type="checkbox"
            .checked=${draft.interval_entity ?? false}
            @change=${(event: Event) =>
              this._save(entryId, page, () => ({
                interval_entity: (event.target as HTMLInputElement).checked,
              }))}
          />
          ${t("pages.interval_entity")}
        </label>
      </div>
      <h3>${t("pages.objects")} (${draft.objects.length})</h3>
      ${draft.objects.length
        ? html`<ul>
            ${draft.objects.map((obj) =>
              this._renderObject(entryId, page, obj),
            )}
          </ul>`
        : html`<p class="muted small">${t("pages.no_objects")}</p>`}
      <div class="row actions">
        <button
          class="primary"
          ?disabled=${busy || !draft.objects.length}
          @click=${() => this._publish(entryId, page)}
        >
          ${page.draft || page.page_id === null
            ? t("pages.publish")
            : t("pages.republish")}
        </button>
        ${page.draft && page.page_id !== null
          ? html`<button
              ?disabled=${busy}
              @click=${() => this._discard(entryId, page)}
            >
              ${t("pages.discard")}
            </button>`
          : nothing}
        <span class="spacer"></span>
        <button
          class="danger"
          ?disabled=${busy}
          @click=${() => this._delete(entryId, page)}
        >
          ${t("pages.delete")}
        </button>
      </div>
    `;
  }

  private _renderPage(entryId: string, page: Page) {
    const t = this._t;
    const message = this._messages[page.id];
    return html`<section class="card page">
      <div class="row">
        <h2>${workingCopy(page).title}</h2>
        ${page.page_id !== null
          ? html`<span class="chip">${t("pages.id", { id: page.page_id })}</span>`
          : html`<span class="chip warning">${t("pages.not_published")}</span>`}
        ${page.draft && page.page_id !== null
          ? html`<span class="chip warning">${t("pages.draft")}</span>`
          : nothing}
        <span class="spacer"></span>
        ${page.device_id
          ? html`<a
              class="device-link"
              href="/config/devices/device/${page.device_id}"
              @click=${this._openInApp}
              >${t("pages.device")}</a
            >`
          : nothing}
      </div>
      ${page.managed
        ? this._renderManaged(entryId, page)
        : html`<p class="muted small">${t("pages.designer")}</p>`}
      ${message
        ? html`<div class=${message.error ? "error" : "notice"} role="status">
            ${message.text}
          </div>`
        : nothing}
    </section>`;
  }

  protected override render() {
    const t = this._t;
    return this.cmis.map((cmi) => {
      const message = this._messages[cmi.entry_id];
      return html`<div class="cmi">
        <div class="row">
          <h2 class="cmi-title">${cmi.title}</h2>
          <span class="spacer"></span>
          <button
            ?disabled=${this._busy.has(cmi.entry_id)}
            @click=${() => this._new(cmi.entry_id)}
          >
            + ${t("pages.new")}
          </button>
        </div>
        ${message?.error ? html`<div class="error">${message.text}</div>` : nothing}
        ${(this.pages[cmi.entry_id] ?? []).map((page) =>
          this._renderPage(cmi.entry_id, page),
        )}
      </div>`;
    });
  }

  static override styles = [
    sharedStyles,
    css`
      .on-error {
        display: block;
        margin: 2px 0 4px;
      }
      .device-link {
        color: var(--primary-color);
        font-size: 0.875rem;
      }
      .cmi + .cmi {
        margin-top: 32px;
      }
      .cmi-title {
        font-size: 1.25rem;
      }
      .page {
        margin-top: 12px;
      }
      .fields {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 12px;
      }
      .fields label {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .object {
        padding: 8px 0;
        border-top: 1px solid var(--divider-color);
      }
      .grow {
        flex: 1 1 200px;
        min-width: 0;
      }
      .actions {
        margin-top: 16px;
      }
    `,
  ];
}

if (!customElements.get("ta-cmi-pages-view")) {
  customElements.define("ta-cmi-pages-view", PagesView);
}
