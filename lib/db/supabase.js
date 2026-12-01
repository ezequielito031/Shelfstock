// Supabase (hosted Postgres) backend, used when deployed.
// Same functions as lib/db/local.js, so the rest of the app doesn't care
// which one runs. Tables: supabase/migrations/001_init.sql.
//
// Security: uses the SERVICE ROLE key, which bypasses Row Level Security.
// That's OK because this file only runs on the server (API routes).
// The key is never sent to the browser.

import { createClient } from "@supabase/supabase-js";

let client;
function db() {
  if (!client) {
    client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
  }
  return client;
}

// Supabase returns { data, error }. Throw on error so the API returns 500.
function check({ data, error }) {
  if (error) throw new Error(`Database error: ${error.message}`);
  return data;
}

const ACTIVE = ["open", "ordered"];

export async function listSources() {
  return check(await db().from("sources").select("*").order("name"));
}

export async function createSource(values) {
  return check(await db().from("sources").insert(values).select().single());
}

export async function listItems({ includeInactive = false } = {}) {
  let query = db().from("items").select("*, sources(name, method)");
  if (!includeInactive) query = query.eq("active", true);
  const items = check(await query);
  const flags = check(await db().from("flags").select("*").in("status", ACTIVE));
  const byItem = new Map(flags.map((f) => [f.item_id, f]));
  return items.map(({ sources, ...i }) => ({
    ...i,
    source_name: sources?.name ?? null,
    source_method: sources?.method ?? null,
    flag: byItem.get(i.id) ?? null,
  }));
}

export async function createItems(rows) {
  return check(await db().from("items").insert(rows).select());
}

export async function updateItem(id, values) {
  const { data, error } = await db().from("items").update(values).eq("id", id).select().maybeSingle();
  if (error) throw new Error(`Database error: ${error.message}`);
  return data;
}

export async function flagItem({ item_id, level, qty_needed, note }) {
  const item = check(await db().from("items").select("id").eq("id", item_id).eq("active", true).maybeSingle());
  if (!item) return { error: "Item not found." };

  const existing = check(
    await db().from("flags").select("*").eq("item_id", item_id).in("status", ACTIVE).maybeSingle()
  );
  if (existing?.status === "ordered") return { flag: existing, alreadyOrdered: true };
  if (existing) {
    const flag = check(
      await db().from("flags").update({ level, qty_needed, note }).eq("id", existing.id).select().single()
    );
    return { flag, updated: true };
  }

  const { data, error } = await db()
    .from("flags")
    .insert({ item_id, level, qty_needed, note, status: "open" })
    .select()
    .single();
  // 23505 = unique violation: someone flagged the same item at the same
  // moment. The database index blocked the duplicate; update theirs instead.
  if (error?.code === "23505") return flagItem({ item_id, level, qty_needed, note });
  if (error) throw new Error(`Database error: ${error.message}`);
  return { flag: data };
}

export async function updateFlagStatus(id, { status, note }) {
  const changes = { status };
  if (note !== undefined) changes.note = note;
  if (status === "ordered") changes.ordered_at = new Date().toISOString();
  if (status === "received") changes.received_at = new Date().toISOString();
  const { data, error } = await db().from("flags").update(changes).eq("id", id).select().maybeSingle();
  if (error) throw new Error(`Database error: ${error.message}`);
  return data;
}

export async function listActiveFlags() {
  const rows = check(
    await db()
      .from("flags")
      .select("*, items(name, variant, department, aisle, unit, sources(id, name, method, order_days))")
      .in("status", ACTIVE)
  );
  return rows.map(({ items, ...f }) => ({
    ...f,
    name: items?.name ?? "(deleted item)",
    variant: items?.variant ?? null,
    department: items?.department ?? null,
    aisle: items?.aisle ?? null,
    unit: items?.unit ?? null,
    source: items?.sources ?? null,
  }));
}
