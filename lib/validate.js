// Input validation for everything that comes from the browser.
// Rule: never trust the client. Each function returns { ok: true, value }
// with cleaned data, or { ok: false, error } with a message to show.

const LEVELS = ["low", "out"];

function cleanText(value, max) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ").slice(0, max);
}

function optionalInt(value, min, max) {
  if (value === undefined || value === null || value === "") return { ok: true, value: null };
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return { ok: false };
  return { ok: true, value: n };
}

export function validateFlag(body) {
  const item_id = cleanText(body?.item_id, 64);
  if (!item_id) return { ok: false, error: "Pick an item." };
  if (!LEVELS.includes(body?.level)) return { ok: false, error: "Level must be low or out." };
  const qty = optionalInt(body?.qty_needed, 1, 999);
  if (!qty.ok) return { ok: false, error: "Quantity must be a whole number from 1 to 999." };
  return {
    ok: true,
    value: { item_id, level: body.level, qty_needed: qty.value, note: cleanText(body?.note, 140) || null },
  };
}
