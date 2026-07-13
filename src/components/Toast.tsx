import {
  createContext,
  createSignal,
  onCleanup,
  useContext,
  type Accessor,
  type JSX,
} from "solid-js";

/**
 * Global toast notification.
 * Any component under <ToastProvider> can call `useToast().notify(msg)` to
 * flash a brief message bottom-centre, matching the design's toast.
 */

interface ToastContextValue {
  message: Accessor<string>;
  notify: (msg: string) => void;
}

const ToastContext = createContext<ToastContextValue>();

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a <ToastProvider>");
  return ctx;
}

export function ToastProvider(props: { children: JSX.Element }) {
  const [message, setMessage] = createSignal("");
  let timer: ReturnType<typeof setTimeout> | undefined;

  const notify = (msg: string) => {
    clearTimeout(timer);
    setMessage(msg);
    timer = setTimeout(() => setMessage(""), 1400);
  };

  onCleanup(() => clearTimeout(timer));

  return (
    <ToastContext.Provider value={{ message, notify }}>
      {props.children}
      {/* Toast — positioned relative to the app container (which is position:relative). */}
      {message() && (
        <div
          class="absolute bottom-5 left-1/2 z-[60] flex items-center gap-2 rounded-lg border border-[#30363d] bg-[#161b22] px-4 py-2.5 font-sans text-[12.5px] text-[#c9d1d9] shadow-[0_10px_30px_rgba(1,4,9,0.6)]"
          style={{ animation: "jgToast 1.4s ease forwards" }}
        >
          <span class="text-[#7ee787]">✓</span>
          {message()}
        </div>
      )}
    </ToastContext.Provider>
  );
}
