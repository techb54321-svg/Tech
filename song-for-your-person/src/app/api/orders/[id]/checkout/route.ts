// POST /api/orders/:id/checkout – start payment. Returns the checkout address.
import { getOrder } from "@/lib/db";
import { error, json, serverError } from "@/lib/http";
import { createCheckout } from "@/lib/payments";

/** The site's address as the visitor sees it (works behind hosting proxies too). */
function siteOrigin(req: Request) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0] ?? "https";
  return host ? `${proto}://${host}` : new URL(req.url).origin;
}

export async function POST(req: Request, ctx: RouteContext<"/api/orders/[id]/checkout">) {
  const { id } = await ctx.params;
  const order = getOrder(id);
  if (!order) return error("We couldn't find that song.", 404);
  if (order.status !== "draft") return error("This song has already been paid for.");
  try {
    const url = await createCheckout(order, siteOrigin(req));
    return json({ url });
  } catch (err) {
    return serverError(err);
  }
}
