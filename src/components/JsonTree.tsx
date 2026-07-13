import { For, Show, createSignal, createMemo } from "solid-js";
import { TYPE_COLORS, displayVal, jtype, type JsonType } from "@/lib/json";

/**
 * Recursive, collapsible JSON tree.
 *
 * Expansion state is managed locally and seeded to expand the root and its
 * first-level children. When a non-empty `query` is supplied, every container
 * is force-expanded and leaves that don't match the query are hidden — this
 * mirrors the design's "search inside tree" behaviour.
 *
 * Clicking a leaf value copies it via `onCopy`.
 */

interface TreeItemProps {
  value: unknown;
  keyName: string | number | null;
  depth: number;
  query: string;
  expanded: Set<string>;
  toggle: (pathStr: string) => void;
  onCopy: (v: unknown) => void;
}

function pathKey(path: (string | number)[]): string {
  return JSON.stringify(path);
}

/** Does `value` (or any nested descendant) match the lowercase query? */
function treeMatches(value: unknown, key: string | number | null, q: string): boolean {
  if (!q) return true;
  if (String(key).toLowerCase().includes(q)) return true;
  if (value && typeof value === "object") {
    const ks = Array.isArray(value)
      ? value.map((_, i) => i)
      : Object.keys(value as object);
    return ks.some((k) =>
      treeMatches((value as Record<string | number, unknown>)[k], k, q),
    );
  }
  return String(value).toLowerCase().includes(q);
}

function TreeItem(props: TreeItemProps) {
  // Re-resolve the path lazily through the parent by passing children explicitly;
  // path identity is encoded via keyName chain. We build a stable id from the
  // react-style key passed by the parent (see TreeItem recursion below).
  const t = (): JsonType => jtype(props.value);
  const isContainer = () => {
    const tt = t();
    return tt === "object" || tt === "array";
  };

  return (
    <Show when={isContainer()} fallback={<LeafRow {...props} />}>
      <ContainerRow {...props} />
    </Show>
  );
}

function LeafRow(props: TreeItemProps) {
  const t = (): JsonType => jtype(props.value);
  const visible = () =>
    !props.query ||
    treeMatches(props.value, props.keyName ?? "", props.query);

  return (
    <Show when={visible()}>
      <div
        class="flex items-baseline gap-2 py-px"
        style={{
          "padding-left": props.depth === 0 ? "0" : "15px",
          "margin-left": props.depth === 0 ? "0" : "2px",
          "border-left": props.depth === 0 ? "none" : "1px solid #21262d",
        }}
      >
        <Show when={props.keyName !== null}>
          <span class="flex-none text-[#a5d6ff]">
            {props.keyName}
            <span class="text-[#6e7681]">:</span>
          </span>
        </Show>
        <span
          title="Click to copy"
          class="break-all cursor-pointer"
          style={{ color: TYPE_COLORS[t()] }}
          onClick={() => props.onCopy(props.value)}
        >
          {t() === "string" ? `"${props.value}"` : displayVal(props.value, t())}
        </span>
      </div>
    </Show>
  );
}

function ContainerRow(props: TreeItemProps) {
  const t = (): JsonType => jtype(props.value);
  // Each row needs a stable identity for expansion; the parent passes a unique
  // `pathStr` via context-free recursion below. We compute it from the keyName
  // chain using a closure-captured path. To keep things simple and correct we
  // rely on the parent to supply an `id` through the recursion wrapper.
  return <ContainerInner {...props} />;
}

/**
 * Inner container that handles keys + recursion. `id` is the path-string used
 * as the expansion key; the parent `JsonTree` owns the expanded Set.
 */
