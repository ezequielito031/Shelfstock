// GET  /api/items -> all active items (manager). ?all=1 also returns
//                    turned-off items. The list is a few hundred
//                    rows at most, so the browser filters it instantly.
// POST /api/items -> add a product and its variations (manager).
//                    Body: { name, variants: "Vanilla, Strawberry", department, aisle, unit, source_id }

import { listItems, createItems } from "@/lib/db";
import { sessionFromRequest } from "@/lib/auth";
import { validateItem, splitVariants } from "@/lib/validate";
import { json, error, unauthorized, readBody, handle } from "@/lib/http";

export const GET = handle(async (request) => {
  if (!sessionFromRequest(request)) return unauthorized();
  const includeInactive = request.nextUrl.searchParams.get("all") === "1";
  return json({ items: await listItems({ includeInactive }) });
});

export const POST = handle(async (request) => {
  if (!sessionFromRequest(request)) return unauthorized();
  const body = await readBody(request);
  const result = validateItem({ ...body, variant: undefined });
  if (!result.ok) return error(result.error);
  const variants = splitVariants(body.variants);
  const rows = (variants.length ? variants : [null]).map((variant) => ({ ...result.value, variant }));
  const items = await createItems(rows);
  return json({ items }, 201);
});
