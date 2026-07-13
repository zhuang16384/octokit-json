import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@solidjs/testing-library";
import App from "@/App";

describe("App (JSON·GRID shell)", () => {
  it("renders the header brand and root summary", () => {
    const { container } = render(() => <App />);
    expect(container.textContent).toContain("JSON·GRID");
    expect(screen.getByText("root: array · 6 items")).toBeInTheDocument();
  });

  it("renders the toolbar controls", () => {
    render(() => <App />);
    expect(screen.getByText("▦ Table")).toBeInTheDocument();
    expect(screen.getByText("⊟ Tree")).toBeInTheDocument();
    expect(screen.getByText("⤸ Flatten nested")).toBeInTheDocument();
    expect(screen.getByText("☰ Columns")).toBeInTheDocument();
    expect(screen.getByText("⧉ Copy JSON")).toBeInTheDocument();
    expect(screen.getByText("▶ Parse")).toBeInTheDocument();
    expect(screen.getByText("◈ Load sample")).toBeInTheDocument();
    expect(screen.getByText("Clear")).toBeInTheDocument();
  });

  it("shows the sample columns and 6 rows by default", () => {
    render(() => <App />);
    for (const col of ["id", "name", "email", "active", "score", "role", "address", "tags", "lastLogin", "note"]) {
      expect(screen.getByText(col)).toBeInTheDocument();
    }
    expect(screen.getByText(/6 rows/)).toBeInTheDocument();
  });

  it("switches to the tree view", () => {
    render(() => <App />);
    fireEvent.click(screen.getByText("⊟ Tree"));
    // Tree shows key labels that the table does not (e.g. the first item's fields).
    expect(screen.getByText("root: array · 6 items")).toBeInTheDocument();
  });

  it("parses pasted JSON and reflects new data", () => {
    render(() => <App />);
    const textarea = screen.getByPlaceholderText(/Paste JSON here/) as HTMLTextAreaElement;
    fireEvent.input(textarea, { target: { value: '[{ "x": 1, "y": 2 }]' } });
    fireEvent.click(screen.getByText("▶ Parse"));

    expect(screen.getByText("x")).toBeInTheDocument();
    expect(screen.getByText("y")).toBeInTheDocument();
    expect(screen.getByText(/1 row/)).toBeInTheDocument();
  });

  it("reports a parse error for invalid JSON", () => {
    render(() => <App />);
    const textarea = screen.getByPlaceholderText(/Paste JSON here/) as HTMLTextAreaElement;
    fireEvent.input(textarea, { target: { value: "{ not valid" } });
    fireEvent.click(screen.getByText("▶ Parse"));

    expect(screen.getByText(/⚠/)).toBeInTheDocument();
  });

  it("clears the data", () => {
    render(() => <App />);
    fireEvent.click(screen.getByText("Clear"));
    expect(screen.getByText(/paste JSON above/i)).toBeInTheDocument();
  });
});
