// Payments. Uses Stripe Checkout when STRIPE_SECRET_KEY is set, otherwise a
// fake checkout page inside this app (for testing the flow without paying).
import "server-only";
import Stripe from "stripe";
import { assertFakeAllowed, config } from "./config";
import { CURRENCY, PRICE_CENTS } from "./options";
import { setStripeSession } from "./db";
import type { Order } from "./types";

let stripe: Stripe | null = null;
export function getStripe() {
  if (!config.stripeSecretKey) return null;
  stripe ??= new Stripe(config.stripeSecretKey);
  return stripe;
}

/** Creates a checkout and returns the address to send the customer to. */
export async function createCheckout(order: Order, origin: string): Promise<string> {
  const s = getStripe();
  if (!s) {
    assertFakeAllowed("Payments (STRIPE_SECRET_KEY)");
    return `/fake-checkout/${order.id}`; // a page on this same site
  }
  // Stripe needs full addresses to send the customer back to.
  const base = config.siteUrl ?? origin;

  const session = await s.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: CURRENCY,
          unit_amount: PRICE_CENTS,
          product_data: {
            name: `Personalised song for ${order.request.name}`,
            description: `"${order.lyrics.title}" – a ${order.request.style} song, about 60 seconds`,
          },
        },
      },
    ],
    // The webhook reads this to know which order was paid.
    client_reference_id: order.id,
    metadata: { orderId: order.id },
    success_url: `${base}/order/${order.id}?paid=1`,
    cancel_url: `${base}/order/${order.id}`,
  });
  setStripeSession(order.id, session.id);
  if (!session.url) throw new Error("Stripe did not return a checkout link.");
  return session.url;
}
