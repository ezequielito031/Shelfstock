"use client";
// Manager passcode form. On success the server sets a cookie and we open the reorder list.

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setMessage(data.error || "Couldn't log in.");
    router.replace("/reorder");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card stack">
      <label htmlFor="passcode">Manager passcode</label>
      <input
        id="passcode"
        type="password"
        inputMode="numeric"
        autoComplete="current-password"
        value={passcode}
        onChange={(e) => setPasscode(e.target.value)}
        required
      />
      <button className="btn primary" disabled={busy}>{busy ? "Checking…" : "Enter"}</button>
      {message && <p className="error" role="alert">{message}</p>}
    </form>
  );
}
