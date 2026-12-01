import { requireManager } from "@/lib/session";
import NavBar from "@/components/NavBar";
import ReorderClient from "@/components/ReorderClient";

export const dynamic = "force-dynamic";

export default async function ReorderPage() {
  await requireManager();
  return (
    <>
      <NavBar active="reorder" />
      <main>
        <h1>Reorder list</h1>
        <ReorderClient />
      </main>
    </>
  );
}