function ContainerInner(props: TreeItemProps & { id?: string }) {
  const t = () => jtype(props.value) as "object" | "array";
  const id = () => props.id ?? pathKey([]);
  const forceOpen = () => !!props.query;
  const open = () => forceOpen() || props.expanded.has(id());
  const value = () => props.value as Record<string | number, unknown> | unknown[];
  const keys = createMemo<(string | number)[]>(() => {
    const v = props.value;
    return Array.isArray(v) ? v.map((_, i) => i) : Object.keys(v as object);
  });
  const bracket = () => (t() === "array" ? ["[", "]"] : ["{", "}"]);
  const summary = () =>
    t() === "array"
      ? `${(props.value as unknown[]).length} items`
      : `${Object.keys(props.value as object).length} keys`;

  // Hide the whole subtree if nothing inside matches the query.
  const subtreeVisible = () =>
    !props.query || treeMatches(props.value, props.keyName ?? "", props.query);

  return (
    <Show when={subtreeVisible()}>
      <div
        class="flex cursor-pointer select-none items-center gap-[7px] py-px"
        onClick={() => !forceOpen() && props.toggle(id())}
      >
        <span
          class="w-2.5 text-[10px] text-[#6e7681] transition-transform"
          style={{ transform: open() ? "rotate(90deg)" : "none" }}
        >
          ▶
        </span>
        <Show when={props.keyName !== null}>
          <span class="text-[#a5d6ff]">
            {props.keyName}
            <span class="text-[#6e7681]">:</span>
          </span>
        </Show>
        <span class="text-[#e3b341]">{bracket()[0]}</span>
        <Show when={!open()}>
          <span class="text-[11px] italic text-[#6e7681]"> {summary()} </span>
          <span class="text-[#e3b341]">{bracket()[1]}</span>
        </Show>
        <Show when={open()}>
          <span class="ml-1 text-[10px] text-[#484f58]">{summary()}</span>
        </Show>
      </div>

      <Show when={open()}>
        <div
          style={{
            "padding-left": props.depth === 0 ? "0" : "15px",
            "margin-left": props.depth === 0 ? "0" : "2px",
            "border-left": props.depth === 0 ? "none" : "1px solid #21262d",
          }}
        >
          <For each={keys()}>
            {(k, i) => (
              <RecChild
                value={(value() as Record<string | number, unknown>)[k]}
                keyName={t() === "array" ? i() : (k as string)}
                depth={props.depth + 1}
                parentId={id()}
                childKey={k}
                query={props.query}
                expanded={props.expanded}
                toggle={props.toggle}
                onCopy={props.onCopy}
              />
            )}
          </For>
          <div class="text-[#e3b341]">{bracket()[1]}</div>
        </div>
      </Show>
    </Show>
  );
}

/** Recursion helper that derives a unique path-string id per child. */
function RecChild(props: {
  value: unknown;
  keyName: string | number;
  depth: number;
  parentId: string;
  childKey: string | number;
  query: string;
  expanded: Set<string>;
  toggle: (id: string) => void;
  onCopy: (v: unknown) => void;
}) {
  // Build the child id by appending the key to the parent's path-string.
  // parentId is JSON.stringify([...path]); we parse, push, re-stringify.
  const id = () => {
    try {
      const arr = JSON.parse(props.parentId) as (string | number)[];
      arr.push(props.childKey);
      return JSON.stringify(arr);
    } catch {
      return JSON.stringify([props.childKey]);
    }
  };

  return (
    <Show
      when={jtype(props.value) === "object" || jtype(props.value) === "array"}
      fallback={
        <LeafRow
          value={props.value}
          keyName={props.keyName}
          depth={props.depth}
          query={props.query}
          expanded={props.expanded}
          toggle={props.toggle}
          onCopy={props.onCopy}
        />
      }
    >
      <ContainerInner
        value={props.value}
        keyName={props.keyName}
        depth={props.depth}
        query={props.query}
        expanded={props.expanded}
        toggle={props.toggle}
        onCopy={props.onCopy}
        id={id()}
      />
    </Show>
  );
}

export interface JsonTreeProps {
  value: unknown;
  query?: string;
  onCopy: (v: unknown) => void;
}

export function JsonTree(props: JsonTreeProps) {
  // Local expansion state, seeded to open root + first-level children. Computed
  // inline because Solid component bodies run exactly once.
  const seedExpanded = (): Set<string> => {
    const seed = new Set<string>();
    seed.add(pathKey([]));
    const v = props.value;
    if (v && typeof v === "object") {
      const ks = Array.isArray(v) ? v.map((_, i) => i) : Object.keys(v as object);
      ks.slice(0, 20).forEach((k) => seed.add(pathKey([k])));
    }
    return seed;
  };
  const [expanded, setExpanded] = createSignal<Set<string>>(seedExpanded());

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const q = () => (props.query ?? "").trim().toLowerCase();

  return (
    <div class="text-[12.5px] leading-[1.7]">
      <TreeItem
        value={props.value}
        keyName={null}
        depth={0}
        query={q()}
        expanded={expanded()}
        toggle={toggle}
        onCopy={props.onCopy}
      />
    </div>
  );
}
