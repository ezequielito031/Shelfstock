// PATCH /api/items/:id -> edit an item (name, variant, department, aisle, unit, how it's ordered, active). Manager only.

import { updateItem } from "@/lib/db";
import { sessionFromRequest } from "@/lib/auth";
import { validateItem } from "@/lib/validate";
import { json, error, unauthorized, readBody, handle } from "@/lib/http";

export const PATCH = handle(async (request, { params }) => {
  if (!sessionFromRequest(request)) return unauthorized();
  const { id } = await params;
  const result = validateItem(await readBody(request), { partial: true });
  if (!result.ok) return error(result.error);
  const item = await updateItem(id, result.value);
  if (!item) return error("Item not found.", 404);
  return json({ item });
});
