// POST /api/flags -> mark an item "low" or "out" (manager)
// Body: { item_id, level: "low"|"out", qty_needed?, note? }

import { flagItem } from "@/lib/db";
import { sessionFromRequest } from "@/lib/auth";
import { validateFlag } from "@/lib/validate";
import { json, error, unauthorized, readBody, handle } from "@/lib/http";

export const POST = handle(async (request) => {
  if (!sessionFromRequest(request)) return unauthorized();
  const result = validateFlag(await readBody(request));
  if (!result.ok) return error(result.error);

  const outcome = await flagItem(result.value);
  if (outcome.error) return error(outcome.error, 404);
  const message = outcome.alreadyOrdered
    ? "Already ordered. It's on its way."
    : outcome.updated
      ? "Updated."
      : "Added to the reorder list.";
  return json({ flag: outcome.flag, message }, outcome.updated || outcome.alreadyOrdered ? 200 : 201);
});
