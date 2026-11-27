// Turns lib/seed-data.js into supabase/seed.sql (starter data for Supabase).
// Run: node scripts/make-seed-sql.js
import { writeFileSync } from "node:fs";
import { seedProducts, seedSources } from "../lib/seed-data.js";

const q = (v) => (v === null || v === undefined ? "null" : `'${String(v).replaceAll("'", "''")}'`);
const lines = [
  "-- Starter data: real departments and ordering methods, FAKE example items.",
  "-- Run after 001_init.sql (SQL Editor -> paste -> Run).",
  "",
];
for (const s of seedSources) {
  lines.push(`insert into sources (name, method, order_days) values (${q(s.name)}, ${q(s.method)}, ${q(s.order_days)});`);
}
lines.push("");
let rows = 0;
for (const [name, variants, department, aisle, unit, key] of seedProducts) {
  const source = seedSources.find((s) => s.key === key).name;
  for (const variant of variants.length ? variants : [null]) {
    rows += 1;
    lines.push(
      `insert into items (name, variant, department, aisle, unit, source_id) select ${q(name)}, ${q(variant)}, ${q(department)}, ${q(aisle)}, ${q(unit)}, id from sources where name = ${q(source)};`
    );
  }
}
writeFileSync("supabase/seed.sql", lines.join("\n") + "\n");
console.log(`Wrote supabase/seed.sql (${seedSources.length} sources, ${rows} items)`);
