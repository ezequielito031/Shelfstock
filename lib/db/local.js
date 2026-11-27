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

// Open + ordered flags, with item and order-source details attached.
