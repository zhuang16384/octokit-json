import { createMemo, createSignal, Show, type JSX } from "solid-js";
import { Header } from "@/components/Header";
import { Toolbar, type ViewMode } from "@/components/Toolbar";
import { InputPanel } from "@/components/InputPanel";
import { JsonGrid } from "@/components/JsonGrid";
import { DetailDrawer } from "@/components/DetailDrawer";
import { ToastProvider, useToast } from "@/components/Toast";
import {
  buildTableModel,
  clone,
  copyText,
  cellFor,
  sampleData,
  setAt,
  type TableItem,
  type TableModel,
} from "@/lib/json";

/**
 * Application shell. Holds all shared state (data, mode, search, flatten,
 * hidden columns, sort, drawer) and wires the header / toolbar / input panel
 * / grid / drawer together. Toast notifications are provided via context.
 */
function AppInner() {
  const { notify } = useToast();

  const [text, setText] = createSignal(JSON.stringify(sampleData(), null, 2));
  const [data, setData] = createSignal<unknown>(sampleData());
  const [error, setError] = createSignal("");
  const [mode, setMode] = createSignal<ViewMode>("table");
  const [inputOpen, setInputOpen] = createSignal(true);
  const [search, setSearch] = createSignal("");
  const [flatten, setFlatten] = createSignal(false);
  const [hiddenCols, setHiddenCols] = createSignal<string[]>([]);
  const [sortKey, setSortKey] = createSignal<string | null>(null);
  const [sortDir, setSortDir] = createSignal(0);
  const [colsMenuOpen, setColsMenuOpen] = createSignal(false);
  const [drawer, setDrawer] = createSignal<{ value: unknown; label: string } | null>(null);

  // ---- derived table model ----
  const model = createMemo<TableModel | null>(() => buildTableModel(data(), flatten()));
  const visibleCols = createMemo(() => {
    const m = model();
    if (!m) return [] as string[];
    return m.columns.filter((c) => !hiddenCols().includes(c));
  });

  // Filter (by row JSON) then sort — single source of truth for both the grid
  // and the toolbar's row count.
  const items = createMemo<{ item: TableItem; displayIndex: string | number }[]>(() => {
    const m = model();
    if (!m) return [];
    const q = search().trim().toLowerCase();
    let rows = m.items.filter((it) => !q || JSON.stringify(it.val).toLowerCase().includes(q));
    const sk = sortKey();
    const sd = sortDir();
    if (sk && sd !== 0) {
      rows = rows
        .slice()
        .sort((a, b) => {
          const av = cellFor(a, sk, m, flatten()).value;
          const bv = cellFor(b, sk, m, flatten()).value;
          const an = typeof av === "number";
          const bn = typeof bv === "number";
          const r =
            an && bn
              ? (av as number) - (bv as number)
              : String(av === undefined ? "" : av).localeCompare(String(bv === undefined ? "" : bv));
          return r * sd;
        });
    }
    return rows.map((item) => ({
      item,
      displayIndex: m.kind === "object" ? (item.base[0] as string) : (item.base[0] as number),
    }));
  });

  const countLabel = createMemo(() => {
    const n = items().length;
    const cols = visibleCols().length;
    const q = search().trim();
    return `${n} ${n === 1 ? "row" : "rows"}${q ? " · filtered" : ""} · ${cols} cols`;
  });

  // ---- clipboard helper ----
  const copyAndNotify = async (v: unknown) => {
    const short = await copyText(v);
    notify("Copied: " + short);
  };

  // ---- data loading ----
  const loadFrom = (parsed: unknown, silent = false) => {
    setData(parsed);
    setError("");
    setSortKey(null);
    setSortDir(0);
    setHiddenCols([]);
    if (!silent) notify("Parsed OK");
  };

  const onParse = () => {
    const raw = text();
    if (!raw.trim()) {
      setError("Empty input");
      setData(null);
      return;
    }
    try {
      loadFrom(JSON.parse(raw));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setData(null);
    }
  };

  const onLoadSample = () => {
    const sample = sampleData();
    setText(JSON.stringify(sample, null, 2));
    loadFrom(sample);
    setInputOpen(true);
  };

  const onClear = () => {
    setText("");
    setData(null);
    setError("");
  };

  const onFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      setText(result);
      try {
        loadFrom(JSON.parse(result));
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        setData(null);
      }
    };
    reader.readAsText(file);
  };

  // ---- toolbar actions ----
  const onSort = (col: string) => {
    if (sortKey() !== col) {
      setSortKey(col);
      setSortDir(1);
      return;
    }
    const next = sortDir() === 1 ? -1 : sortDir() === -1 ? 0 : 1;
    setSortDir(next);
    setSortKey(next === 0 ? null : col);
  };

  const toggleFlatten = () => {
    setFlatten((f) => !f);
    setHiddenCols([]);
    setSortKey(null);
    setSortDir(0);
  };

  const toggleCol = (c: string) =>
    setHiddenCols((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const setViewMode = (m: ViewMode) => {
    setMode(m);
    setColsMenuOpen(false);
  };

  // ---- cell edit ----
  const onEditCell = (path: (string | number)[], value: unknown) => {
    const cur = data();
    if (cur == null) return;
    const next = clone(cur);
    setAt(next, path, value);
    setData(next);
    setText(JSON.stringify(next, null, 2));
    notify("Cell updated");
  };

  // ---- drawer ----
  const onInspect = (value: unknown, label: string) => setDrawer({ value, label });
  const closeDrawer = () => setDrawer(null);

  return (
    <>
      <Header data={data()} />

      <Toolbar
        mode={mode()}
        setMode={setViewMode}
        inputOpen={inputOpen()}
        toggleInput={() => setInputOpen((v) => !v)}
        search={search()}
        setSearch={setSearch}
        isTable={mode() === "table"}
        flatten={flatten()}
        toggleFlatten={toggleFlatten}
        columns={model()?.columns ?? []}
        hiddenCols={hiddenCols()}
        toggleCol={toggleCol}
        colsMenuOpen={colsMenuOpen()}
        toggleColsMenu={() => setColsMenuOpen((v) => !v)}
        countLabel={countLabel()}
        onCopyAll={() => {
          if (data() != null) copyAndNotify(data());
        }}
      />

      <Show when={inputOpen()}>
        <InputPanel
          text={text()}
          setText={setText}
          onParse={onParse}
          onLoadSample={onLoadSample}
          onClear={onClear}
          onFile={onFile}
          error={error()}
        />
      </Show>

      <JsonGrid
        data={data()}
        mode={mode()}
        model={model()}
        items={items()}
        visibleCols={visibleCols()}
        flatten={flatten()}
        sortKey={sortKey()}
        sortDir={sortDir()}
        onSort={onSort}
        onInspect={onInspect}
        onCopy={copyAndNotify}
        onTreeCopy={copyAndNotify}
        onEditCell={onEditCell}
      />

      <DetailDrawer
        open={drawer() !== null}
        label={drawer()?.label ?? ""}
        value={drawer()?.value}
        onClose={closeDrawer}
        onCopy={copyAndNotify}
      />
    </>
  );
}

export default function App(): JSX.Element {
  return (
    <div class="relative flex h-screen flex-col overflow-hidden bg-[#0d1117] font-mono text-[#c9d1d9]">
      <ToastProvider>
        <AppInner />
      </ToastProvider>
    </div>
  );
}
