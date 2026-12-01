// GET  /api/sources -> how items are ordered: ordering gun or a vendor (manager)
// POST /api/sources -> add one (manager)

import { listSources, createSource } from "@/lib/db";
import { sessionFromRequest } from "@/lib/auth";
import { validateSource } from "@/lib/validate";
import { json, error, unauthorized, readBody, handle } from "@/lib/http";

export const GET = handle(async (request) => {
  if (!sessionFromRequest(request)) return unauthorized();
  return json({ sources: await listSources() });
});

export const POST = handle(async (request) => {
  if (!sessionFromRequest(request)) return unauthorized();
  const result = validateSource(await readBody(request));
  if (!result.ok) return error(result.error);
  return json({ source: await createSource(result.value) }, 201);
});
