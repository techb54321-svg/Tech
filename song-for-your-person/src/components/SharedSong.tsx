"use client";
// The public page a customer shares with their person.
import Link from "next/link";
import { useEffect, useState } from "react";
import type { PublicSong } from "@/lib/public";
import { api } from "./api";
import { SongPlayer } from "./SongPlayer";
import { Button, Equalizer, Notice } from "./ui";

export function SharedSong({ shareId }: { shareId: string }) {
  const [song, setSong] = useState<PublicSong | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    api<PublicSong>(`/api/songs/${shareId}`).then(setSong, (e) => setErr(e.message));
  }, [shareId]);

  if (err) return <Notice tone="error">{err}</Notice>;
  if (!song) return <div className="py-20"><Equalizer /></div>;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="animate-bob text-5xl" aria-hidden>💌</div>
        <h2 className="font-display mt-1 text-2xl font-bold">
          {song.name}, someone made you a song!
        </h2>
      </div>
      <SongPlayer shareId={song.shareId} name={song.name} fromName={song.fromName} lyrics={song.lyrics} showShare={false} />
      <div className="text-center">
        <Link href="/">
          <Button variant="secondary">🎁 Make a song for someone</Button>
        </Link>
      </div>
    </div>
  );
}
