// POST /api/stripe/webhook – Stripe calls this when a payment succeeds.
// This is the ONLY place (besides the fake test checkout) that starts making a song.
import { after } from "next/server";
import type Stripe from "stripe";
import { config } from "@/lib/config";
import { getOrder } from "@/lib/db";
import { confirmPayment, generateSong } from "@/lib/fulfil";
import { error, json } from "@/lib/http";
import { getStripe } from "@/lib/payments";

export const maxDuration = 300;

export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe || !config.stripeWebhookSecret) return error("Stripe is not configured", 500);

  // Check the message really came from Stripe (signed with the webhook secret).
  let event: Stripe.Event;
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature") ?? "";
    event = stripe.webhooks.constructEvent(body, signature, config.stripeWebhookSecret);
  } catch (err) {
    console.warn("Rejected a webhook with a bad signature", err);
    return error("Bad signature", 400);
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object;
    const orderId = session.metadata?.orderId ?? session.client_reference_id;
    const order = orderId ? getOrder(orderId) : null;

    if (!order) {
      console.warn(`Webhook for unknown order ${orderId}`);
    } else if (session.payment_status !== "paid") {
      console.log(`Order ${order.id}: checkout finished but payment still pending`);
    } else if (order.stripeSessionId && order.stripeSessionId !== session.id) {
      console.warn(`Order ${order.id}: session id mismatch, ignoring`);
    } else if (confirmPayment(order.id)) {
      // Reply to Stripe straight away, then make the song in the background.
      after(() => generateSong(order.id));
    }
  }
  return json({ received: true });
}
