/**
 * Pure JSON inspection/editing helpers shared across the JSON·GRID views.
 * Kept framework-agnostic so they can be unit-tested in isolation.
 */

export type JsonType =
  | "string"
  | "number"
  | "boolean"
  | "null"
  | "undefined"
  | "object"
  | "array";

/** GitHub-dark accent colour per JSON type. */
export const TYPE_COLORS: Record<JsonType, string> = {
  string: "#7ee787",
  number: "#79c0ff",
  boolean: "#d2a8ff",
  null: "#ff7b72",
  undefined: "#484f58",
  object: "#e3b341",
  array: "#e3b341",
};

/** Classify a JSON value into one of the JsonType buckets. */
export function jtype(v: unknown): JsonType {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  const t = typeof v;
  if (t === "string" || t === "number" || t === "boolean") return t;
  if (v === undefined) return "undefined";
  if (t === "object") return "object";
  return "undefined";
}

/** Short human-readable rendering of a cell value (no surrounding quotes for strings). */
export function displayVal(v: unknown, t: JsonType = jtype(v)): string {
  switch (t) {
    case "string":
      return v as string;
    case "number":
      return String(v);
    case "boolean":
      return v ? "true" : "false";
    case "null":
      return "null";
    case "undefined":
      return "";
    case "array":
      return `[ ${(v as unknown[]).length} ]`;
    case "object":
      return `{ ${Object.keys(v as object).length} }`;
    default:
      return "";
  }
}

/**
 * Flatten a nested object into a single-level map using dotted keys.
 * Arrays are kept as leaf values (not descended into), matching the design.
 */
export function flattenObj(
  obj: Record<string, unknown>,
  prefix = "",
  out: Record<string, unknown> = {},
): Record<string, unknown> {
  for (const k of Object.keys(obj)) {
    const v = obj[k];
    const key = prefix + k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      flattenObj(v as Record<string, unknown>, key + ".", out);
    } else {
      out[key] = v;
    }
  }
  return out;
}

