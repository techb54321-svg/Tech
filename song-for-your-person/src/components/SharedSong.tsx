"use client";
// The public page a customer shares with their person: a gift to "unwrap".
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PublicSong } from "@/lib/public";
import { api } from "./api";
import type { AudioPlayerHandle } from "./AudioPlayer";
import { Confetti } from "./Confetti";
import { SongPlayer } from "./SongPlayer";
import { Notice } from "./ui";

export function SharedSong({ shareId }: { shareId: string }) {
  const [song, setSong] = useState<PublicSong | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);
  const player = useRef<AudioPlayerHandle>(null);

  useEffect(() => {
    api<PublicSong>(`/api/songs/${shareId}`).then(setSong, (e) => setErr(e.message));
  }, [shareId]);

  if (err) return <Notice tone="error">{err}</Notice>;
  if (!song) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-24 w-24 animate-spin rounded-full border-8 border-berry/20 border-t-berry" aria-label="Loading" />
      </div>
    );
  }

  function open() {
    setOpened(true);
    // Start the music straight away (still inside the tap, so browsers allow it).
    player.current?.play();
  }

  return (
    <div className="space-y-6">
      <Confetti fire={opened ? 1 : 0} />

      {!opened && (
        <div className="animate-pop space-y-6 pt-6 text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-ink-soft">
            {song.fromName ? `${song.fromName} sent you something` : "Someone sent you something"}
          </p>
          <h1 className="font-display text-4xl font-bold leading-tight">
            {song.name}, this is <span className="text-rainbow">for you</span>
          </h1>
          <button
            type="button"
            onClick={open}
            className="pulse-ring mx-auto flex h-44 w-44 flex-col items-center justify-center gap-1 rounded-[2.5rem] bg-gradient-to-br from-berry to-tangerine text-white shadow-[0_8px_0_var(--color-berry-dark)] transition active:translate-y-1 active:shadow-[0_4px_0_var(--color-berry-dark)]"
          >
            <span className="animate-wiggle text-7xl" aria-hidden>🎁</span>
            <span className="font-display text-lg font-semibold">Tap to open</span>
          </button>
          <p className="text-ink-soft">Turn your sound up 🔊</p>
        </div>
      )}

      {/* The player is always on the page (hidden until opened) so the tap can start it. */}
      <div className={opened ? "animate-pop space-y-6" : "hidden"}>
        <p className="font-display text-center text-2xl font-bold">
          {song.name}, someone made you a song! <span aria-hidden>💌</span>
        </p>
        <SongPlayer
          playerRef={player}
          shareId={song.shareId}
          name={song.name}
          fromName={song.fromName}
          style={song.style}
          lyrics={song.lyrics}
          showShare={false}
        />
        <div className="rounded-3xl bg-gradient-to-br from-grape to-sky p-6 text-center text-white">
          <p className="font-display text-xl font-semibold">Want to make someone&apos;s day?</p>
          <p className="mb-4 text-white/85">Make a song for someone you love – the lyrics are free to try.</p>
          <Link
            href="/"
            className="font-display inline-flex min-h-12 items-center rounded-2xl bg-white px-6 text-lg font-semibold text-ink shadow-[0_4px_0_rgba(0,0,0,0.15)]"
          >
            🎁 Make a song
          </Link>
        </div>
      </div>
    </div>
  );
}
