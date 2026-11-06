import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import { listCmis, workingCopy, type Cmi, type Hass, type Page } from "./api";
import "./item-details";
import { errorText, translator } from "./localize";
import { PageStore } from "./page-store";
import "./pages-view";
import { sharedStyles } from "./styles";
import "./tree-view";
import type { Selection, TreeView } from "./tree-view";

type Tab = "devices" | "pages";

interface PublishOutcome {
  count: number;
  messages: { text: string; error: boolean }[];
}

/** The sidebar panel of the integration. */
class TaCmiPanel extends LitElement {
  @property({ attribute: false }) hass!: Hass;
  @property({ type: Boolean }) narrow = false;

  @state() private _tab: Tab = "devices";
  @state() private _cmis: Cmi[] | null = null;
  @state() private _pages: Record<string, Page[]> = {};
  @state() private _selection: Selection | null = null;
  @state() private _error = "";
  @state() private _publishing = false;
  @state() private _published: PublishOutcome | null = null;

  @query("ta-cmi-tree-view") private _tree?: TreeView;

  private readonly _store = new PageStore(
    () => this.hass,
    () => {
      this._pages = this._store.pages;
    },
  );

  private get _t() {
    return translator(this.hass.language);
  }

  protected override firstUpdated(): void {
    void this._load();
  }

  private async _load(): Promise<void> {
    try {
      this._cmis = await listCmis(this.hass);
      await Promise.all(this._cmis.map((cmi) => this._store.load(cmi.entry_id)));
    } catch (err) {
      this._error = errorText(this._t, err);
    }
  }

  /** The pages with something to publish: an empty new page has nothing to publish yet. */
  private get _pending(): { entryId: string; page: Page }[] {
    return Object.entries(this._pages).flatMap(([entryId, pages]) =>
      pages
        .filter(
          (page) =>
            page.draft && (page.page_id !== null || page.draft.objects.length),
        )
        .map((page) => ({ entryId, page })),
    );
  }

  private async _publishAll(): Promise<void> {
    const t = this._t;
    this._publishing = true;
    this._published = null;
    const outcome: PublishOutcome = { count: 0, messages: [] };
    for (const { entryId, page } of this._pending) {
      const title = workingCopy(page).title;
      try {
        const result = await this._store.publish(entryId, page.id);
        outcome.count += 1;
        if (result.warnings.length) {
          outcome.messages.push({
            text: `${title}: ${t("pages.warnings", { keys: result.warnings.join(", ") })}`,
            error: true,
          });
        }
      } catch (err) {
        outcome.messages.push({
          text: `${title}: ${errorText(t, err)}`,
          error: true,
        });
      }
    }
    this._published = outcome;
    this._publishing = false;
  }

  private _renderPublished() {
    const published = this._published;
    if (!published) {
      return nothing;
    }
    const t = this._t;
    return html`<div class="published" role="status">
      <div>
        ${published.count
          ? html`<div class="notice">
              ${t("header.published", { count: published.count })}
            </div>`
          : nothing}
        ${published.messages.map(
          (message) => html`<div class="error">${message.text}</div>`,
        )}
      </div>
      <button
        @click=${() => {
          this._published = null;
        }}
      >
        ${t("header.dismiss")}
      </button>
    </div>`;
  }

  private _nodeRefreshed(event: CustomEvent<{ entryId: string; node: number }>) {
    this._tree?.reloadNode(event.detail.entryId, event.detail.node);
  }

  private _renderDetails() {
    const selection = this._selection;
    if (!selection) {
      return html`<p class="muted">${this._t("tree.select")}</p>`;
    }
    if (selection.kind === "node") {
      return html`<ta-cmi-node-details
        .hass=${this.hass}
        .entryId=${selection.entryId}
        .node=${selection.node}
        @node-refreshed=${this._nodeRefreshed}
      ></ta-cmi-node-details>`;
    }
    return html`<ta-cmi-object-details
      .hass=${this.hass}
      .entryId=${selection.entryId}
      .node=${selection.node}
      .group=${selection.group}
      .instance=${selection.instance}
      .section=${selection.section}
      .pages=${this._pages[selection.entryId] ?? []}
      .store=${this._store}
    ></ta-cmi-object-details>`;
  }

