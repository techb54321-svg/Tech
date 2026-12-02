// What happens after a payment is confirmed: mark the order paid, then make
// the song. This is ONLY ever called from the payment webhook (or the fake
// checkout, in test mode) – never directly from the customer's browser.
import "server-only";
import { claimForGeneration, getOrder, markFailed, markPaid, markReady } from "./db";
import { makeSong } from "./music";
import { saveSongFile } from "./storage";

/** How many times one paid order may try to generate (first try + retries). */
export const MAX_GENERATION_ATTEMPTS = 3;

export function confirmPayment(orderId: string): boolean {
  return markPaid(orderId);
}

/** Makes the song for a paid order. Safe to call twice: only one run wins. */
export async function generateSong(orderId: string): Promise<void> {
  if (!claimForGeneration(orderId, MAX_GENERATION_ATTEMPTS)) return;
  const order = getOrder(orderId)!;
  try {
    const song = await makeSong(order.lyrics, order.request.style);
    const file = await saveSongFile(order.id, song.audio, song.ext);
    markReady(order.id, file, song.mime, song.prompt);
    console.log(`Song ready for order ${order.id}`);
  } catch (err) {
    console.error(`Song generation failed for order ${order.id}`, err);
    markFailed(order.id, err instanceof Error ? err.message : String(err));
  }
}
