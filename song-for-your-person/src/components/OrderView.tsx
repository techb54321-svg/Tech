"use client";
// The order page. Shows whichever step the order is at:
// lyric preview → (pay) → making the song → song ready.
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicOrder } from "@/lib/public";
import { MAX_REGENERATIONS, PRICE_LABEL } from "@/lib/options";
import type { SongRequest } from "@/lib/types";
import { api, isRefusal, type Refusal } from "./api";
import { BusyOverlay, lyricMessages } from "./BusyOverlay";
import { Confetti } from "./Confetti";
import { CoverArt } from "./CoverArt";
import { LyricsView } from "./LyricsView";
import { SongForm } from "./SongForm";
import { SongPlayer } from "./SongPlayer";
import { Button, Card, Notice, Spinner } from "./ui";

export function OrderView({ id }: { id: string }) {
  const justPaid = useSearchParams().get("paid") === "1";
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(
    () => api<PublicOrder>(`/api/orders/${id}`).then(setOrder, (e: Error) => setLoadError(e.message)),
    [id],
  );

  useEffect(() => {
    api<PublicOrder>(`/api/orders/${id}`).then(setOrder, (e: Error) => setLoadError(e.message));
  }, [id]);

  // Keep checking while we wait for the payment confirmation or the song.
  const waiting = order && (order.status === "paid" || order.status === "generating" || (order.status === "draft" && justPaid));
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [waiting, load]);

  if (loadError) return <Notice tone="error">{loadError}</Notice>;
  if (!order) return <LoadingRecord />;

  if (order.status === "ready" && order.shareId) return <Ready order={order} celebrate={justPaid} />;
  if (order.status === "draft" && justPaid) return <Making order={order} paid={false} />;
  if (order.status === "paid" || order.status === "generating") return <Making order={order} paid />;
  if (order.status === "failed") return <Failed order={order} onRetried={load} />;
  return <Draft order={order} onChange={setOrder} />;
}

