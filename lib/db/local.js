// Local backend: keeps all data in one JSON file (.data/shelfstock.json).
// Used for development and testing on your own computer, so the app runs
// with zero setup. NOT used when deployed (Vercel can't keep files);
// there, lib/db/supabase.js is used instead. Both export the same functions.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { seedProducts, seedSources } from "../seed-data.js";

const FILE = resolve(process.env.LOCAL_DATA_FILE || ".data/shelfstock.json");
const ACTIVE = ["open", "ordered"];

function seed() {
  const now = new Date().toISOString();
  const sourceIds = {};
  const sources = seedSources.map(({ key, ...s }) => {
    const id = randomUUID();
    sourceIds[key] = id;
    return { id, ...s, created_at: now };
  });
  const items = seedProducts.flatMap(([name, variants, department, aisle, unit, sourceKey]) =>
    (variants.length ? variants : [null]).map((variant) => ({
      id: randomUUID(),
      name,
      variant,
      department,
      aisle,
      unit,
      source_id: sourceIds[sourceKey],
      active: true,
      created_at: now,
    }))
  );
  return { sources, items, flags: [] };
}

function load() {
  if (!existsSync(FILE)) {
    const data = seed();
    save(data);
    return data;
  }
  return JSON.parse(readFileSync(FILE, "utf8"));
}

function save(data) {
  mkdirSync(dirname(FILE), { recursive: true });
  writeFileSync(FILE, JSON.stringify(data, null, 2));
}

export async function listSources() {
  return load().sources.sort((a, b) => a.name.localeCompare(b.name));
}

export async function createSource(values) {
  const data = load();
  const source = { id: randomUUID(), ...values, created_at: new Date().toISOString() };
  data.sources.push(source);
  save(data);
  return source;
}

export async function listItems({ includeInactive = false } = {}) {
  const data = load();
  const sources = new Map(data.sources.map((s) => [s.id, s]));
  const activeFlags = new Map(data.flags.filter((f) => ACTIVE.includes(f.status)).map((f) => [f.item_id, f]));
  return data.items
    .filter((i) => includeInactive || i.active)
    .map((i) => ({
      ...i,
      source_name: sources.get(i.source_id)?.name ?? null,
      source_method: sources.get(i.source_id)?.method ?? null,
      flag: activeFlags.get(i.id) ?? null,
    }));
}

// Adds one row per variation (or one row if there are none).
export async function createItems(rows) {
  const data = load();
  const now = new Date().toISOString();
  const created = rows.map((r) => ({ id: randomUUID(), active: true, ...r, created_at: now }));
  data.items.push(...created);
  save(data);
  return created;
}

export async function updateItem(id, values) {
  const data = load();
  const item = data.items.find((i) => i.id === id);
  if (!item) return null;
  Object.assign(item, values);
  save(data);
  return item;
}

// Create a flag, or update the open one for this item (never two at once).
// If the item was already ordered, leave it alone and say so.
export async function flagItem({ item_id, level, qty_needed, note }) {
  const data = load();
  if (!data.items.some((i) => i.id === item_id && i.active)) return { error: "Item not found." };
  const existing = data.flags.find((f) => f.item_id === item_id && ACTIVE.includes(f.status));
  if (existing?.status === "ordered") return { flag: existing, alreadyOrdered: true };
  if (existing) {
    Object.assign(existing, { level, qty_needed, note });
    save(data);
    return { flag: existing, updated: true };
  }
  const flag = {
    id: randomUUID(), item_id, level, qty_needed, note, status: "open",
    created_at: new Date().toISOString(), ordered_at: null, received_at: null,
  };
  data.flags.push(flag);
  save(data);
  return { flag };
}

export async function updateFlagStatus(id, { status, note }) {
  const data = load();
  const flag = data.flags.find((f) => f.id === id);
  if (!flag) return null;
  flag.status = status;
  if (note !== undefined) flag.note = note;
  if (status === "ordered") flag.ordered_at = new Date().toISOString();
  if (status === "received") flag.received_at = new Date().toISOString();
  save(data);
  return flag;
}

// Open + ordered flags, with item and order-source details attached.
export async function listActiveFlags() {
  const data = load();
  const items = new Map(data.items.map((i) => [i.id, i]));
  const sources = new Map(data.sources.map((s) => [s.id, s]));
  return data.flags
    .filter((f) => ACTIVE.includes(f.status))
    .map((f) => {
      const item = items.get(f.item_id) ?? {};
      const s = sources.get(item.source_id);
      return {
        ...f,
        name: item.name ?? "(deleted item)",
        variant: item.variant ?? null,
        department: item.department ?? null,
        aisle: item.aisle ?? null,
        unit: item.unit ?? null,
        source: s ? { id: s.id, name: s.name, method: s.method, order_days: s.order_days } : null,
      };
    });
}
