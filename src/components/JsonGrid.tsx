import { Show } from "solid-js";
import { JsonTable, type JsonTableProps } from "./JsonTable";
import { JsonTree } from "./JsonTree";
import type { ViewMode } from "./Toolbar";

/**
 * Main viewer: switches between Table and Tree views and renders the empty
 * state. The table is wrapped in its own scroll container so the sticky
 * header/columns work; the tree scrolls inside the same area.
 *
 * All shared state comes from the parent (App) via props.
 */
export interface JsonGridProps extends Omit<JsonTableProps, "model"> {
  data: unknown;
  mode: ViewMode;
  model: JsonTableProps["model"];
  items: JsonTableProps["items"];
  onTreeCopy: (v: unknown) => void;
}

export function JsonGrid(props: JsonGridProps) {
  const hasData = () => props.data != null;

  return (
    <div class="relative flex-1 min-h-0 overflow-auto">
      <Show
        when={hasData()}
        fallback={
          <div class="flex h-full flex-col items-center justify-center gap-3.5 text-[#484f58]">
            <div class="text-[46px] leading-none">{"{ }"}</div>
            <div class="font-sans text-sm text-[#6e7681]">
              No data — paste JSON above and hit Parse, or load the sample.
            </div>
          </div>
        }
      >
        <Show
          when={props.mode === "table"}
          fallback={
            <div class="px-4 py-3.5 text-[12.5px] leading-[1.7]">
              {/* `keyed` remounts the tree whenever the root value changes so
                  local expansion state resets on new data. */}
              <Show when={props.data} keyed>
                <JsonTree value={props.data} onCopy={props.onTreeCopy} />
              </Show>
            </div>
          }
        >
          <Show when={props.model}>
            <JsonTable
              model={props.model}
              items={props.items}
              visibleCols={props.visibleCols}
              flatten={props.flatten}
              sortKey={props.sortKey}
              sortDir={props.sortDir}
              onSort={props.onSort}
              onInspect={props.onInspect}
              onCopy={props.onCopy}
              onEditCell={props.onEditCell}
            />
          </Show>
        </Show>
      </Show>
    </div>
  );
}
