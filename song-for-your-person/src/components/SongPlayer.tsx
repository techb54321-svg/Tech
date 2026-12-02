"use client";
// The finished song: spinning record, player, download and sharing.
import { useState, useSyncExternalStore } from "react";
import type { MusicStyle } from "@/lib/options";
import type { Lyrics } from "@/lib/types";
import { AudioPlayer, type AudioPlayerHandle } from "./AudioPlayer";
import { CoverArt } from "./CoverArt";
import { LyricsView } from "./LyricsView";
import { Card } from "./ui";

export function SongPlayer({
  shareId,
  name,
  fromName,
  style,
  lyrics,
  showShare,
  playerRef,
}: {
  shareId: string;
  name: string;
  fromName?: string;
  style: MusicStyle;
  lyrics: Lyrics;
  showShare: boolean;
  playerRef?: React.Ref<AudioPlayerHandle>;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="space-y-5">
      <Card className="space-y-5 overflow-hidden text-center">
        <CoverArt name={name} style={style} spinning={playing} size={210} />
        <div>
          <h1 className="font-display text-[1.75rem] font-bold leading-tight">{lyrics.title}</h1>
          <p className="mt-1 text-sm font-semibold text-ink-soft">
            A {style.toLowerCase()} song for {name}
            {fromName ? ` · from ${fromName}` : ""}
          </p>
        </div>
        <AudioPlayer ref={playerRef} src={`/api/audio/${shareId}`} onPlayingChange={setPlaying} />
        <a
          href={`/api/audio/${shareId}?download=1`}
          download
          className="font-display flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-ink/10 bg-white text-lg font-semibold shadow-[0_4px_0_rgba(43,29,58,0.12)] transition hover:bg-cream active:translate-y-[2px] active:shadow-[0_2px_0_rgba(43,29,58,0.12)]"
        >
          ⬇️ Download song
        </a>
      </Card>

      {showShare && <SharePanel shareId={shareId} name={name} title={lyrics.title} />}

      <Card>
        <h2 className="font-display mb-4 text-xl font-semibold">Sing along 🎤</h2>
        <LyricsView lyrics={lyrics} />
      </Card>
    </div>
  );
}

function SharePanel({ shareId, name, title }: { shareId: string; name: string; title: string }) {
  const [copied, setCopied] = useState(false);
  // The site address is only known in the browser (empty while rendering on the server).
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
  const canNativeShare = useSyncExternalStore(() => () => {}, () => typeof navigator.share === "function", () => false);
  const url = `${origin}/s/${shareId}`;
  const message = `${name}, I made you a song! 🎶 Have a listen:`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* older browsers: the link is selectable below */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const btn =
    "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl bg-cream px-2 text-xs font-bold transition hover:brightness-95 active:scale-95";

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-semibold">Send it to {name} 💌</h2>
        <p className="text-sm text-ink-soft">They&apos;ll get a page with the song, the lyrics and a play button.</p>
      </div>
      {canNativeShare && (
        <button
          type="button"
          onClick={() => navigator.share({ title, text: message, url }).catch(() => {})}
          className="font-display flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-berry text-lg font-semibold text-white shadow-[0_5px_0_var(--color-berry-dark)] active:translate-y-[3px] active:shadow-[0_2px_0_var(--color-berry-dark)]"
        >
          📤 Share…
        </button>
      )}
      <div className="grid grid-cols-4 gap-2">
        <button type="button" onClick={copy} className={btn}>
          <span className="text-xl" aria-hidden>{copied ? "✅" : "🔗"}</span>
          {copied ? "Copied!" : "Copy link"}
        </button>
        <a className={btn} href={`https://wa.me/?text=${encodeURIComponent(`${message} ${url}`)}`} target="_blank" rel="noopener noreferrer">
          <span className="text-xl" aria-hidden>💬</span>WhatsApp
        </a>
        <a className={btn} href={`sms:?&body=${encodeURIComponent(`${message} ${url}`)}`}>
          <span className="text-xl" aria-hidden>📱</span>Text
        </a>
        <a className={btn} href={`mailto:?subject=${encodeURIComponent(`A song for you: ${title}`)}&body=${encodeURIComponent(`${message}\n\n${url}`)}`}>
          <span className="text-xl" aria-hidden>✉️</span>Email
        </a>
      </div>
      <input
        readOnly
        value={url}
        onFocus={(e) => e.target.select()}
        className="w-full rounded-xl bg-cream px-3 py-2 text-sm text-ink-soft outline-none"
        aria-label="Shareable link"
      />
    </Card>
  );
}
