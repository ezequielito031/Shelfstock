// Home = passcode screen. Already logged in? Go straight to the right page.
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import LoginForm from "@/components/LoginForm";

export default async function Home() {
  const session = await getSession();
  if (session) redirect("/reorder");
  return (
    <main className="login">
      <div className="brand">
        <span className="logo" aria-hidden>▤</span>
        <h1>ShelfStock</h1>
      </div>
      <p className="muted">Write down what's low the moment you hear it. See everything missing in one list, in aisle order.</p>
      <LoginForm />
    </main>
  );
}
