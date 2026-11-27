import { requireManager } from "@/lib/session";
import NavBar from "@/components/NavBar";
import FlagClient from "@/components/FlagClient";

export const dynamic = "force-dynamic";

export default async function FlagPage() {
  await requireManager();
  return (
    <>
      <NavBar active="flag" />
      <main>
        <h1>Running low?</h1>
        <p className="muted">When a department manager tells you something is low, or you see it yourself, find the product and tap <b>Low</b> or <b>Out</b> on that flavor or size. It's saved right away, so nothing gets forgotten.</p>
        <FlagClient />
      </main>
    </>
  );
}
