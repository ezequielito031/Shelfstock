"use client";
// Manager screen: what to order, in aisle order, grouped by department
// (or by how it's ordered: ordering gun vs each vendor).
//   Ordered  -> after scanning it with the gun / giving it to the vendor
//   Received -> it came in the delivery
//   Missing  -> it wasn't in the delivery: goes back on the list

import { useCallback, useEffect, useState } from "react";

export default function ReorderClient() {
  const [by, setBy] = useState("department");
  const [data, setData] = useState(null);
  const [toast, setToast] = useState(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/reorder?by=${by}`, { cache: "no-store" });
    if (res.status === 401) return window.location.assign("/");
    setData(await res.json());
  }, [by]);

  useEffect(() => {
    load();
  }, [load]);

  function showToast(text, kind = "ok") {
    setToast({ text, kind });
    setTimeout(() => setToast(null), 3000);
  }

  async function setStatus(flag, status, note) {
    const res = await fetch(`/api/flags/${flag.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, ...(note ? { note } : {}) }),
    });
    if (!res.ok) return showToast("Couldn't update. Try again.", "error");
    if (status === "open") showToast("Back on the list: missing from delivery.");
    await load();
  }

  if (!data) return <p className="muted">Loading…</p>;

  const toOrderCount = data.groups.reduce((s, g) => s + g.toOrder.length, 0);
  const outCount = data.groups.reduce((s, g) => s + g.outCount, 0);
  const awaitingCount = data.groups.reduce((s, g) => s + g.awaiting.length, 0);

  return (
    <div className="stack">
      <div className="summary three">
        <div><b>{toOrderCount}</b><span className="muted small">to order</span></div>
        <div><b className="out-text">{outCount}</b><span className="muted small">completely out</span></div>
        <div><b>{awaitingCount}</b><span className="muted small">waiting for delivery</span></div>
      </div>

      <div className="segmented" role="group" aria-label="Group list by">
        <button className={by === "department" ? "on" : ""} onClick={() => setBy("department")}>By department</button>
        <button className={by === "source" ? "on" : ""} onClick={() => setBy("source")}>Gun / vendor</button>
      </div>

      {data.groups.length === 0 && (
        <div className="card empty">Nothing on the list. Use the <b>Flag</b> page to mark items Low or Out, and they show up here in aisle order.</div>
      )}

      {data.groups.map((g) => (
        <section key={g.key} className="card group">
          <div className="group-head">
            <h2>
              {g.title}
              {g.method && <span className={`badge method ${g.method}`}>{g.method === "gun" ? "ordering gun" : "vendor"}</span>}
              {g.orderToday && <span className="badge today">order day today</span>}
            </h2>
          </div>

          {g.toOrder.length > 0 && (
            <ul className="flag-list">
              {g.toOrder.map((f, i) => (
                <FlagRow key={f.id} flag={f} showAisle={f.aisle !== g.toOrder[i - 1]?.aisle} by={by}>
                  <button className="btn small primary" onClick={() => setStatus(f, "ordered")}>Ordered</button>
                  <button className="btn small ghost" onClick={() => setStatus(f, "cancelled")} aria-label={`Remove ${f.name} ${f.variant || ""}`}>✕</button>
                </FlagRow>
              ))}
            </ul>
          )}

          {g.awaiting.length > 0 && (
            <>
              <h3 className="muted small upper">Waiting for delivery</h3>
              <ul className="flag-list awaiting">
                {g.awaiting.map((f) => (
                  <FlagRow key={f.id} flag={f} by={by}>
                    <button className="btn small" onClick={() => setStatus(f, "received")}>Received</button>
                    <button className="btn small missing" onClick={() => setStatus(f, "open", "Missing from delivery")}>Missing</button>
                  </FlagRow>
                ))}
              </ul>
            </>
          )}
        </section>
      ))}

      {toast && <div className={`toast ${toast.kind}`} role="status">{toast.text}</div>}
    </div>
  );
}

function FlagRow({ flag, showAisle, by, children }) {
  return (
    <>
      {showAisle && flag.aisle && <li className="aisle-label">{flag.aisle}</li>}
      <li>
        <div>
          <span className={`badge ${flag.level}`}>{flag.level}</span>{" "}
          {flag.name}
          {flag.variant && <b> · {flag.variant}</b>}
          <div className="muted small">
            {by === "source" ? flag.department : flag.source?.method === "gun" ? "ordering gun" : flag.source?.name || ""}
            {flag.qty_needed ? ` · ×${flag.qty_needed} ${flag.unit || ""}` : ""}
            {flag.note ? ` · ${flag.note}` : ""}
          </div>
        </div>
        <div className="row">{children}</div>
      </li>
    </>
  );
}