  private _renderContent() {
    const t = this._t;
    if (this._cmis === null) {
      return html`<p class="muted">${t("common.loading")}</p>`;
    }
    if (!this._cmis.length) {
      return html`<p class="muted">${t("cmi.empty")}</p>`;
    }
    // both stay in place, so that switching keeps what is open and selected in the tree
    return html`<ta-cmi-pages-view
        ?hidden=${this._tab !== "pages"}
        .hass=${this.hass}
        .cmis=${this._cmis}
        .pages=${this._pages}
        .store=${this._store}
      ></ta-cmi-pages-view>
      <div class="columns" ?hidden=${this._tab !== "devices"}>
      <div class="card tree">
        <ta-cmi-tree-view
          .hass=${this.hass}
          .cmis=${this._cmis}
          .selection=${this._selection}
          .pages=${this._pages}
          @select-item=${(event: CustomEvent<Selection>) => {
            this._selection = event.detail;
          }}
        ></ta-cmi-tree-view>
      </div>
      <div class="card details">${this._renderDetails()}</div>
    </div>`;
  }

  private _renderTab(tab: Tab, count = 0, names = "") {
    return html`<button
      role="tab"
      class="tab ${this._tab === tab ? "active" : ""}"
      aria-selected=${this._tab === tab ? "true" : "false"}
      title=${names}
      @click=${() => {
        this._tab = tab;
      }}
    >
      ${this._t(`tab.${tab}`)}
      ${count ? html`<span class="count">${count}</span>` : nothing}
    </button>`;
  }

  protected override render() {
    const pending = this._pending;
    const names = pending.map(({ page }) => workingCopy(page).title).join(", ");
    return html`
      <header>
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <h1>TA C.M.I.</h1>
        <nav role="tablist">
          ${this._renderTab("devices")}
          ${this._renderTab("pages", pending.length, names)}
        </nav>
        <span class="spacer"></span>
        ${pending.length
          ? html`<button
              class="publish"
              title=${names}
              ?disabled=${this._publishing}
              @click=${this._publishAll}
            >
              ${this._publishing ? this._t("common.loading") : this._t("header.publish")}
              (${pending.length})
            </button>`
          : nothing}
      </header>
      <main>
        ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
        ${this._renderPublished()}
        ${this._renderContent()}
      </main>
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: block;
        min-height: 100vh;
        background: var(--primary-background-color);
      }
      header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 16px;
        padding: 4px 16px;
        min-height: 56px;
        box-sizing: border-box;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
      }
      h1 {
        font-size: 1.25rem;
        font-weight: 400;
        margin: 0;
      }
      nav {
        display: flex;
        gap: 4px;
      }
      .tab {
        color: inherit;
        border: 0;
        border-radius: 0;
        border-bottom: 2px solid transparent;
        opacity: 0.8;
      }
      .tab:hover:not(:disabled) {
        background: transparent;
        opacity: 1;
      }
      .tab.active {
        border-bottom-color: currentColor;
        opacity: 1;
      }
      .count {
        display: inline-block;
        min-width: 1.2em;
        margin-left: 4px;
        padding: 0 4px;
        border-radius: 10px;
        font-size: 0.75rem;
        text-align: center;
        color: var(--text-primary-color, #fff);
        background: var(--warning-color, #ff9800);
      }
      .publish {
        color: inherit;
        border-color: currentColor;
      }
      [hidden] {
        display: none !important;
      }
      .published {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 12px;
      }
      .published .notice,
      .published .error {
        margin: 2px 0;
      }
      main {
        padding: 16px;
        max-width: 1400px;
        margin: 0 auto;
      }
      .columns {
        display: grid;
        grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
        gap: 16px;
        align-items: start;
      }
      .details {
        position: sticky;
        top: 16px;
        max-height: calc(100vh - 32px);
        overflow-y: auto;
        box-sizing: border-box;
      }
      @media (max-width: 900px) {
        .columns {
          grid-template-columns: minmax(0, 1fr);
        }
        .details {
          position: static;
          max-height: none;
        }
      }
    `,
  ];
}

if (!customElements.get("ta-cmi-panel")) {
  customElements.define("ta-cmi-panel", TaCmiPanel);
}
