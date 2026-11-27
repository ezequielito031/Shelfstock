// Small helpers shared by the API routes, so each route stays short.

import { NextResponse } from "next/server";

export function json(data, status = 200) {
  return NextResponse.json(data, { status });
}

export function error(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export const unauthorized = () => error("Please log in again.", 401);

// Read the JSON body; returns {} instead of crashing on bad JSON.
export async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

// Wrap a route so unexpected errors become a clean 500 (and get logged).
export function handle(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (err) {
      console.error(err);
      return error("Something went wrong. Try again.", 500);
    }
  };
}
