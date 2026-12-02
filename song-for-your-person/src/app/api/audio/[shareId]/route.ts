// GET /api/audio/:shareId – the song file. Add ?download=1 to download it.
import { getOrderByShareId } from "@/lib/db";
import { error } from "@/lib/http";
import { readSongFile } from "@/lib/storage";

export async function GET(req: Request, ctx: RouteContext<"/api/audio/[shareId]">) {
  const { shareId } = await ctx.params;
  const order = getOrderByShareId(shareId);
  if (!order || order.status !== "ready" || !order.audioFile) return error("Song not found", 404);

  const data = await readSongFile(order.audioFile);
  const ext = order.audioFile.split(".").pop();
  const safeName = order.request.name.replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "your-person";
  const headers: Record<string, string> = {
    "Content-Type": order.audioMime ?? "audio/mpeg",
    "Content-Length": String(data.length),
    "Cache-Control": "private, max-age=3600",
    "Accept-Ranges": "none",
  };
  if (new URL(req.url).searchParams.has("download")) {
    headers["Content-Disposition"] = `attachment; filename="A song for ${safeName}.${ext}"`;
  }
  return new Response(new Uint8Array(data), { headers });
}
