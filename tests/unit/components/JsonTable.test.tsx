import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@solidjs/testing-library";
import { JsonTable } from "@/components/JsonTable";
import { buildTableModel, type TableItem, type TableModel } from "@/lib/json";

/** Build the props App would normally compute, for a given dataset. */
function tableProps(data: unknown, overrides: Partial<Parameters<typeof JsonTable>[0]> = {}) {
  const model = buildTableModel(data, false) as TableModel;
  const items = model.items.map((item: TableItem) => ({
    item,
    displayIndex: model.kind === "object" ? (item.base[0] as string) : (item.base[0] as number),
  }));
  return {
    model,
    items,
    visibleCols: model.columns,
    flatten: false,
    sortKey: null,
    sortDir: 0,
    onSort: vi.fn(),
    onInspect: vi.fn(),
    onCopy: vi.fn(),
    onEditCell: vi.fn(),
    ...overrides,
  };
}

describe("JsonTable (renderer)", () => {
  it("renders column headers with type hints", () => {
    render(() => <JsonTable {...tableProps([{ id: 1, name: "Ada", active: true }])} />);

    // Header text includes the key + the ↕ glyph + the type hint beneath.
    expect(screen.getByText("id")).toBeInTheDocument();
    expect(screen.getByText("name")).toBeInTheDocument();
    expect(screen.getByText("active")).toBeInTheDocument();
    expect(screen.getByText("number")).toBeInTheDocument();
    expect(screen.getByText("string")).toBeInTheDocument();
    expect(screen.getByText("boolean")).toBeInTheDocument();
  });

  it("renders one body row per item plus the index column", () => {
    const { container } = render(() => <JsonTable {...tableProps([{ id: 1 }, { id: 2 }])} />);

    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(screen.getByText("#")).toBeInTheDocument();
    expect(screen.getAllByText("0").length).toBeGreaterThan(0); // first index
  });

  it("renders nested cells as inspectable { n } / [ n ] chips", () => {
    render(() =>
      <JsonTable {...tableProps([{ obj: { a: 1, b: 2 }, arr: [1, 2, 3] }])} />,
    );
    expect(screen.getByText("{ 2 }")).toBeInTheDocument();
    expect(screen.getByText("[ 3 ]")).toBeInTheDocument();
  });

  it("calls onSort when a header is clicked", () => {
    const onSort = vi.fn();
    render(() => <JsonTable {...tableProps([{ id: 1 }], { onSort })} />);

    fireEvent.click(screen.getByText("id"));
    expect(onSort).toHaveBeenCalledWith("id");
  });

  it("calls onInspect when a nested cell is clicked", () => {
    const onInspect = vi.fn();
    render(() => <JsonTable {...tableProps([{ obj: { a: 1 } }], { onInspect })} />);

    fireEvent.click(screen.getByText("{ 1 }"));
    expect(onInspect).toHaveBeenCalledWith({ a: 1 }, "[0].obj");
  });

  it("calls onCopy when a scalar cell is clicked", () => {
    const onCopy = vi.fn();
    render(() => <JsonTable {...tableProps([{ name: "Ada" }], { onCopy })} />);

    fireEvent.click(screen.getByText("Ada"));
    expect(onCopy).toHaveBeenCalledWith("Ada");
  });

  it("enters edit mode on double-click and commits via onEditCell", () => {
    const onEditCell = vi.fn();
    render(() => <JsonTable {...tableProps([{ count: 5 }], { onEditCell })} />);

    // Scalar cell starts as text; double-click swaps it for an input.
    fireEvent.dblClick(screen.getByText("5"));
    const input = screen.getByDisplayValue("5") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "42" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onEditCell).toHaveBeenCalledWith([0, "count"], 42);
  });

  it("cancels editing on Escape without committing", () => {
    const onEditCell = vi.fn();
    render(() => <JsonTable {...tableProps([{ count: 5 }], { onEditCell })} />);

    fireEvent.dblClick(screen.getByText("5"));
    const input = screen.getByDisplayValue("5") as HTMLInputElement;
    fireEvent.keyDown(input, { key: "Escape" });

    expect(onEditCell).not.toHaveBeenCalled();
  });

  it("renders a type-hint per visible column only", () => {
    render(() => (
      <JsonTable
        {...tableProps([{ id: 1, name: "x", active: true }], { visibleCols: ["id"] })}
      />
    ));
    expect(screen.getByText("id")).toBeInTheDocument();
    expect(screen.queryByText("name")).not.toBeInTheDocument();
  });
});
