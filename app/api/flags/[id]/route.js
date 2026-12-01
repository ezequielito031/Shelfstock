// PATCH /api/flags/:id -> manager changes a flag's status.
//   { status: "ordered" }                 after scanning it with the gun / telling the vendor
//   { status: "received" }                it came in the delivery
//   { status: "open", note: "Missing…" }  it was missing from the delivery: back on the list
//   { status: "cancelled" }               remove it from the list

import { updateFlagStatus } from "@/lib/db";
import { sessionFromRequest } from "@/lib/auth";
import { validateStatus } from "@/lib/validate";
import { json, error, unauthorized, readBody, handle } from "@/lib/http";

export const PATCH = handle(async (request, { params }) => {
  if (!sessionFromRequest(request)) return unauthorized();
  const { id } = await params;
  const result = validateStatus(await readBody(request));
  if (!result.ok) return error(result.error);
  const flag = await updateFlagStatus(id, result.value);
  if (!flag) return error("Not found.", 404);
  return json({ flag });
});
