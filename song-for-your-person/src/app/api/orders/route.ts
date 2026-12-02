// POST /api/orders – check the answers, write the first lyrics, save a draft order.
import { createOrder } from "@/lib/db";
import { error, json, serverError, zodMessage } from "@/lib/http";
import { writeLyrics } from "@/lib/lyrics";
import { clientIp, rateLimited } from "@/lib/ratelimit";
import { SongRequestSchema } from "@/lib/types";

export const maxDuration = 120;

export async function POST(req: Request) {
  if (rateLimited(`lyrics:${clientIp(req)}`, 20, 60 * 60 * 1000)) {
    return error("You've written lots of songs in the last hour! Please wait a bit and try again.", 429);
  }
  const parsed = SongRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return error(zodMessage(parsed.error));

  try {
    const result = await writeLyrics(parsed.data);
    if (!result.ok) return json({ refused: true, message: result.message });
    const order = createOrder(parsed.data, result.lyrics);
    return json({ orderId: order.id });
  } catch (err) {
    return serverError(err);
  }
}
