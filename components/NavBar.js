"use client";
// Top bar with the three pages.

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NavBar({ active }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/session", { method: "DELETE" });
    router.replace("/");
    router.refresh();
  }

  const links = [
    { key: "flag", href: "/flag", label: "Flag" },
    { key: "reorder", href: "/reorder", label: "Reorder" },
    { key: "items", href: "/items", label: "Items" },
  ];

  return (
    <header className="nav">
      <span className="nav-brand"><span className="logo small" aria-hidden>▤</span> <span className="nav-text">ShelfStock</span></span>
      <nav>
        {links.map((l) => (
          <Link key={l.key} href={l.href} className={active === l.key ? "active" : ""}>
            {l.label}
          </Link>
        ))}
        <button className="link" onClick={logout}>Log out</button>
      </nav>
    </header>
  );
}
