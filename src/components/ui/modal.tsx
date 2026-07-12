import { JSX, onMount, onCleanup, Show, createSignal } from "solid-js";
import { X } from "lucide-solid";
import { cn } from "@/lib/utils";

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: JSX.Element;
    class?: string;
}

export function Modal(props: ModalProps) {
    let dialogRef: HTMLDivElement | undefined;

    const handleBackdropClick = (e: MouseEvent) => {
        if (e.target === dialogRef) {
            props.onClose();
        }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape" && props.isOpen) {
            props.onClose();
        }
    };

    onMount(() => {
        document.addEventListener("keydown", handleKeyDown);
    });

    onCleanup(() => {
        document.removeEventListener("keydown", handleKeyDown);
    });

    return (
        <Show when={props.isOpen}>
            <div
                ref={dialogRef}
                class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
                onClick={handleBackdropClick}
            >
                <div
                    class={cn(
                        "relative bg-[#1e1e1e] border border-[#333] rounded-lg shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col m-4",
                        props.class
                    )}
                >
                    {/* Header */}
                    <div class="flex items-center justify-between px-4 py-3 border-b border-[#333] shrink-0">
                        <h2 class="text-sm font-semibold text-gray-200">{props.title}</h2>
                        <button
                            onClick={props.onClose}
                            class="text-gray-400 hover:text-white transition-colors p-1 rounded hover:bg-white/10"
                            aria-label="Close"
                        >
                            <X class="w-4 h-4" />
                        </button>
                    </div>

                    {/* Content */}
                    <div class="flex-1 overflow-auto p-4">
                        {props.children}
                    </div>
                </div>
            </div>
        </Show>
    );
}
