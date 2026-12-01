import { describe, it, expect } from "vitest";
import { groupFlags, isOrderDay, displayName, byAisleThenName } from "../lib/reorder.js";

// Monday Nov 30, 2026, 9am in New York (14:00 UTC)
const MONDAY = new Date("2026-11-30T14:00:00Z");
const gun = { id: "g", name: "Warehouse (ordering gun)", method: "gun", order_days: "" };
const dairyVendor = { id: "d", name: "Dairy vendor", method: "vendor", order_days: "Mon,Thu" };

let n = 0;
function flag(o) {
  n += 1;
  return { id: `f${n}`, name: "Item", variant: null, department: "Grocery", aisle: "Aisle 5", unit: "case",
    level: "low", status: "open", qty_needed: null, note: null, source: gun, ...o };
}

describe("groupFlags by department", () => {
  it("returns an empty list when nothing is flagged", () => {
    expect(groupFlags([], { date: MONDAY })).toEqual([]);
  });

  it("groups by department, alphabetically", () => {
    const groups = groupFlags([flag({ department: "Produce" }), flag({ department: "Dairy" }), flag({ department: "Grocery" })], { date: MONDAY });
    expect(groups.map((g) => g.title)).toEqual(["Dairy", "Grocery", "Produce"]);
  });

  it("sorts items in aisle order (Aisle 2 before Aisle 10), then product, then variation", () => {
    const [g] = groupFlags([
      flag({ name: "Rice", aisle: "Aisle 10" }),
      flag({ name: "Soda", variant: "Orange", aisle: "Aisle 2" }),
      flag({ name: "Soda", variant: "Cola", aisle: "Aisle 2" }),
    ], { date: MONDAY });
    expect(g.toOrder.map(displayName)).toEqual(["Soda (Cola)", "Soda (Orange)", "Rice"]);
  });

  it("splits open (to order) from ordered (waiting), counts 'out', ignores finished flags", () => {
    const [g] = groupFlags([
      flag({ name: "A", level: "out" }),
      flag({ name: "B", status: "ordered" }),
      flag({ name: "C", status: "received" }),
      flag({ name: "D", status: "cancelled" }),
    ], { date: MONDAY });
    expect(g.toOrder.map((f) => f.name)).toEqual(["A"]);
    expect(g.awaiting.map((f) => f.name)).toEqual(["B"]);
    expect(g.outCount).toBe(1);
  });
});

describe("groupFlags by source (gun vs vendor)", () => {
  it("groups by how it's ordered, 'Not set' last, and marks vendor visit days", () => {
    const groups = groupFlags([
      flag({ source: dairyVendor, department: "Dairy" }),
      flag({ source: null }),
      flag({ source: gun }),
    ], { by: "source", date: MONDAY });
    expect(groups.map((g) => g.title)).toEqual(["Dairy vendor", "Warehouse (ordering gun)", "Not set"]);
    expect(groups[0]).toMatchObject({ method: "vendor", orderToday: true });
    expect(groups[1]).toMatchObject({ method: "gun", orderToday: false });
  });
});

describe("isOrderDay", () => {
  it("uses New York time, not UTC", () => {
    // 2am UTC Tuesday is still 9pm Monday in New York
    expect(isOrderDay("Mon", new Date("2026-12-01T02:00:00Z"))).toBe(true);
  });
  it("handles empty or messy values", () => {
    expect(isOrderDay("", MONDAY)).toBe(false);
    expect(isOrderDay(" Mon , Thu ", MONDAY)).toBe(true);
  });
});

describe("byAisleThenName", () => {
  it("puts items without an aisle last", () => {
    const list = [{ name: "B", aisle: null }, { name: "A", aisle: "Aisle 1" }].sort(byAisleThenName);
    expect(list.map((i) => i.name)).toEqual(["A", "B"]);
  });
});
