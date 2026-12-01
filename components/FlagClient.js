"use client";
// Flag screen. When another department manager tells him something is low
// (or he sees it), the ordering manager records it right away, so it can't
// be forgotten. Each product shows all its variations (flavors, sizes) in
// one card. Built for one hand in an aisle.

import { useEffect, useMemo, useState } from "react";
import { compareAisles } from "@/lib/reorder";

const DEPARTMENT_ORDER = ["Dairy", "Produce", "Deli", "Meat", "Bread", "Beverages", "Chips & Snacks", "Grocery", "Frozen", "Household", "Health & Beauty"];

export default function FlagClient() {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/items");
      if (res.status === 401) return window.location.assign("/");
      setItems((await res.json()).items || []);
      setLoading(false);
    })();
  }, []);

  const departments = useMemo(() => {
    const present = [...new Set(items.map((i) => i.department))];
    return present.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  }, [items]);

  // Filter, then group the variations of each product into one card.
  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    const groups = new Map();
    for (const item of items) {
      if (department && item.department !== department) continue;
      const text = `${item.name} ${item.variant ?? ""}`.toLowerCase();
      if (q && !text.includes(q)) continue;
      const key = `${item.department}|${item.name}`;
      if (!groups.has(key)) groups.set(key, { key, name: item.name, department: item.department, aisle: item.aisle, variants: [] });
      groups.get(key).variants.push(item);
    }
    const list = [...groups.values()];
    for (const g of list) g.variants.sort((a, b) => (a.variant || "").localeCompare(b.variant || ""));
    return list.sort((a, b) => compareAisles(a.aisle, b.aisle) || a.name.localeCompare(b.name));
  }, [items, query, department]);

  function showToast(text, kind = "ok") {
    setToast({ text, kind });
    setTimeout(() => setToast(null), 2500);
  }

  async function flag(item, level) {
    setBusyId(item.id);
    const res = await fetch("/api/flags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item_id: item.id, level }),
    });
    const data = await res.json();
    setBusyId(null);
    if (!res.ok) return showToast(data.error || "Couldn't save. Try again.", "error");
    setItems((list) => list.map((i) => (i.id === item.id ? { ...i, flag: data.flag } : i)));
    showToast(`${item.variant ? `${item.name} (${item.variant})` : item.name}: ${data.message}`);
  }

  return (
    <div className="stack">
      <input
        type="search"
        placeholder="Search: yogurt, chips, vanilla…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search items"
      />
      <div className="chips" role="group" aria-label="Department">
        <button className={`chip ${department === "" ? "on" : ""}`} onClick={() => setDepartment("")}>All</button>
        {departments.map((d) => (
          <button key={d} className={`chip ${department === d ? "on" : ""}`} onClick={() => setDepartment(d)}>
            {d}
          </button>
        ))}
      </div>

      {loading && <p className="muted">Loading items…</p>}
      {!loading && products.length === 0 && (
        <p className="muted">No items match. Ask the manager to add it on the Items page.</p>
      )}

      {products.map((p) => (
        <section key={p.key} className="product-card">
          <div className="product-head">
            <span className="item-name">{p.name}</span>
            <span className="muted small">{p.department}{p.aisle ? ` · ${p.aisle}` : ""}</span>
          </div>
          <ul className="variant-list">
            {p.variants.map((item) => (
              <li key={item.id} className="variant-row">
                <span className="variant-name">
                  {item.variant || "Regular"}
                  {item.flag && <StatusBadge flag={item.flag} />}
                </span>
                <span className="item-actions">
                  <button
                    className={`btn small low ${item.flag?.status === "open" && item.flag.level === "low" ? "selected" : ""}`}
                    disabled={busyId === item.id}
                    onClick={() => flag(item, "low")}
                    aria-label={`${p.name} ${item.variant || ""} is low`}
                  >
                    Low
                  </button>
                  <button
                    className={`btn small out ${item.flag?.status === "open" && item.flag.level === "out" ? "selected" : ""}`}
                    disabled={busyId === item.id}
                    onClick={() => flag(item, "out")}
                    aria-label={`${p.name} ${item.variant || ""} is out`}
                  >
                    Out
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {toast && <div className={`toast ${toast.kind}`} role="status">{toast.text}</div>}
    </div>
  );
}

function rank(department) {
  const i = DEPARTMENT_ORDER.indexOf(department);
  return i === -1 ? 99 : i;
}

function StatusBadge({ flag }) {
  if (flag.status === "ordered") return <span className="badge ordered">ordered</span>;
  return <span className={`badge ${flag.level}`}>{flag.level === "out" ? "out" : "low"} · on list</span>;
}
