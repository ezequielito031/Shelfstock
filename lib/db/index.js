// Picks the data backend.
// - SUPABASE_URL set (deployed, or testing against Supabase): Supabase.
// - Otherwise: the local JSON file (zero-setup development).
// Every other file imports from here, so switching needs no code changes.

import * as local from "./local.js";
import * as supabase from "./supabase.js";

export const backendName = process.env.SUPABASE_URL ? "supabase" : "local";
const db = backendName === "supabase" ? supabase : local;

export const {
  listSources,
  createSource,
  listItems,
  createItems,
  updateItem,
  flagItem,
  updateFlagStatus,
  listActiveFlags,
} = db;
