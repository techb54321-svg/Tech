"use client";
// Full-screen "we're working on it" overlay with rotating, personalised messages.
import { useEffect, useState } from "react";
import { Equalizer } from "./ui";

export function BusyOverlay({ title, messages }: { title: string; messages: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % messages.length), 2400);
    return () => clearInterval(t);
  }, [messages.length]);
  return (
    <div role="status" aria-live="polite" className="fixed inset-0 z-40 flex items-center justify-center bg-cream/90 px-6 backdrop-blur-sm">
      <div className="animate-pop w-full max-w-sm space-y-5 text-center">
        <div className="relative mx-auto w-fit">
          <span className="animate-wiggle block text-6xl" aria-hidden>✍️</span>
          {["♪", "♫", "♬"].map((n, k) => (
            <span key={k} className="float-note absolute left-1/2 top-0 text-2xl text-berry" style={{ animationDelay: `${k * 0.8}s`, ["--dx" as string]: `${(k - 1) * 40}px` }} aria-hidden>
              {n}
            </span>
          ))}
        </div>
        <h2 className="font-display text-2xl font-bold">{title}</h2>
        <p key={i} className="animate-swap min-h-12 text-lg text-ink-soft">{messages[i]}</p>
        <Equalizer />
      </div>
    </div>
  );
}

export function lyricMessages(name: string) {
  const who = name.trim().split(/\s+/)[0] || "your person";
  return [
    `Finding words that rhyme with “${who}”…`,
    "Picking the catchiest hook…",
    "Sprinkling in your inside jokes…",
    "Adding a big “na-na-na” bit…",
    "Polishing the chorus…",
  ];
}
