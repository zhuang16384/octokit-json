import { Show } from "solid-js";
import { JsonTree } from "./JsonTree";

/**
 * Right-hand slide-in detail drawer used to inspect a nested object/array
 * referenced from a table cell. Renders the value as a collapsible tree.
 */
export interface DetailDrawerProps {
  open: boolean;
  label: string;
  value: unknown;
  onClose: () => void;
  onCopy: (v: unknown) => void;
}

export function DetailDrawer(props: DetailDrawerProps) {
  return (
    <Show when={props.open}>
      {/* Backdrop */}
      <div
        class="absolute inset-0 z-40 bg-[rgba(1,4,9,0.55)]"
        onClick={() => props.onClose()}
      />
      {/* Panel */}
      <div class="absolute bottom-0 right-0 top-0 z-[41] flex min-w-0 flex-col border-l border-[#30363d] bg-[#0d1117] shadow-[-18px_0_44px_rgba(1,4,9,0.6)]"
        style={{ width: "min(440px, 82vw)" }}
      >
        <div class="flex shrink-0 items-center gap-2.5 border-b border-[#21262d] px-4 py-3">
          <span class="font-sans text-[11px] text-[#8b949e]">INSPECT</span>
          <code class="text-[12px] text-[#a5d6ff]">{props.label}</code>
          <div class="flex-1" />
          <button
            class="cursor-pointer rounded-[6px] border border-[#30363d] bg-[#161b22] px-2 py-1 font-sans text-[11px] text-[#c9d1d9]"
            onClick={() => props.onCopy(props.value)}
          >
            ⧉ Copy
          </button>
          <button
            class="cursor-pointer border-none bg-transparent px-1 text-base text-[#8b949e]"
            onClick={() => props.onClose()}
          >
            ✕
          </button>
        </div>
        <div class="flex-1 overflow-auto px-4 py-3.5 text-[12.5px] leading-[1.7]">
          <JsonTree value={props.value} onCopy={props.onCopy} />
        </div>
      </div>
    </Show>
  );
}
