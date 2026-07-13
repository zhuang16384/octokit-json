import { For, Show, createMemo, createSignal } from "solid-js";
import {
  TYPE_COLORS,
  cellFor,
  columnTypeHint,
  displayVal,
  type Cell,
  type TableItem,
  type TableModel,
} from "@/lib/json";

/**
 * Table renderer matching the JSON·GRID design: sticky header + sticky index
 * column, sortable headers with type hints, zebra striping, inline cell
 * editing, click-to-copy (scalars) and click-to-inspect (nested).
 *
 * Filtering / sorting / column visibility live in the parent; this component
 * only owns the per-cell editing buffer.
 */

export interface JsonTableProps {
  model: TableModel | null;
  /** Rows already filtered + sorted by the parent. */
  items: { item: TableItem; displayIndex: string | number }[];
  visibleCols: string[];
  flatten: boolean;
  sortKey: string | null;
  sortDir: number; // 1 asc, -1 desc, 0 none
  onSort: (col: string) => void;
  onInspect: (value: unknown, label: string) => void;
  onCopy: (v: unknown) => void;
  onEditCell: (path: (string | number)[], value: unknown) => void;
}

const pathKey = (path: (string | number)[]) => JSON.stringify(path);

export function JsonTable(props: JsonTableProps) {
  // Inline-edit buffer: the path-string of the cell being edited (or null).
  const [editing, setEditing] = createSignal<string | null>(null);
  let editInput: HTMLInputElement | undefined;

  const focusEdit = (el: HTMLInputElement) => {
    editInput = el;
    requestAnimationFrame(() => {
      el.focus();
      el.select();
    });
  };

  const commitEdit = (cell: Cell) => {
    if (!cell.path || !editInput) {
      setEditing(null);
      return;
    }
    const raw = editInput.value;
    let val: unknown;
    if (raw === "") val = "";
    else {
      try {
        val = JSON.parse(raw);
      } catch {
        val = raw; // fall back to a plain string
      }
    }
    props.onEditCell(cell.path, val);
    setEditing(null);
  };

  return (
    <table class="w-max min-w-full border-collapse text-[12.5px]">
      <thead>
        <tr>
          <th class="sticky left-0 top-0 z-[13] border-r border-b border-[#30363d] border-r-[#21262d] bg-[#161b22] px-2.5 py-[7px] text-right text-[10px] font-semibold text-[#484f58] select-none">
            #
          </th>
          <For each={props.visibleCols}>
            {(col) => {
              const active = () => props.sortKey === col && props.sortDir !== 0;
              const hint = () =>
                props.model ? columnTypeHint(col, props.model!, props.flatten) : "undefined";
              return (
                <th
                  onClick={() => props.onSort(col)}
                  title={`Sort by ${col}`}
                  class="sticky top-0 z-[11] max-w-[260px] cursor-pointer select-none whitespace-nowrap border-b border-[#30363d] border-r border-[#21262d] px-3 py-1.5 text-left text-[11px] font-semibold uppercase tracking-[0.4px]"
                  style={{
                    background: active() ? "#1c2333" : "#161b22",
                    color: active() ? "#58a6ff" : "#8b949e",
                  }}
                >
                  <span class="inline-flex items-center gap-1.5">
                    <span class="overflow-hidden text-ellipsis">{col}</span>
                    <span class="text-[11px] text-[#58a6ff]">
                      {active() ? (props.sortDir === 1 ? "↑" : "↓") : "↕"}
                    </span>
                  </span>
                  <span class="mt-px block text-[9px] font-normal normal-case tracking-normal text-[#484f58]">
                    {hint()}
                  </span>
                </th>
              );
            }}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={props.items}>
          {(row, i) => (
            <tr
              class="group transition-colors hover:bg-[#12213a]"
              style={{ background: i() % 2 ? "#0f141b" : "#0d1117" }}
            >
              <td
                class="sticky left-0 z-[10] border-b border-r border-[#21262d] px-2.5 py-1 text-right text-[10px] text-[#484f58] select-none"
                style={{ background: "inherit" }}
              >
                {row.displayIndex}
              </td>
              <For each={props.visibleCols}>
                {(col) => {
                  const m = props.model!;
                  const cell = createMemo(() => cellFor(row.item, col, m, props.flatten));
                  const isNested = () => {
                    const t = cell().type;
                    return t === "object" || t === "array";
                  };
                  const cellPathKey = () => (cell().path ? pathKey(cell().path!) : null);
                  const isEditing = () =>
                    editing() !== null && editing() === cellPathKey();

                  return (
                    <td
                      title={
                        isNested()
                          ? "Click to inspect"
                          : cell().editable
                            ? "Click to copy · Double-click to edit"
                            : "Click to copy"
                      }
                      class="group max-w-[320px] cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap border-b border-r border-[#21262d] border-r-[#161b22] px-3 py-1 align-top"
                      onClick={() => {
                        const c = cell();
                        if (isEditing()) return;
                        if (isNested()) {
                          props.onInspect(
                            c.value,
                            (m.kind === "array" ? `[${row.item.base[0]}].` : "") + col,
                          );
                        } else {
                          props.onCopy(c.value);
                        }
                      }}
                      onDblClick={() => {
                        const c = cell();
                        if (c.editable && cellPathKey()) setEditing(cellPathKey());
                      }}
                    >
                      <Show
                        when={!isEditing()}
                        fallback={
                          <input
                            ref={focusEdit}
                            value={
                              cell().value === undefined ||
                              cell().value === null ||
                              typeof cell().value === "object"
                                ? ""
                                : String(cell().value)
                            }
                            class="w-full rounded border border-[#58a6ff] bg-[#010409] px-1.5 py-0.5 font-mono text-[12.5px] text-[#c9d1d9] outline-none"
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => {
                              const c = cell();
                              if (e.key === "Enter") {
                                e.preventDefault();
                                commitEdit(c);
                              } else if (e.key === "Escape") {
                                setEditing(null);
                              }
                            }}
                            onBlur={() => commitEdit(cell())}
                          />
                        }
                      >
                        <span
                          style={{
                            color: cell().isKey ? "#a5d6ff" : TYPE_COLORS[cell().type] || "#c9d1d9",
                            ...(isNested()
                              ? {
                                  border: "1px solid #30363d",
                                  "border-radius": "4px",
                                  padding: "0 6px",
                                  background: "#161b22",
                                  "font-size": "11px",
                                }
                              : {}),
                            ...(cell().type === "null" || cell().type === "undefined"
                              ? { "font-style": "italic", opacity: "0.85" }
                              : {}),
                          }}
                        >
                          {displayVal(cell().value, cell().type)}
                        </span>
                      </Show>
                    </td>
                  );
                }}
              </For>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
