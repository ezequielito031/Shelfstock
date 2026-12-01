// Input validation for everything that comes from the browser.
// Rule: never trust the client. Each function returns { ok: true, value }
// with cleaned data, or { ok: false, error } with a message to show.

const LEVELS = ["low", "out"];
const STATUSES = ["open", "ordered", "received", "cancelled"];
const METHODS = ["gun", "vendor"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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

// Status change. "open" with a note is used for "Missing from delivery".
export function validateStatus(body) {
  if (!STATUSES.includes(body?.status)) return { ok: false, error: "Unknown status." };
  const note = cleanText(body?.note, 140);
  return { ok: true, value: { status: body.status, ...(note ? { note } : {}) } };
}

export function validateItem(body, { partial = false } = {}) {
  const value = {};
  if (!partial || body?.name !== undefined) {
    const name = cleanText(body?.name, 80);
    if (!name) return { ok: false, error: "Product name is required." };
    value.name = name;
  }
  if (!partial || body?.variant !== undefined) value.variant = cleanText(body?.variant, 60) || null;
  if (!partial || body?.department !== undefined) value.department = cleanText(body?.department, 40) || "Other";
  if (!partial || body?.aisle !== undefined) value.aisle = cleanText(body?.aisle, 30) || null;
  if (!partial || body?.unit !== undefined) value.unit = cleanText(body?.unit, 20) || null;
  if (!partial || body?.source_id !== undefined) value.source_id = cleanText(body?.source_id, 64) || null;
  if (body?.active !== undefined) {
    if (typeof body.active !== "boolean") return { ok: false, error: "Active must be true or false." };
    value.active = body.active;
  }
  if (partial && Object.keys(value).length === 0) return { ok: false, error: "Nothing to update." };
  return { ok: true, value };
}

// Several variations of one product at once: "Vanilla, Strawberry, Plain".
export function splitVariants(text) {
  if (typeof text !== "string") return [];
  const seen = new Set();
  return text
    .split(",")
    .map((v) => cleanText(v, 60))
    .filter((v) => v && !seen.has(v.toLowerCase()) && seen.add(v.toLowerCase()))
    .slice(0, 30);
}

export function validateSource(body) {
  const name = cleanText(body?.name, 80);
  if (!name) return { ok: false, error: "Name is required." };
  if (!METHODS.includes(body?.method)) return { ok: false, error: "Pick ordering gun or vendor." };
  const days = Array.isArray(body?.order_days) ? body.order_days : [];
  if (days.some((d) => !DAYS.includes(d))) return { ok: false, error: "Unknown order day." };
  return {
    ok: true,
    value: { name, method: body.method, order_days: DAYS.filter((d) => days.includes(d)).join(",") },
  };
}
