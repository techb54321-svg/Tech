// GET /api/orders/:id – the order's current state (used for polling).
import { getOrder, markFailed } from "@/lib/db";
import { error, json } from "@/lib/http";
import { publicOrder } from "@/lib/public";

/** If generation has been "in progress" this long, the server probably restarted. */
const STUCK_AFTER_MS = 15 * 60 * 1000;

export async function GET(_req: Request, ctx: RouteContext<"/api/orders/[id]">) {
  const { id } = await ctx.params;
  let order = getOrder(id);
  if (!order) return error("We couldn't find that song.", 404);

  if (order.status === "generating" && Date.now() - Date.parse(order.updatedAt) > STUCK_AFTER_MS) {
    markFailed(order.id, "Generation timed out");
    order = getOrder(id)!;
  }
  return json(publicOrder(order));
}
