// GET /api/songs/:shareId – public info for the shareable song page.
import { getOrderByShareId } from "@/lib/db";
import { error, json } from "@/lib/http";
import { publicSong } from "@/lib/public";

export async function GET(_req: Request, ctx: RouteContext<"/api/songs/[shareId]">) {
  const { shareId } = await ctx.params;
  const order = getOrderByShareId(shareId);
  if (!order || order.status !== "ready") return error("We couldn't find that song.", 404);
  return json(publicSong(order));
}
