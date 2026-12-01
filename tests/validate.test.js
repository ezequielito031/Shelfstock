import { describe, it, expect } from "vitest";
import { validateFlag, validateItem, validateSource, validateStatus, splitVariants } from "../lib/validate.js";

describe("validateFlag", () => {
  it("accepts a normal flag and cleans the note", () => {
    const r = validateFlag({ item_id: "abc", level: "out", qty_needed: "2", note: "  top   shelf " });
    expect(r).toEqual({ ok: true, value: { item_id: "abc", level: "out", qty_needed: 2, note: "top shelf" } });
  });
  it("rejects bad levels and quantities", () => {
    expect(validateFlag({ item_id: "abc", level: "gone" }).ok).toBe(false);
    expect(validateFlag({ item_id: "abc", level: "low", qty_needed: 0 }).ok).toBe(false);
    expect(validateFlag({ item_id: "abc", level: "low", qty_needed: 2.5 }).ok).toBe(false);
    expect(validateFlag({ level: "low" }).ok).toBe(false);
  });
});

describe("items and variations", () => {
  it("requires a product name, allows partial updates", () => {
    expect(validateItem({ name: " " }).ok).toBe(false);
    expect(validateItem({ active: false }, { partial: true })).toEqual({ ok: true, value: { active: false } });
    expect(validateItem({}, { partial: true }).ok).toBe(false);
  });
  it("splits variations, trims them and drops duplicates", () => {
    expect(splitVariants(" Vanilla, strawberry ,Vanilla,, Plain")).toEqual(["Vanilla", "strawberry", "Plain"]);
    expect(splitVariants(undefined)).toEqual([]);
  });
});

describe("sources and statuses", () => {
  it("needs a method (gun or vendor) and orders days Mon..Sun", () => {
    expect(validateSource({ name: "Dairy vendor", method: "vendor", order_days: ["Thu", "Mon"] }).value.order_days).toBe("Mon,Thu");
    expect(validateSource({ name: "Dairy vendor", method: "fax" }).ok).toBe(false);
    expect(validateSource({ name: "Dairy", method: "gun", order_days: ["Funday"] }).ok).toBe(false);
  });
  it("only allows known statuses, and keeps a note for 'missing from delivery'", () => {
    expect(validateStatus({ status: "received" })).toEqual({ ok: true, value: { status: "received" } });
    expect(validateStatus({ status: "open", note: "Missing from delivery" }).value.note).toBe("Missing from delivery");
    expect(validateStatus({ status: "deleted" }).ok).toBe(false);
  });
});
