// POST /api/fake-payment/:id – TEST MODE ONLY. Pretends to be Stripe's webhook
// so you can click through the whole flow without real payments. Switched off
// automatically as soon as STRIPE_SECRET_KEY is set.
import { after } from "next/server";
import { assertFakeAllowed } from "@/lib/config";
import { getOrder } from "@/lib/db";
import { confirmPayment, generateSong } from "@/lib/fulfil";
import { error, json } from "@/lib/http";
import { getStripe } from "@/lib/payments";

export const maxDuration = 300;

export async function POST(_req: Request, ctx: RouteContext<"/api/fake-payment/[id]">) {
  if (getStripe()) return error("Fake payments are off because Stripe is set up.", 404);
  try {
    assertFakeAllowed("Payments (STRIPE_SECRET_KEY)");
  } catch {
    return error("Fake payments are not allowed on the live site.", 404);
  }
  const { id } = await ctx.params;
  if (!getOrder(id)) return error("We couldn't find that song.", 404);
  if (confirmPayment(id)) after(() => generateSong(id));
  return json({ ok: true });
}
