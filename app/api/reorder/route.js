// GET /api/reorder?by=department|source -> the reorder list for the manager,
// grouped and in aisle order.

import { listActiveFlags } from "@/lib/db";
import { groupFlags } from "@/lib/reorder";
import { sessionFromRequest } from "@/lib/auth";
import { json, unauthorized, handle } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = handle(async (request) => {
  if (!sessionFromRequest(request)) return unauthorized();
  const by = request.nextUrl.searchParams.get("by") === "source" ? "source" : "department";
  const groups = groupFlags(await listActiveFlags(), { by });
  return json({
    by,
    groups,
  });
});
