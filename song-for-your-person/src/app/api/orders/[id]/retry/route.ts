// POST /api/orders/:id/retry – if making a PAID song failed, try again.
// (generateSong refuses anything that isn't a paid-but-failed order.)
import { after } from "next/server";
import { getOrder } from "@/lib/db";
import { generateSong, MAX_GENERATION_ATTEMPTS } from "@/lib/fulfil";
import { error, json } from "@/lib/http";

export const maxDuration = 300;

export async function POST(_req: Request, ctx: RouteContext<"/api/orders/[id]/retry">) {
  const { id } = await ctx.params;
  const order = getOrder(id);
  if (!order) return error("We couldn't find that song.", 404);
  if (order.status !== "failed" || order.generationAttempts >= MAX_GENERATION_ATTEMPTS) {
    return error("This song can't be retried. Please contact us and we'll sort it out.");
  }
  after(() => generateSong(id));
  return json({ ok: true });
}
