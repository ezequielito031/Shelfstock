// POST /api/session  -> log in with the manager passcode (sets the session cookie)
// DELETE /api/session -> log out

import { cookies } from "next/headers";
import {
  SESSION_COOKIE, SESSION_DAYS, isManagerPasscode, createSessionToken,
  tooManyAttempts, recordFailedAttempt, clearAttempts,
} from "@/lib/auth";
import { json, error, readBody, handle } from "@/lib/http";

export const POST = handle(async (request) => {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (tooManyAttempts(ip)) return error("Too many tries. Wait 10 minutes.", 429);

  const { passcode } = await readBody(request);
  if (!isManagerPasscode(passcode)) {
    recordFailedAttempt(ip);
    return error("Wrong passcode.", 401);
  }
  clearAttempts(ip);

  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,               // JavaScript in the page can't read it
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return json({ ok: true });
});

export const DELETE = handle(async () => {
  (await cookies()).delete(SESSION_COOKIE);
  return json({ ok: true });
});
