import { For, Show, createEffect, onCleanup } from "solid-js";
import { seg, pill } from "@/components/ui/styles";

export type ViewMode = "table" | "tree";

export interface ToolbarProps {
  mode: ViewMode;
  setMode: (m: ViewMode) => void;

  inputOpen: boolean;
  toggleInput: () => void;

  search: string;
  setSearch: (v: string) => void;

  isTable: boolean;

  flatten: boolean;
  toggleFlatten: () => void;

  columns: string[];
  hiddenCols: string[];
  toggleCol: (c: string) => void;
  colsMenuOpen: boolean;
  toggleColsMenu: () => void;

  countLabel: string;
  onCopyAll: () => void;
}

export function Toolbar(props: ToolbarProps) {
  // Close the columns dropdown when clicking outside of it.
  let colsWrap: HTMLDivElement | undefined;
  createEffect(() => {
    if (!props.colsMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (colsWrap && !colsWrap.contains(e.target as Node)) props.toggleColsMenu();
    };
    document.addEventListener("mousedown", onDocClick);
    onCleanup(() => document.removeEventListener("mousedown", onDocClick));
  });

  return (
    <div class="flex shrink-0 flex-wrap items-center gap-2.5 border-b border-[#21262d] bg-[#0d1117] px-4 py-2">
      <button class={pill(props.inputOpen)} onClick={() => props.toggleInput()}>
        {props.inputOpen ? "▾ Input" : "▸ Input"}
      </button>

      <div class="h-5 w-px bg-[#21262d]" />

      {/* Mode segmented control */}
      <div class="inline-flex rounded-[7px] border border-[#30363d] bg-[#161b22] p-[2px]">
        <button class={seg(props.isTable)} onClick={() => props.setMode("table")}>
          ▦ Table
        </button>
        <button class={seg(!props.isTable)} onClick={() => props.setMode("tree")}>
          ⊟ Tree
        </button>
      </div>

      {/* Search / filter */}
      <div class="inline-flex min-w-[220px] flex-0 max-w-[300px] items-center gap-[7px] rounded-[7px] border border-[#30363d] bg-[#161b22] px-2.5 py-[5px]">
        <span class="text-[12px] text-[#6e7681]">⌕</span>
        <input
          value={props.search}
          onInput={(e) => props.setSearch(e.currentTarget.value)}
          placeholder="filter rows & values…"
          class="w-full border-none bg-transparent font-mono text-[12px] text-[#c9d1d9] outline-none"
        />
        <Show when={props.search}>
          <button
            class="cursor-pointer border-none bg-transparent px-0 text-[13px] text-[#6e7681]"
            onClick={() => props.setSearch("")}
          >
            ✕
          </button>
        </Show>
      </div>

      {/* Flatten (table only) */}
      <Show when={props.isTable}>
        <button class={pill(props.flatten)} onClick={() => props.toggleFlatten()}>
          ⤸ Flatten nested
        </button>
      </Show>

      {/* Columns menu (table only) */}
      <div class="relative" ref={colsWrap}>
        <Show when={props.isTable}>
          <button class={pill(props.colsMenuOpen)} onClick={() => props.toggleColsMenu()}>
            ☰ Columns
          </button>
        </Show>
        <Show when={props.colsMenuOpen}>
          <div class="absolute left-0 top-[34px] z-30 max-h-[320px] min-w-[190px] overflow-auto rounded-lg border border-[#30363d] bg-[#161b22] p-1.5 shadow-[0_12px_34px_rgba(1,4,9,0.7)]">
            <For each={props.columns}>
              {(c) => {
                const hidden = () => props.hiddenCols.includes(c);
                return (
                  <button
                    class={`flex w-full items-center gap-2 rounded-[5px] border-none bg-transparent px-2 py-[5px] text-left font-mono text-[12px] cursor-pointer ${
                      hidden() ? "text-[#6e7681]" : "text-[#c9d1d9]"
                    }`}
                    onClick={() => props.toggleCol(c)}
                  >
                    <span
                      class="inline-block w-[14px] text-[#58a6ff]"
                      style={{ visibility: hidden() ? "hidden" : "visible" }}
                    >
                      ✓
                    </span>
                    <span class="overflow-hidden text-ellipsis whitespace-nowrap">{c}</span>
                  </button>
                );
              }}
            </For>
          </div>
        </Show>
      </div>

      <div class="flex-1" />

      <span class="font-sans text-[11px] text-[#6e7681]">{props.countLabel}</span>
      <button
        class="rounded-[7px] border border-[#30363d] bg-[#161b22] px-[11px] py-1.5 font-sans text-[12px] text-[#c9d1d9] cursor-pointer hover:border-[#484f58] hover:bg-[#21262d]"
        onClick={() => props.onCopyAll()}
      >
        ⧉ Copy JSON
      </button>
    </div>
  );
}