/** Read the value at a path inside a nested object/array. */
export function getAt(obj: unknown, path: (string | number)[]): unknown {
  let cur: any = obj;
  for (const p of path) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

/** Mutably write a value at a path inside a nested object/array. */
export function setAt(obj: any, path: (string | number)[], val: unknown): void {
  let cur = obj;
  for (let i = 0; i < path.length - 1; i++) cur = cur[path[i]];
  cur[path[path.length - 1]] = val;
}

/** Deep-clone via JSON (data is JSON, so lossless here). */
export function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

/**
 * Copy a value to the clipboard, returning a short label suitable for a toast.
 * Returns the truncated text so callers can surface "Copied: …".
 */
export async function copyText(v: unknown): Promise<string> {
  const txt = typeof v === "string" ? v : JSON.stringify(v);
  try {
    await navigator.clipboard?.writeText(txt);
  } catch {
    /* clipboard may be unavailable (e.g. non-secure context) — ignore */
  }
  return txt.length > 40 ? txt.slice(0, 40) + "…" : txt;
}

/** Deterministic sample dataset used by the "Load sample" action. */
export function sampleData(): unknown[] {
  return [
    { id: 1, name: "Ada Lovelace", email: "ada@analytical.io", active: true, score: 98.5, role: "admin", address: { city: "London", country: "UK", geo: { lat: 51.5, lng: -0.12 } }, tags: ["math", "engine"], lastLogin: "2026-07-01T09:24:00Z", note: null },
    { id: 2, name: "Alan Turing", email: "alan@bombe.dev", active: true, score: 99.9, role: "admin", address: { city: "Manchester", country: "UK", geo: { lat: 53.48, lng: -2.24 } }, tags: ["logic", "crypto", "ai"], lastLogin: "2026-06-28T14:02:00Z", note: "on sabbatical" },
    { id: 3, name: "Grace Hopper", email: "grace@cobol.mil", active: false, score: 95.2, role: "editor", address: { city: "New York", country: "US", geo: { lat: 40.71, lng: -74.0 } }, tags: ["compiler"], lastLogin: "2026-05-11T08:40:00Z", note: null },
    { id: 4, name: "Katherine Johnson", email: "kj@nasa.gov", active: true, score: 97.8, role: "viewer", address: { city: "Hampton", country: "US", geo: { lat: 37.02, lng: -76.34 } }, tags: ["orbital", "math"], lastLogin: "2026-07-04T19:15:00Z", note: null },
    { id: 5, name: "Linus Torvalds", email: "linus@kernel.org", active: true, score: 91.0, role: "admin", address: { city: "Portland", country: "US", geo: { lat: 45.51, lng: -122.67 } }, tags: ["kernel", "git"], lastLogin: "2026-07-11T23:59:00Z", note: "reviewing PRs" },
    { id: 6, name: "Margaret Hamilton", email: "mh@apollo.io", active: false, score: 96.6, role: "editor", address: { city: "Cambridge", country: "US", geo: { lat: 42.37, lng: -71.11 } }, tags: ["apollo", "software"], lastLogin: "2026-04-22T11:07:00Z", note: null },
  ];
}

/* -------------------------------------------------------------------------- */
/* Table model — schema inference + per-cell resolution                       */
/* -------------------------------------------------------------------------- */

export interface TableItem {
  /** Path from the root to this row's container value. */
  base: (string | number)[];
  /** The row's container value (object / array / primitive). */
  val: unknown;
  /** Flattened view of `val` when flatten mode is on. */
  flat?: Record<string, unknown>;
  /** Key/value projection for non-object rows. */
  kv?: Record<string, unknown>;
}

export interface TableModel {
  items: TableItem[];
  /** Union of all keys (columns) across rows. */
  columns: string[];
  /** True when every row is a plain object → key columns are inferred. */
  allObjects: boolean;
  kind: "array" | "object";
}

export interface Cell {
  value: unknown;
  /** Path for editing; null when the cell isn't editable (e.g. object key). */
  path: (string | number)[] | null;
  editable: boolean;
  type: JsonType;
  isKey?: boolean;
}

/**
 * Build the table model for a root value.
 * - array/object of objects → one column per unioned key
 * - object of scalars/arrays → implicit key/value columns
 * - array of scalars → implicit value column
 */
export function buildTableModel(data: unknown, flatten: boolean): TableModel | null {
  if (data == null || typeof data !== "object") return null;

  let items: TableItem[];
  let kind: "array" | "object";
  if (Array.isArray(data)) {
    items = data.map((v, i) => ({ base: [i], val: v }));
    kind = "array";
  } else {
    items = Object.keys(data).map((k) => ({ base: [k], val: (data as Record<string, unknown>)[k] }));
    kind = "object";
  }

  const allObjects =
    items.length > 0 &&
    items.every((it) => it.val && typeof it.val === "object" && !Array.isArray(it.val));

  const columns: string[] = [];
  if (allObjects) {
    const seen = new Set<string>();
    items.forEach((it) => {
      const src = flatten
        ? flattenObj(it.val as Record<string, unknown>, "", {})
        : (it.val as Record<string, unknown>);
      it.flat = src;
      Object.keys(src).forEach((k) => {
        if (!seen.has(k)) {
          seen.add(k);
          columns.push(k);
        }
      });
    });
  } else if (kind === "object") {
    columns.push("key", "value");
    items.forEach((it) => {
      it.kv = { key: it.base[0], value: it.val };
    });
  } else {
    columns.push("value");
    items.forEach((it) => {
      it.kv = { value: it.val };
    });
  }

  return { items, columns, allObjects, kind };
}

/** Resolve the cell value/metadata for a given row item + column. */
export function cellFor(
  it: TableItem,
  col: string,
  model: TableModel,
  flatten: boolean,
): Cell {
  if (model.allObjects) {
    const src = flatten
      ? (it.flat as Record<string, unknown>)
      : (it.val as Record<string, unknown>);
    const value = src[col];
    const parts = flatten ? col.split(".") : [col];
    const path = it.base.concat(parts);
    const t = jtype(value);
    return { value, path, editable: t !== "object" && t !== "array" && t !== "undefined", type: t };
  }
  if (col === "key") {
    return { value: it.kv!.key, path: null, editable: false, type: "string", isKey: true };
  }
  // value column
  const value = it.kv!.value;
  const t = jtype(value);
  return { value, path: it.base, editable: t !== "object" && t !== "array" && t !== "undefined", type: t };
}

/** Infer a representative type for a column (first defined, non-null value). */
export function columnTypeHint(
  col: string,
  model: TableModel,
  flatten: boolean,
): JsonType {
  for (const it of model.items) {
    const cell = cellFor(it, col, model, flatten);
    if (cell.type !== "undefined" && cell.type !== "null") return cell.type;
  }
  return "undefined";
}
