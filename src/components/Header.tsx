import { For } from "solid-js";
import { TYPE_COLORS, type JsonType, jtype } from "@/lib/json";

/** Coloured 2×2 logo mark, matching the design's brand glyph. */
function LogoMark() {
  return (
    <div class="grid h-5 w-5 grid-cols-2 grid-rows-2 gap-[2px] rounded-[5px] border border-[#30363d] bg-[#161b22] p-[3px]">
      <span style={{ background: TYPE_COLORS.string }} class="rounded-[1px]" />
      <span style={{ background: TYPE_COLORS.number }} class="rounded-[1px]" />
      <span style={{ background: TYPE_COLORS.boolean }} class="rounded-[1px]" />
      <span style={{ background: TYPE_COLORS.null }} class="rounded-[1px]" />
    </div>
  );
}

const LEGEND: { type: JsonType; label: string }[] = [
  { type: "string", label: "string" },
  { type: "number", label: "number" },
  { type: "boolean", label: "bool" },
  { type: "null", label: "null" },
];

/** Summarise the root value, e.g. "root: array · 6 items". */
export function rootSummary(data: unknown): string {
  if (data == null) return "no data";
  const t = jtype(data);
  if (t === "array") return `root: array · ${(data as unknown[]).length} items`;
  if (t === "object") return `root: object · ${Object.keys(data as object).length} keys`;
  return `root: ${t}`;
}

export function Header(props: { data: unknown }) {
  return (
    <div class="flex shrink-0 items-center gap-3.5 border-b border-[#21262d] bg-[#010409] px-4 py-2.5">
      <div class="flex items-center gap-2.5">
        <LogoMark />
        <span class="text-[13px] font-bold tracking-wide">
          JSON<span class="text-[#6e7681]">·</span>GRID
        </span>
      </div>

      <div class="h-4 w-px bg-[#21262d]" />

      <div class="font-sans text-[11.5px] text-[#8b949e]">{rootSummary(props.data)}</div>

      <div class="flex-1" />

      {/* Type legend */}
      <div class="flex items-center gap-3.5 font-sans text-[11px] text-[#6e7681]">
        <For each={LEGEND}>
          {(item) => (
            <span class="inline-flex items-center gap-[5px]">
              <span
                class="h-2 w-2 rounded-[2px]"
                style={{ background: TYPE_COLORS[item.type] }}
              />
              {item.label}
            </span>
          )}
        </For>
      </div>
    </div>
  );
}
