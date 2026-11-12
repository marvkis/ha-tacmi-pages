// Typed access to the WebSocket commands of the integration.

export interface Hass {
  language: string;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
}

export interface Cmi {
  entry_id: string;
  title: string;
  host: string;
  state: string;
}

export type Level = "fachmann" | "experte";

export interface DeviceNode {
  node: number;
  type: string;
  supported: boolean;
  version: string | null;
  serial: string | null;
  changed: boolean;
  credentials: Record<Level, boolean>;
  /** its page "Meldungen" is polled, with entities in Home Assistant */
  messages: boolean;
}

export interface Group {
  key: string;
  label: string;
  implemented: boolean;
  folder: boolean;
  /** A list of values, opened by selecting it: the sub-index they are read with. */
  system_group: number | null;
}

export interface CmiObject {
  instance: number;
  name: string;
  values: string[];
  pair: boolean;
  /** The controller reports an error: the value is probably not a current reading. */
  has_error?: boolean;
  /** A function without a designation: its type is shown instead. */
  unnamed?: boolean;
  function_type?: string | null;
}

export interface Point {
  /** Empty for a value that is only shown, as it has no address. */
  point: string | null;
  /** Text of the device for the values of a function. */
  label?: string;
  section?: string | null;
  value: string | null;
  changeable: boolean;
  /** An action that a page offers as a button, it has no value. */
  action?: boolean;
  /** A bus input: what its entity can do on an error, and what is proposed. */
  on_error?: { modes: OnError[]; default: OnError };
}

export interface SettingRow {
  section: string | null;
  label: string | null;
  value: string;
}

export interface ScheduleTime {
  point: string;
  value: string;
}

export interface Schedule {
  programs: { section: string; label: string; selected: boolean }[];
  days: { point: string; label: string; active: boolean }[];
  windows: { begin: ScheduleTime; end: ScheduleTime }[];
}

export interface FunctionLink {
  section: string;
  label: string;
  /** The values on this page, to mark it in the tree when they are exported. */
  points: string[];
}

export interface Details {
  /** Where values are exported to, for a list that is not an object of its own. */
  object_class?: string;
  section_label?: string | null;
  schedule?: Schedule | null;
  instance: number;
  name: string;
  pair: boolean;
  has_error?: boolean;
  fields: Record<string, string | null>;
  settings: SettingRow[];
  points: Point[];
}

export type OnError = "unavailable" | "substitute" | "status";

export interface PageObject {
  node: number;
  object_class: string;
  instance: number;
  point: string;
  description: string;
  writable: boolean;
  on_error?: OnError;
}

export interface Draft {
  title: string;
  scan_interval: number;
  /** the poll interval is a number entity as well */
  interval_entity?: boolean;
  objects: PageObject[];
}

export interface Page {
  id: string;
  title: string;
  page_id: number | null;
  scan_interval: number;
  interval_entity: boolean;
  managed: boolean;
  objects: PageObject[];
  draft: Draft | null;
  /** The device of the page in Home Assistant, once it has entities. */
  device_id: string | null;
}

export interface PublishResult {
  id: string;
  page_id: number;
  warnings: string[];
}

export interface ApiError {
  code?: string;
  message?: string;
}

const DOMAIN = "ta_cmi_pages";

// the limits of the server (const.py): longer texts are refused
export const MAX_TEXT_LENGTH = 100;
export const MAX_PASSWORD_LENGTH = 64;

function call<T>(
  hass: Hass,
  command: string,
  params: Record<string, unknown> = {},
): Promise<T> {
  return hass.callWS<T>({ type: `${DOMAIN}/${command}`, ...params });
}

export const listCmis = (hass: Hass) => call<Cmi[]>(hass, "list_cmis");

export const getNodes = (hass: Hass, entry_id: string) =>
  call<DeviceNode[]>(hass, "get_nodes", { entry_id });

export const getGroups = (
  hass: Hass,
  entry_id: string,
  node: number,
  parent?: string,
) =>
  call<Group[]>(hass, "get_groups", {
    entry_id,
    node,
    ...(parent ? { parent } : {}),
  });

export const getObjects = (
  hass: Hass,
  entry_id: string,
  node: number,
  group: string,
  cached = false,
) =>
  call<CmiObject[] | null>(hass, "get_objects", {
    entry_id,
    node,
    group,
    cached,
  });

export const getFunctionTypes = (
  hass: Hass,
  entry_id: string,
  node: number,
  group: string,
) =>
  call<Record<string, string>>(hass, "get_function_types", {
    entry_id,
    node,
    group,
  });

export const getDetails = (
  hass: Hass,
  entry_id: string,
  node: number,
  group: string,
  instance: number,
  section: string | null,
  refresh = false,
) =>
  call<Details>(hass, "get_details", {
    entry_id,
    node,
    group,
    instance,
    ...(section ? { section } : {}),
    refresh,
  });

export const getFunctionLinks = (
  hass: Hass,
  entry_id: string,
  node: number,
  instance: number,
  group: string,
) =>
  call<FunctionLink[]>(hass, "get_function_links", {
    entry_id,
    node,
    instance,
    group,
  });

export const getFunctionType = (
  hass: Hass,
  entry_id: string,
  node: number,
  instance: number,
  group: string,
) =>
  call<string | null>(hass, "get_function_type", {
    entry_id,
    node,
    instance,
    group,
  });

export const refreshNode = (hass: Hass, entry_id: string, node: number) =>
  call<null>(hass, "refresh", { entry_id, node });

export const setCredentials = (
  hass: Hass,
  entry_id: string,
  node: number,
  level: Level,
  password: string | null,
) => call<null>(hass, "set_credentials", { entry_id, node, level, password });

export const setMessageMonitoring = (
  hass: Hass,
  entry_id: string,
  node: number,
  enabled: boolean,
) =>
  call<null>(hass, "set_message_monitoring", { entry_id, node, enabled });

export const listPages = (hass: Hass, entry_id: string) =>
  call<Page[]>(hass, "list_pages", { entry_id });

export const saveDraft = (
  hass: Hass,
  entry_id: string,
  page: string | null,
  draft: Draft,
) =>
  call<{ page: string }>(hass, "save_draft", { entry_id, page, ...draft });

export const discardDraft = (hass: Hass, entry_id: string, page: string) =>
  call<null>(hass, "discard_draft", { entry_id, page });

export const publishPage = (hass: Hass, entry_id: string, page: string) =>
  call<PublishResult>(hass, "publish_page", { entry_id, page });

export const deletePage = (hass: Hass, entry_id: string, page: string) =>
  call<null>(hass, "delete_page", { entry_id, page });

/** The state of a page as the user sees it: its draft, or what is published. */
export function workingCopy(page: Page): Draft {
  return (
    page.draft ?? {
      title: page.title,
      scan_interval: page.scan_interval,
      interval_entity: page.interval_entity,
      objects: page.objects,
    }
  );
}

export function sameObject(a: PageObject, b: PageObject): boolean {
  return (
    a.node === b.node &&
    a.object_class === b.object_class &&
    a.instance === b.instance &&
    a.point === b.point
  );
}
