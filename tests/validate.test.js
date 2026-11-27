import { describe, it, expect } from "vitest";
import { validateFlag } from "../lib/validate.js";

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
