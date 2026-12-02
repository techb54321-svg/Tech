"use client";
// Audio player + download + share link. Used on the "ready" page and the share page.
import { useState, useSyncExternalStore } from "react";
import type { Lyrics } from "@/lib/types";
import { LyricsView } from "./LyricsView";
import { Button, Card } from "./ui";

export function SongPlayer({
  shareId,
  name,
  fromName,
  lyrics,
  showShare,
}: {
  shareId: string;
  name: string;
  fromName?: string;
  lyrics: Lyrics;
  showShare: boolean;
}) {
  const [copied, setCopied] = useState(false);
  // The site address is only known in the browser (empty while rendering on the server).
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const shareUrl = `${origin}/s/${shareId}`;

  async function share() {
    const text = `I made you a song, ${name}! 🎶`;
    if (navigator.share) {
      try {
        await navigator.share({ title: lyrics.title, text, url: shareUrl });
        return;
      } catch {
        /* cancelled – fall through to copy */
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="space-y-5">
      <Card className="space-y-4 bg-gradient-to-br from-white to-cream text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-ink-soft">
          A song for {name}
          {fromName ? ` · from ${fromName}` : ""}
        </p>
        <h1 className="font-display text-3xl font-bold leading-tight">{lyrics.title}</h1>
        {/* preload="metadata" keeps it light on mobile data */}
        <audio controls preload="metadata" src={`/api/audio/${shareId}`} className="w-full">
          Your browser can&apos;t play audio here. Use the download button instead.
        </audio>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href={`/api/audio/${shareId}?download=1`} className="flex-1" download>
            <Button variant="secondary" className="w-full" type="button" tabIndex={-1}>
              ⬇️ Download
            </Button>
          </a>
          {showShare && (
            <Button className="flex-1" onClick={share}>
              {copied ? "✅ Link copied!" : "💌 Share the song"}
            </Button>
          )}
        </div>
        {showShare && (
          <div className="rounded-2xl bg-cream px-3 py-2 text-left">
            <p className="text-xs font-semibold text-ink-soft">Your shareable link</p>
            <input
              readOnly
              value={shareUrl}
              onFocus={(e) => e.target.select()}
              className="w-full bg-transparent text-sm outline-none"
              aria-label="Shareable link"
            />
          </div>
        )}
      </Card>
      <Card>
        <h2 className="font-display mb-4 text-xl font-semibold">Lyrics</h2>
        <LyricsView lyrics={lyrics} />
      </Card>
    </div>
  );
}
