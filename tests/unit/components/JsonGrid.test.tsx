import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@solidjs/testing-library";
import { JsonGrid } from "@/components/JsonGrid";
import { buildTableModel, type TableItem, type TableModel } from "@/lib/json";

const noop = () => {};

/** Minimal props matching what App passes; JsonTable is exercised in its own suite. */
function gridProps(data: unknown, mode: "table" | "tree" = "table") {
  const model = buildTableModel(data, false) as TableModel | null;
  const items = model
    ? model.items.map((item: TableItem) => ({
        item,
        displayIndex: model.kind === "object" ? (item.base[0] as string) : (item.base[0] as number),
      }))
    : [];
  return {
    data,
    mode,
    model,
    items,
    visibleCols: model?.columns ?? [],
    flatten: false,
    sortKey: null,
    sortDir: 0,
    onSort: noop,
    onInspect: noop,
    onCopy: noop,
    onTreeCopy: noop,
    onEditCell: noop,
  };
}

describe("JsonGrid (view switcher)", () => {
  it("shows the empty state when there is no data", () => {
    render(() => <JsonGrid {...gridProps(null, "table")} />);
    expect(screen.getByText(/No data/i)).toBeInTheDocument();
  });

  it("renders the table view in table mode", () => {
    render(() => <JsonGrid {...gridProps([{ id: 1, name: "Ada" }], "table")} />);
    expect(screen.getByText("id")).toBeInTheDocument();
    expect(screen.getByText("Ada")).toBeInTheDocument();
  });

  it("renders the tree view in tree mode", () => {
    render(() => <JsonGrid {...gridProps({ greeting: "hi", count: 3 }, "tree")} />);
    // Tree renders keys + values inline.
    expect(screen.getByText("greeting")).toBeInTheDocument();
    expect(screen.getByText("count")).toBeInTheDocument();
    expect(screen.getByText('"hi"')).toBeInTheDocument();
  });

  it("tree click-to-copy forwards to onTreeCopy", () => {
    const onTreeCopy = vi.fn();
    render(() => (
      <JsonGrid {...gridProps({ greeting: "hi" }, "tree")} onTreeCopy={onTreeCopy} />
    ));
    fireEvent.click(screen.getByText('"hi"'));
    expect(onTreeCopy).toHaveBeenCalledWith("hi");
  });
});
