// Sorting helpers for the store's aisles.
// (Next: group flagged items by department for the reorder list.)

const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

// "Aisle 2" before "Aisle 10"; items with no aisle go last.
export function compareAisles(a, b) {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return collator.compare(a, b);
}
