"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, isRefusal, type Refusal } from "@/components/api";
import { BusyOverlay, lyricMessages } from "@/components/BusyOverlay";
import { SongForm } from "@/components/SongForm";
import { Card, Notice } from "@/components/ui";
import { PRICE_LABEL } from "@/lib/options";
import type { SongRequest } from "@/lib/types";

const HOW = [
  { emoji: "✍️", title: "Tell us about them", text: "Four quick questions. Takes a minute." },
  { emoji: "👀", title: "Read the lyrics free", text: "Not quite right? Tweak and rewrite up to 3 times." },
  { emoji: "🎧", title: "Get the real song", text: `A ~60s song to play, download and share. ${PRICE_LABEL}.` },
];

export default function Home() {
  const router = useRouter();
  const [busyFor, setBusyFor] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [problem, setProblem] = useState<{ tone: "warn" | "error"; text: string } | null>(null);

  async function create(req: SongRequest) {
    setBusyFor(req.name);
    setProblem(null);
    try {
      const res = await api<{ orderId: string } | Refusal>("/api/orders", req);
      if (isRefusal(res)) {
        setProblem({ tone: "warn", text: res.message });
        setBusyFor(null);
        return;
      }
      router.push(`/order/${res.orderId}`);
    } catch (e) {
      setProblem({ tone: "error", text: (e as Error).message });
      setBusyFor(null);
    }
  }

  return (
    <div className="space-y-8">
      {busyFor !== null && <BusyOverlay title="Writing your lyrics" messages={lyricMessages(busyFor)} />}

      {started ? (
        <p className="font-display text-center text-lg font-semibold text-ink-soft">
          Let&apos;s make a song <span className="text-rainbow">just for them</span> 🎶
        </p>
      ) : (
      <section className="pt-2 text-center">
        <p className="mx-auto mb-3 w-fit rounded-full bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-berry shadow-sm">
          🎁 The gift they&apos;ll play on repeat
        </p>
        <h1 className="font-display text-[2.6rem] font-bold leading-[1.05] sm:text-6xl">
          A song made <span className="text-rainbow">just for them</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-ink-soft">
          Their name in the chorus, your inside jokes in the verses. See the lyrics free before you pay.
        </p>
      </section>
      )}

      <Card>
        <SongForm submitLabel="✨ Write my free lyrics" busy={busyFor !== null} onSubmit={create} onStepChange={(n) => setStarted(n > 0)} />
        {problem && (
          <div className="mt-4">
            <Notice tone={problem.tone}>{problem.text}</Notice>
          </div>
        )}
      </Card>

      {!started && (
      <section aria-labelledby="how" className="space-y-3">
        <h2 id="how" className="font-display text-center text-xl font-semibold">How it works</h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {HOW.map((h, i) => (
            <li key={h.title} className="flex items-start gap-3 rounded-2xl bg-white/80 p-4 shadow-sm sm:flex-col">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream text-2xl" aria-hidden>{h.emoji}</span>
              <span>
                <span className="block text-xs font-bold uppercase tracking-wider text-ink-soft">Step {i + 1}</span>
                <span className="font-display block text-lg font-semibold leading-tight">{h.title}</span>
                <span className="block text-sm text-ink-soft">{h.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
      )}
    </div>
  );
}
