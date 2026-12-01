import { requireManager } from "@/lib/session";
import NavBar from "@/components/NavBar";
import ItemsClient from "@/components/ItemsClient";

export const dynamic = "force-dynamic";

export default async function ItemsPage() {
  await requireManager();
  return (
    <>
      <NavBar active="items" />
      <main>
        <h1>Items and ordering</h1>
        <p className="muted">Products and their variations, by department and aisle. Turn items off instead of deleting them.</p>
        <ItemsClient />
      </main>
    </>
  );
}
