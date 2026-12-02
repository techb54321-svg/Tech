// POST /api/orders/:id/regenerate – tweak details and rewrite the lyrics (max 3 times).
import { getOrder, updateDraftLyrics } from "@/lib/db";
import { error, json, serverError, zodMessage } from "@/lib/http";
import { writeLyrics } from "@/lib/lyrics";
import { MAX_REGENERATIONS } from "@/lib/options";
import { publicOrder } from "@/lib/public";
import { clientIp, rateLimited } from "@/lib/ratelimit";
import { SongRequestSchema } from "@/lib/types";

export const maxDuration = 120;

export async function POST(req: Request, ctx: RouteContext<"/api/orders/[id]/regenerate">) {
  const { id } = await ctx.params;
  const order = getOrder(id);
  if (!order) return error("We couldn't find that song.", 404);
  if (order.status !== "draft") return error("This song has already been paid for, so the lyrics are locked.");
  if (order.regenerations >= MAX_REGENERATIONS) return error("You've used all your rewrites for this song.");
  if (rateLimited(`lyrics:${clientIp(req)}`, 20, 60 * 60 * 1000)) {
    return error("You've written lots of songs in the last hour! Please wait a bit and try again.", 429);
  }

  const parsed = SongRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return error(zodMessage(parsed.error));

  try {
    const result = await writeLyrics(parsed.data);
    // A refusal doesn't use up one of the customer's rewrites.
    if (!result.ok) return json({ refused: true, message: result.message });
    if (!updateDraftLyrics(id, parsed.data, result.lyrics, MAX_REGENERATIONS)) {
      return error("You've used all your rewrites for this song.");
    }
    return json(publicOrder(getOrder(id)!));
  } catch (err) {
    return serverError(err);
  }
}
