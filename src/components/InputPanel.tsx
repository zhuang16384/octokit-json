import { Show, createEffect } from "solid-js";
import { primaryBtn, outlineBtn, ghostBtn } from "@/components/ui/styles";

export interface InputPanelProps {
  text: string;
  setText: (v: string) => void;
  onParse: () => void;
  onLoadSample: () => void;
  onClear: () => void;
  onFile: (file: File) => void;
  error: string;
}

export function InputPanel(props: InputPanelProps) {
  let taRef: HTMLTextAreaElement | undefined;

  // Keep the uncontrolled textarea synced when the parent changes the text
  // (e.g. Load sample / file upload / cell edits writing back).
  createEffect(() => {
    if (taRef && taRef.value !== props.text) taRef.value = props.text;
  });

  const handleFile = (e: Event) => {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0];
    if (f) props.onFile(f);
    input.value = ""; // allow re-selecting the same file later
  };

  return (
    <div class="shrink-0 border-b border-[#21262d] bg-[#0a0d12] px-4 py-3">
      <textarea
        ref={taRef}
        spellcheck={false}
        placeholder='Paste JSON here — e.g. [{ "id": 1, "name": "Ada" }]'
        onInput={(e) => props.setText(e.currentTarget.value)}
        class="h-[120px] w-full resize-y rounded-lg border border-[#30363d] bg-[#010409] p-[11px] font-mono text-[12.5px] leading-[1.55] text-[#c9d1d9] outline-none"
      />
      <div class="mt-2.5 flex flex-wrap items-center gap-2">
        <button class={primaryBtn} onClick={() => props.onParse()}>
          ▶ Parse
        </button>
        <label class={`${outlineBtn} cursor-pointer`}>
          ↥ Upload file
          <input
            type="file"
            accept=".json,application/json,text/plain"
            class="hidden"
            onChange={handleFile}
          />
        </label>
        <button class={outlineBtn} onClick={() => props.onLoadSample()}>
          ◈ Load sample
        </button>
        <button class={ghostBtn} onClick={() => props.onClear()}>
          Clear
        </button>
        <Show when={props.error}>
          <span class="inline-flex items-center gap-1.5 font-sans text-[12px] text-[#ff7b72]">
            ⚠ {props.error}
          </span>
        </Show>
      </div>
    </div>
  );
}
