// Simple, MVP-sized access control: ONE passcode for the store manager.
// No user accounts. After login we set a signed cookie: "<payload>.<signature>".
// The signature is an HMAC made with SESSION_SECRET, so nobody can make a
// valid cookie without knowing the secret, even if they copy the format.

import { createHmac, createHash, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "ss_session";
export const SESSION_DAYS = 30; // stays logged in on his phone's home screen
const ROLE = "manager";

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET must be set (16+ characters).");
  return s;
}

function sign(data) {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}

// Compare two strings in constant time, so timing doesn't leak how much matched.
function safeEqual(a, b) {
  const ha = createHash("sha256").update(String(a)).digest();
  const hb = createHash("sha256").update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

// True if the passcode matches the manager passcode.
export function isManagerPasscode(passcode) {
  const expected = process.env.OWNER_PASSCODE;
  if (!expected || typeof passcode !== "string" || passcode.length === 0) return false;
  return safeEqual(passcode, expected);
}

export function createSessionToken(now = Date.now()) {
  const payload = Buffer.from(
    JSON.stringify({ role: ROLE, exp: now + SESSION_DAYS * 24 * 60 * 60 * 1000 })
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

// Returns { role: "manager" } if the token is genuine and not expired, otherwise null.
export function readSessionToken(token, now = Date.now()) {
  if (typeof token !== "string" || !token.includes(".")) return null;
  const [payload, signature] = token.split(".");
  if (!safeEqual(signature, sign(payload))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof data.exp !== "number" || data.exp < now) return null;
    if (data.role !== ROLE) return null;
    return { role: ROLE };
  } catch {
    return null;
  }
}

// For API route handlers: returns the session, or null if not logged in.
export function sessionFromRequest(request) {
  return readSessionToken(request.cookies.get(SESSION_COOKIE)?.value);
}

// Very small login rate limit: 5 wrong tries per IP per 10 minutes.
// Note: on Vercel, memory is per server instance, so this slows guessing
// rather than fully stopping it. Good enough for an MVP; noted in README.
const attempts = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export function tooManyAttempts(ip, now = Date.now()) {
  const entry = attempts.get(ip);
  if (!entry || now - entry.start > WINDOW_MS) return false;
  return entry.count >= MAX_ATTEMPTS;
}

export function recordFailedAttempt(ip, now = Date.now()) {
  const entry = attempts.get(ip);
  if (!entry || now - entry.start > WINDOW_MS) attempts.set(ip, { start: now, count: 1 });
  else entry.count += 1;
}

export function clearAttempts(ip) {
  attempts.delete(ip);
}