function LoadingRecord() {
  return (
    <div className="flex justify-center py-20">
      <div className="h-24 w-24 animate-spin rounded-full border-8 border-berry/20 border-t-berry" aria-label="Loading" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ready
// ---------------------------------------------------------------------------

function Ready({ order, celebrate }: { order: PublicOrder; celebrate: boolean }) {
  return (
    <div className="space-y-4">
      <Confetti fire={celebrate ? 1 : 0} />
      <div className="animate-pop text-center">
        <p className="font-display text-3xl font-bold">
          Your song is ready! <span aria-hidden>🎉</span>
        </p>
        <p className="text-ink-soft">Press play – then send it to {order.request.name}.</p>
      </div>
      <SongPlayer
        shareId={order.shareId!}
        name={order.request.name}
        fromName={order.request.fromName}
        style={order.request.style}
        lyrics={order.lyrics}
        showShare
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Making the song
// ---------------------------------------------------------------------------

const MAKING_STEPS = ["Payment confirmed", "Warming up the band", "Recording the vocals", "Adding handclaps & backing vocals", "Mixing it all together"];

function Making({ order, paid }: { order: PublicOrder; paid: boolean }) {
  // The steps after "payment confirmed" are just for fun: they tick along
  // while we wait, and the page switches the moment the song is really ready.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!paid) return;
    const t = setInterval(() => setTick((n) => Math.min(n + 1, MAKING_STEPS.length - 2)), 9000);
    return () => clearInterval(t);
  }, [paid]);
  const current = paid ? tick + 1 : 0;

  return (
    <Card className="animate-pop space-y-6 py-8 text-center">
      <div className="relative">
        <CoverArt name={order.request.name} style={order.request.style} spinning size={180} />
        {["♪", "♫", "♬", "♪"].map((n, k) => (
          <span key={k} className="float-note absolute left-1/2 top-6 text-3xl text-berry" style={{ animationDelay: `${k * 0.65}s`, ["--dx" as string]: `${(k - 1.5) * 60}px` }} aria-hidden>
            {n}
          </span>
        ))}
      </div>
      <div>
        <h1 className="font-display text-2xl font-bold">{paid ? `Recording ${order.request.name}'s song…` : "Confirming your payment…"}</h1>
        <p className="mt-1 text-ink-soft">This usually takes a minute or two. Keep this page open – it updates by itself.</p>
      </div>
      <ol className="mx-auto max-w-xs space-y-2.5 text-left" aria-live="polite">
        {MAKING_STEPS.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={s} className={`flex items-center gap-3 text-[15px] font-semibold transition ${done ? "text-ink" : active ? "text-berry" : "text-ink-soft/50"}`}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm ${done ? "bg-mint text-white" : active ? "bg-berry/15" : "bg-ink/5"}`}>
                {done ? "✓" : active ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-berry/30 border-t-berry" /> : i + 1}
              </span>
              {s}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Failed
// ---------------------------------------------------------------------------

function Failed({ order, onRetried }: { order: PublicOrder; onRetried: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function retry() {
    setBusy(true);
    setErr(null);
    try {
      await api(`/api/orders/${order.id}/retry`, {});
      onRetried();
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  }
  return (
    <Card className="animate-pop space-y-4 text-center">
      <div className="text-5xl" aria-hidden>🎸💥</div>
      <h1 className="font-display text-2xl font-bold">The band hit a wrong note</h1>
      <p className="text-ink-soft">
        Your payment went through, but something went wrong while recording.
        {order.canRetry ? " Let's have another go – it won't cost anything extra." : " Please contact us and we'll fix it for you."}
      </p>
      {err && <Notice tone="error">{err}</Notice>}
      {order.canRetry && (
        <Button onClick={retry} disabled={busy} className="w-full">
          {busy ? <Spinner label="Starting…" /> : "🔁 Try again (free)"}
        </Button>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Draft: the free lyric preview
// ---------------------------------------------------------------------------

function Draft({ order, onChange }: { order: PublicOrder; onChange: (o: PublicOrder) => void }) {
  const [editing, setEditing] = useState(false);
  const [busyFor, setBusyFor] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [notice, setNotice] = useState<{ tone: "warn" | "error" | "info"; text: string } | null>(null);
  const [showFull, setShowFull] = useState(false);
  const editRef = useRef<HTMLDivElement>(null);

  async function regenerate(req: SongRequest) {
    setBusyFor(req.name);
    setNotice(null);
    try {
      const res = await api<PublicOrder | Refusal>(`/api/orders/${order.id}/regenerate`, req);
      if (isRefusal(res)) {
        setNotice({ tone: "warn", text: res.message });
      } else {
        onChange(res);
        setEditing(false);
        setNotice({ tone: "info", text: "✨ Here's your fresh version!" });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (e) {
      setNotice({ tone: "error", text: (e as Error).message });
    }
    setBusyFor(null);
  }

  async function pay() {
    setPaying(true);
    setNotice(null);
    try {
      const { url } = await api<{ url: string }>(`/api/orders/${order.id}/checkout`, {});
      window.location.href = url;
    } catch (e) {
      setNotice({ tone: "error", text: (e as Error).message });
      setPaying(false);
    }
  }

  function openEditor() {
    setEditing(true);
    requestAnimationFrame(() => editRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const left = order.regenerationsLeft;

  return (
    // Extra bottom padding so the sticky pay bar never covers the content.
    <div className="space-y-5 pb-28">
      {busyFor !== null && <BusyOverlay title="Rewriting your lyrics" messages={lyricMessages(busyFor)} />}

      <div className="animate-pop flex items-center gap-4">
        <CoverArt name={order.request.name} style={order.request.style} size={96} />
        <div className="min-w-0">
          <p className="mb-1 w-fit rounded-full bg-mint/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-mint">Free preview</p>
          <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{order.lyrics.title}</h1>
          <p className="text-sm text-ink-soft">
            A {order.request.style.toLowerCase()} song for {order.request.name}
          </p>
        </div>
      </div>

      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      <Card>
        <LyricsView lyrics={order.lyrics} compact={!showFull} />
        <button type="button" onClick={() => setShowFull(!showFull)} className="mt-5 text-sm font-bold text-ink-soft underline underline-offset-4 hover:text-ink">
          {showFull ? "Show the short version" : "Show the full song, start to finish"}
        </button>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-display text-xl font-semibold">What you get for {PRICE_LABEL}</h2>
        <ul className="space-y-2 text-[15px]">
          {[
            ["🎧", `A real ~60 second ${order.request.style.toLowerCase()} song, sung with these lyrics`],
            ["⬇️", "An MP3 download to keep forever"],
            ["💌", `A link to send ${order.request.name} by text, WhatsApp or email`],
          ].map(([e, t]) => (
            <li key={t} className="flex gap-3">
              <span aria-hidden>{e}</span>
              {t}
            </li>
          ))}
        </ul>
      </Card>

      <div ref={editRef}>
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold">Not quite right?</h2>
            <span className="flex items-center gap-1" aria-label={`${left} of ${MAX_REGENERATIONS} rewrites left`}>
              {Array.from({ length: MAX_REGENERATIONS }, (_, i) => (
                <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < left ? "bg-tangerine" : "bg-ink/10"}`} />
              ))}
              <span className="ml-1.5 text-sm font-semibold text-ink-soft">{left} of {MAX_REGENERATIONS} rewrites left</span>
            </span>
          </div>
          {left === 0 ? (
            <p className="text-ink-soft">You&apos;ve used all your rewrites – this version is the one! 🎶</p>
          ) : editing ? (
            <>
              <p className="text-ink-soft">Change anything you like (or nothing) and we&apos;ll write a fresh version.</p>
              <SongForm mode="compact" initial={order.request} submitLabel="🔁 Rewrite the lyrics" busy={busyFor !== null} onSubmit={regenerate} />
              <Button variant="ghost" className="w-full" onClick={() => setEditing(false)}>Cancel</Button>
            </>
          ) : (
            <>
              <p className="text-ink-soft">Change a detail, switch the music style, or just get a new take.</p>
              <Button variant="secondary" className="w-full" onClick={openEditor}>✏️ Tweak &amp; rewrite</Button>
            </>
          )}
        </Card>
      </div>

      {/* Sticky pay bar – always within thumb reach */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/5 bg-white/90 px-4 pt-3 backdrop-blur-md" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="hidden min-w-0 flex-1 sm:block">
            <p className="font-display truncate font-semibold">Love it? Make it a real song.</p>
            <p className="text-sm text-ink-soft">Ready in about 2 minutes</p>
          </div>
          <Button className="flex-1 sm:flex-none" onClick={pay} disabled={paying || busyFor !== null}>
            {paying ? <Spinner label="Opening checkout…" /> : `🎧 Make my song · ${PRICE_LABEL}`}
          </Button>
        </div>
      </div>
    </div>
  );
}
