// For pages (server components): is the manager logged in? If not, go to the login page.

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, readSessionToken } from "./auth.js";

export async function getSession() {
  const store = await cookies();
  return readSessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function requireManager() {
  const session = await getSession();
  if (!session) redirect("/");
  return session;
}
