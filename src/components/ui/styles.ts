/**
 * Shared button class builders matching the JSON·GRID design language.
 * Kept here so Toolbar / InputPanel / drawer headers stay visually consistent.
 */

/** Segmented-control button (Table/Tree switch). */
export function seg(active: boolean): string {
  return [
    "rounded-[5px] px-3 py-[5px] font-sans text-[12px] cursor-pointer border-none",
    active
      ? "bg-[#21262d] font-semibold text-[#c9d1d9]"
      : "bg-transparent text-[#8b949e]",
  ].join(" ");
}

/** Pill toggle button (Input / Flatten / Columns). */
export function pill(active: boolean): string {
  return [
    "rounded-[7px] border px-[11px] py-1.5 font-sans text-[12px] cursor-pointer",
    active
      ? "border-[#1f6feb] bg-[#1f6feb22] text-[#58a6ff]"
      : "border-[#30363d] bg-[#161b22] text-[#c9d1d9]",
  ].join(" ");
}

/** Secondary outline button (Copy / Upload / Sample). */
export const outlineBtn =
  "rounded-[7px] border border-[#30363d] bg-[#161b22] px-[13px] py-[7px] font-sans text-[12.5px] text-[#c9d1d9] cursor-pointer";

/** Primary green action button (Parse). */
export const primaryBtn =
  "rounded-[7px] border border-[#2ea043] bg-[#238636] px-[15px] py-[7px] font-sans text-[12.5px] font-semibold text-white cursor-pointer";

/** Ghost/low-emphasis button (Clear). */
export const ghostBtn =
  "rounded-[7px] border border-[#30363d] bg-transparent px-[13px] py-[7px] font-sans text-[12.5px] text-[#8b949e] cursor-pointer";
