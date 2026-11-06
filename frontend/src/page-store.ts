import {
  deletePage,
  discardDraft,
  listPages,
  publishPage,
  saveDraft,
  workingCopy,
  type Draft,
  type Hass,
  type Page,
  type PublishResult,
} from "./api";

/**
 * The pages of all C.M.I.s and every change to them.
 *
 * A change replaces the whole draft, so changes run strictly one after the other and each one
 * starts from the state the previous one left. Otherwise a second click would overwrite the first
 * with an outdated draft, and a click on publish could overtake the save of the field just left.
 */
export class PageStore {
  pages: Record<string, Page[]> = {};

  private _queue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly _hass: () => Hass,
    private readonly _changed: () => void,
  ) {}

  private async _reload(entryId: string): Promise<void> {
    this.pages = {
      ...this.pages,
      [entryId]: await listPages(this._hass(), entryId),
    };
    this._changed();
  }

  private _enqueue<T>(entryId: string, action: () => Promise<T>): Promise<T> {
    const run = this._queue.then(async () => {
      try {
        return await action();
      } finally {
        await this._reload(entryId).catch(() => undefined);
      }
    });
    this._queue = run.catch(() => undefined);
    return run;
  }

  load(entryId: string): Promise<void> {
    return this._enqueue(entryId, async () => undefined);
  }

  edit(
    entryId: string,
    pageId: string,
    change: (draft: Draft) => Partial<Draft>,
  ): Promise<void> {
    return this._enqueue(entryId, async () => {
      const page = this.pages[entryId]?.find((other) => other.id === pageId);
      if (page) {
        const draft = workingCopy(page);
        await saveDraft(this._hass(), entryId, pageId, {
          ...draft,
          ...change(draft),
        });
      }
    });
  }

  create(entryId: string, draft: Draft): Promise<void> {
    return this._enqueue(entryId, async () => {
      await saveDraft(this._hass(), entryId, null, draft);
    });
  }

  publish(entryId: string, pageId: string): Promise<PublishResult> {
    return this._enqueue(entryId, () =>
      publishPage(this._hass(), entryId, pageId),
    );
  }

  discard(entryId: string, pageId: string): Promise<void> {
    return this._enqueue(entryId, async () => {
      await discardDraft(this._hass(), entryId, pageId);
    });
  }

  remove(entryId: string, pageId: string): Promise<void> {
    return this._enqueue(entryId, async () => {
      await deletePage(this._hass(), entryId, pageId);
    });
  }
}
