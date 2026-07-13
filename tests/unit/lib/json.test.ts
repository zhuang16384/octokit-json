import { describe, it, expect } from "vitest";
import {
  jtype,
  displayVal,
  flattenObj,
  getAt,
  setAt,
  clone,
  buildTableModel,
  cellFor,
  columnTypeHint,
  TYPE_COLORS,
} from "@/lib/json";

describe("jtype", () => {
  it("classifies primitives", () => {
    expect(jtype("s")).toBe("string");
    expect(jtype(1)).toBe("number");
    expect(jtype(true)).toBe("boolean");
    expect(jtype(null)).toBe("null");
    expect(jtype(undefined)).toBe("undefined");
  });

  it("classifies containers", () => {
    expect(jtype({})).toBe("object");
    expect(jtype([])).toBe("array");
    expect(jtype([1, 2])).toBe("array");
  });
});

describe("TYPE_COLORS", () => {
  it("maps every JSON type to a colour", () => {
    for (const t of ["string", "number", "boolean", "null", "object", "array", "undefined"] as const) {
      expect(TYPE_COLORS[t]).toMatch(/^#/);
    }
  });
});

describe("displayVal", () => {
  it("renders scalars plainly", () => {
    expect(displayVal("hi")).toBe("hi");
    expect(displayVal(42)).toBe("42");
    expect(displayVal(true)).toBe("true");
    expect(displayVal(false)).toBe("false");
    expect(displayVal(null)).toBe("null");
  });

  it("summarises containers with their length", () => {
    expect(displayVal([1, 2, 3])).toBe("[ 3 ]");
    expect(displayVal({ a: 1, b: 2 })).toBe("{ 2 }");
  });
});

describe("flattenObj", () => {
  it("flattens nested objects with dotted keys", () => {
    expect(flattenObj({ a: { b: { c: 1 } }, d: 2 }, "", {})).toEqual({
      "a.b.c": 1,
      d: 2,
    });
  });

  it("treats arrays as leaf values (not descended)", () => {
    expect(flattenObj({ list: [1, 2] }, "", {})).toEqual({ list: [1, 2] });
  });
});

describe("getAt / setAt", () => {
  it("reads nested values", () => {
    const obj = { a: [{ b: 5 }] };
    expect(getAt(obj, ["a", 0, "b"])).toBe(5);
    expect(getAt(obj, ["a", 9, "b"])).toBeUndefined();
  });

  it("writes nested values mutably", () => {
    const obj: any = { a: { b: 1 } };
    setAt(obj, ["a", "b"], 99);
    expect(obj.a.b).toBe(99);
  });
});

describe("clone", () => {
  it("deep-clones via JSON", () => {
    const src = { a: [1, { b: 2 }] };
    const copy = clone(src);
    expect(copy).toEqual(src);
    expect(copy).not.toBe(src);
    copy.a[1].b = 99;
    expect(src.a[1].b).toBe(2);
  });
});

describe("buildTableModel", () => {
  it("returns null for non-objects", () => {
    expect(buildTableModel(null, false)).toBeNull();
    expect(buildTableModel(42, false)).toBeNull();
    expect(buildTableModel("x", false)).toBeNull();
  });

  it("infers columns as the union of keys for an array of objects", () => {
    const m = buildTableModel([{ id: 1, name: "Ada" }, { id: 2, age: 30 }], false)!;
    expect(m.kind).toBe("array");
    expect(m.allObjects).toBe(true);
    expect(m.columns).toEqual(["id", "name", "age"]);
    expect(m.items.map((it) => it.base)).toEqual([[0], [1]]);
  });

  it("uses key/value columns for an object of scalars", () => {
    const m = buildTableModel({ a: 1, b: 2 }, false)!;
    expect(m.kind).toBe("object");
    expect(m.allObjects).toBe(false);
    expect(m.columns).toEqual(["key", "value"]);
    expect(m.items[0].kv).toEqual({ key: "a", value: 1 });
  });

  it("uses a value column for an array of primitives", () => {
    const m = buildTableModel([1, 2, 3], false)!;
    expect(m.allObjects).toBe(false);
    expect(m.columns).toEqual(["value"]);
  });

  it("flattens nested objects when flatten=true", () => {
    const m = buildTableModel(
      [{ address: { city: "NYC", geo: { lat: 1 } } }, { address: { city: "LA" } }],
      true,
    )!;
    expect(m.columns).toEqual(["address.city", "address.geo.lat"]);
    expect(m.items[0].flat!["address.city"]).toBe("NYC");
  });
});

describe("cellFor", () => {
  it("resolves a regular object cell with an editable path", () => {
    const m = buildTableModel([{ id: 1, name: "Ada" }], false)!;
    const cell = cellFor(m.items[0], "name", m, false);
    expect(cell.value).toBe("Ada");
    expect(cell.type).toBe("string");
    expect(cell.editable).toBe(true);
    expect(cell.path).toEqual([0, "name"]);
  });

  it("marks nested cells non-editable", () => {
    const m = buildTableModel([{ addr: { city: "NYC" } }], false)!;
    const cell = cellFor(m.items[0], "addr", m, false);
    expect(cell.type).toBe("object");
    expect(cell.editable).toBe(false);
  });

  it("uses dotted paths for flattened columns", () => {
    const m = buildTableModel([{ addr: { city: "NYC" } }], true)!;
    const cell = cellFor(m.items[0], "addr.city", m, true);
    expect(cell.value).toBe("NYC");
    expect(cell.path).toEqual([0, "addr", "city"]);
  });

  it("marks the key column non-editable in key/value mode", () => {
    const m = buildTableModel({ a: 1 }, false)!;
    const cell = cellFor(m.items[0], "key", m, false);
    expect(cell.isKey).toBe(true);
    expect(cell.editable).toBe(false);
  });
});

describe("columnTypeHint", () => {
  it("returns the type of the first defined, non-null value", () => {
    const m = buildTableModel([{ a: null }, { a: 5 }, { a: "x" }], false)!;
    expect(columnTypeHint("a", m, false)).toBe("number");
  });

  it("returns undefined when the column is entirely empty", () => {
    const m = buildTableModel([{ a: null }, { a: undefined }], false)!;
    expect(columnTypeHint("a", m, false)).toBe("undefined");
  });
});
