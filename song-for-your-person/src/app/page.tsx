"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, isRefusal, type Refusal } from "@/components/api";
import { SongForm } from "@/components/SongForm";
import { Card, Notice } from "@/components/ui";
import { PRICE_LABEL } from "@/lib/options";
import type { SongRequest } from "@/lib/types";

export default function Home() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<{ tone: "warn" | "error"; text: string } | null>(null);

  async function create(req: SongRequest) {
    setBusy(true);
    setProblem(null);
    try {
      const res = await api<{ orderId: string } | Refusal>("/api/orders", req);
      if (isRefusal(res)) {
        setProblem({ tone: "warn", text: res.message });
        setBusy(false);
        return;
      }
      router.push(`/order/${res.orderId}`);
    } catch (e) {
      setProblem({ tone: "error", text: (e as Error).message });
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="pt-4 text-center">
        <div className="animate-bob mb-2 text-5xl" aria-hidden>🎁</div>
        <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
          A song made <span className="text-rainbow">just for them</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-ink-soft">
          Tell us about your person. We&apos;ll write a catchy, singalong song – see the lyrics free, then
          turn it into a real song for {PRICE_LABEL}.
        </p>
        <ol className="mx-auto mt-5 flex max-w-md justify-between gap-2 text-sm font-semibold">
          {["✍️ Tell us", "👀 Free lyrics", "🎧 Get the song"].map((s, i) => (
            <li key={s} className="flex-1 rounded-2xl bg-white/80 px-2 py-2 shadow-sm">
              <span className="block text-xs text-ink-soft">Step {i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </section>

      <Card>
        <SongForm submitLabel="✨ Write my free lyrics" busyLabel="Writing your lyrics…" busy={busy} onSubmit={create} />
        {problem && (
          <div className="mt-4">
            <Notice tone={problem.tone}>{problem.text}</Notice>
          </div>
        )}
      </Card>
    </div>
  );
}
