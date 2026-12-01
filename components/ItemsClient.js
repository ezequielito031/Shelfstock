"use client";
// Manager screen: add products with all their variations at once, set the
// department, aisle and how each item is ordered (gun or vendor), and turn
// items off instead of deleting them.

import { useEffect, useState } from "react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DEPARTMENTS = ["Dairy", "Produce", "Deli", "Meat", "Bread", "Beverages", "Chips & Snacks", "Grocery", "Frozen", "Household", "Health & Beauty"];
const emptyProduct = { name: "", variants: "", department: "", aisle: "", unit: "", source_id: "" };
const emptySource = { name: "", method: "vendor", order_days: [] };

export default function ItemsClient() {
  const [items, setItems] = useState([]);
  const [sources, setSources] = useState([]);
  const [product, setProduct] = useState(emptyProduct);
  const [source, setSource] = useState(emptySource);
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState(null);

  async function load() {
    const [i, s] = await Promise.all([fetch("/api/items?all=1"), fetch("/api/sources")]);
    if (i.status === 401 || s.status === 401) return window.location.assign("/");
    setItems((await i.json()).items);
    setSources((await s.json()).sources);
  }

  useEffect(() => {
    load();
  }, []);

  async function send(url, method, body) {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) {
      setMessage({ kind: "error", text: data.error || "Couldn't save." });
      return null;
    }
    setMessage(null);
    await load();
    return data;
  }

  async function addProduct(e) {
    e.preventDefault();
    const data = await send("/api/items", "POST", product);
    if (data) {
      setMessage({ kind: "ok", text: `Added ${product.name} (${data.items.length} item${data.items.length === 1 ? "" : "s"}).` });
      setProduct({ ...emptyProduct, department: product.department, aisle: product.aisle, unit: product.unit, source_id: product.source_id });
    }
  }

  async function addSource(e) {
    e.preventDefault();
    if (await send("/api/sources", "POST", source)) {
      setMessage({ kind: "ok", text: `Added ${source.name}.` });
      setSource(emptySource);
    }
  }

  function toggleDay(day) {
    const days = source.order_days.includes(day) ? source.order_days.filter((d) => d !== day) : [...source.order_days, day];
    setSource({ ...source, order_days: days });
  }

  const departments = [...new Set([...DEPARTMENTS, ...items.map((i) => i.department)])];
  const q = filter.trim().toLowerCase();
  const shown = items
    .filter((i) => `${i.name} ${i.variant ?? ""} ${i.department}`.toLowerCase().includes(q))
    .sort((a, b) => a.department.localeCompare(b.department) || a.name.localeCompare(b.name) || (a.variant || "").localeCompare(b.variant || ""));

  return (
    <div className="stack">
      {message && <p className={message.kind === "error" ? "error" : "ok"} role="status">{message.text}</p>}

      <div className="grid-2">
        <form className="card stack" onSubmit={addProduct}>
          <h2>Add a product</h2>
          <input placeholder="Product (e.g. Yogurt, 32 oz)" value={product.name}
            onChange={(e) => setProduct({ ...product, name: e.target.value })} required />
          <input placeholder="Variations, comma separated (Plain, Vanilla, Strawberry)" value={product.variants}
            onChange={(e) => setProduct({ ...product, variants: e.target.value })} />
          <select value={product.department} onChange={(e) => setProduct({ ...product, department: e.target.value })} required>
            <option value="">Department…</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <div className="row">
            <input placeholder="Aisle (e.g. Aisle 4)" value={product.aisle}
              onChange={(e) => setProduct({ ...product, aisle: e.target.value })} />
            <input placeholder="Unit (case, box)" value={product.unit}
              onChange={(e) => setProduct({ ...product, unit: e.target.value })} />
          </div>
          <select value={product.source_id} onChange={(e) => setProduct({ ...product, source_id: e.target.value })}>
            <option value="">How it's ordered…</option>
            {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <button className="btn primary">Add product</button>
        </form>

        <form className="card stack" onSubmit={addSource}>
          <h2>Add an ordering gun or vendor</h2>
          <input placeholder="Name (e.g. Bread vendor)" value={source.name}
            onChange={(e) => setSource({ ...source, name: e.target.value })} required />
          <div className="segmented" role="group" aria-label="Ordering method">
            <button type="button" className={source.method === "gun" ? "on" : ""} onClick={() => setSource({ ...source, method: "gun" })}>Ordering gun</button>
            <button type="button" className={source.method === "vendor" ? "on" : ""} onClick={() => setSource({ ...source, method: "vendor" })}>Vendor rep</button>
          </div>
          <span className="muted small">Order or visit days (optional)</span>
          <div className="chips" role="group" aria-label="Order days">
            {DAYS.map((d) => (
              <button type="button" key={d} className={`chip ${source.order_days.includes(d) ? "on" : ""}`} onClick={() => toggleDay(d)}>{d}</button>
            ))}
          </div>
          <button className="btn primary">Add</button>
        </form>
      </div>

      <section className="card">
        <div className="row between wrap">
          <h2>All items ({items.length})</h2>
          <input type="search" placeholder="Filter" value={filter} onChange={(e) => setFilter(e.target.value)} className="narrow" />
        </div>
        <ul className="manage-list">
          {shown.map((item) => (
            <li key={item.id} className={item.active ? "" : "inactive"}>
              <div>
                <div>{item.name}{item.variant && <b> · {item.variant}</b>}</div>
                <div className="muted small">{item.department}{item.aisle ? ` · ${item.aisle}` : ""}{item.unit ? ` · ${item.unit}` : ""}</div>
              </div>
              <div className="row">
                <select aria-label={`How ${item.name} ${item.variant || ""} is ordered`} value={item.source_id || ""}
                  onChange={(e) => send(`/api/items/${item.id}`, "PATCH", { source_id: e.target.value })}>
                  <option value="">Not set</option>
                  {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <button className="btn small" onClick={() => send(`/api/items/${item.id}`, "PATCH", { active: !item.active })}>
                  {item.active ? "Turn off" : "Turn on"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
