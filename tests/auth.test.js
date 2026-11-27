import { describe, it, expect, beforeAll } from "vitest";
import { isManagerPasscode, createSessionToken, readSessionToken } from "../lib/auth.js";

beforeAll(() => {
  process.env.SESSION_SECRET = "test-secret-at-least-16-chars";
  process.env.OWNER_PASSCODE = "9999";
});

describe("auth", () => {
  it("accepts only the manager passcode", () => {
    expect(isManagerPasscode("9999")).toBe(true);
    expect(isManagerPasscode("1234")).toBe(false);
    expect(isManagerPasscode("")).toBe(false);
    expect(isManagerPasscode(undefined)).toBe(false);
  });

  it("accepts a genuine token and rejects a forged one", () => {
    const token = createSessionToken();
    expect(readSessionToken(token)).toEqual({ role: "manager" });
    const forged = Buffer.from(JSON.stringify({ role: "manager", exp: Date.now() + 1e9 })).toString("base64url");
    expect(readSessionToken(`${forged}.not-the-real-signature`)).toBe(null);
  });

  it("rejects expired tokens", () => {
    const token = createSessionToken(Date.now() - 31 * 24 * 60 * 60 * 1000);
    expect(readSessionToken(token)).toBe(null);
  });
});
