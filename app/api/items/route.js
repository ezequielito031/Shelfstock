// GET /api/items -> all active items, each with its current flag.
// The list is a few hundred rows at most, so the browser filters it instantly.

import { listItems } from "@/lib/db";
import { sessionFromRequest } from "@/lib/auth";
import { json, unauthorized, handle } from "@/lib/http";

export const GET = handle(async (request) => {
  if (!sessionFromRequest(request)) return unauthorized();
  return json({ items: await listItems() });
});
