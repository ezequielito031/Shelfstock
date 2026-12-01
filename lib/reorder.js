// Core reorder logic: pure functions, no database or network.
// Takes flags (items marked "low" or "out") and turns them into lists the
// manager can act on:
//   - grouped by DEPARTMENT (he orders department by department), or
//   - grouped by ORDER SOURCE (ordering gun vs each vendor rep).
// Inside each group, items are sorted by AISLE, so the list follows his
// walk through the store with the ordering gun.
// Tested in tests/reorder.test.js.

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const STORE_TIME_ZONE = "America/New_York";

// "Mon" for the given date, in the store's time zone (servers run in UTC).
export function storeWeekday(date = new Date()) {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: STORE_TIME_ZONE }).format(date);
}

// orderDays is text like "Mon,Thu". Is today one of them?
export function isOrderDay(orderDays, date = new Date()) {
  if (!orderDays) return false;
  const today = storeWeekday(date);
  return orderDays
    .split(",")
    .map((d) => d.trim())
    .filter((d) => DAY_NAMES.includes(d))
    .includes(today);
}

// "Milk, gallon (2%)" or just "Bananas".
export function displayName(flagOrItem) {
  return flagOrItem.variant ? `${flagOrItem.name} (${flagOrItem.variant})` : flagOrItem.name;
}

// Sort by aisle (natural order, so "Aisle 2" comes before "Aisle 10"),
// then product name, then variant.
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

// Items with no aisle set go last.
export function compareAisles(a, b) {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return collator.compare(a, b);
}
export function byAisleThenName(a, b) {
  return (
    compareAisles(a.aisle, b.aisle) ||
    collator.compare(a.name, b.name) ||
    collator.compare(a.variant || "", b.variant || "")
  );
}

const NO_SOURCE = { id: null, name: "Not set", method: null, order_days: "" };

/**
 * Group active flags.
 * Each flag looks like:
 *   { id, item_id, name, variant, department, aisle, unit,
 *     level: "low"|"out", qty_needed, note, status: "open"|"ordered",
 *     source: { id, name, method: "gun"|"vendor", order_days } | null }
 * by: "department" (default) or "source".
 * Returns groups sorted by title, each with:
 *   toOrder:  open flags (still to order), in aisle order
 *   awaiting: ordered flags (waiting for the delivery), in aisle order
 *   outCount: how many are completely out (shown as urgent)
 */
export function groupFlags(flags, { by = "department", date = new Date() } = {}) {
  const groups = new Map();

  for (const flag of flags) {
    if (flag.status !== "open" && flag.status !== "ordered") continue;
    const source = flag.source ?? NO_SOURCE;
    const key = by === "source" ? source.id ?? "none" : flag.department || "Other";
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        title: by === "source" ? source.name : flag.department || "Other",
        method: by === "source" ? source.method : null,
        orderToday: by === "source" ? isOrderDay(source.order_days, date) : false,
        toOrder: [],
        awaiting: [],
        outCount: 0,
      });
    }
    const group = groups.get(key);
    if (flag.status === "open") {
      group.toOrder.push(flag);
      if (flag.level === "out") group.outCount += 1;
    } else {
      group.awaiting.push(flag);
    }
  }

  const result = [...groups.values()];
  for (const g of result) {
    g.toOrder.sort(byAisleThenName);
    g.awaiting.sort(byAisleThenName);
  }
  // "Not set" goes last; everything else alphabetical.
  return result.sort((a, b) => {
    if (a.key === "none") return 1;
    if (b.key === "none") return -1;
    return collator.compare(a.title, b.title);
  });
}
