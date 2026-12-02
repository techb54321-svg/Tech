// POST /api/orders/:id/checkout – start payment. Returns the checkout address.
import { getOrder } from "@/lib/db";
import { error, json, serverError } from "@/lib/http";
import { createCheckout } from "@/lib/payments";

export async function POST(req: Request, ctx: RouteContext<"/api/orders/[id]/checkout">) {
  const { id } = await ctx.params;
  const order = getOrder(id);
  if (!order) return error("We couldn't find that song.", 404);
  if (order.status !== "draft") return error("This song has already been paid for.");
  try {
    const url = await createCheckout(order, new URL(req.url).origin);
    return json({ url });
  } catch (err) {
    return serverError(err);
  }
}
