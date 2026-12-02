"use client";
// The order page. Shows whichever step the order is at:
// lyric preview → (pay) → making the song → song ready.
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { PublicOrder } from "@/lib/public";
import { MAX_REGENERATIONS, PRICE_LABEL } from "@/lib/options";
import type { SongRequest } from "@/lib/types";
import { api, isRefusal, type Refusal } from "./api";
import { LyricsView } from "./LyricsView";
import { SongForm } from "./SongForm";
import { SongPlayer } from "./SongPlayer";
import { Button, Card, Equalizer, Notice, Spinner } from "./ui";

export function OrderView({ id }: { id: string }) {
  const justPaid = useSearchParams().get("paid") === "1";
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      api<PublicOrder>(`/api/orders/${id}`).then(setOrder, (e: Error) => setLoadError(e.message)),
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
  if (!order) {
    return (
      <div className="py-20 text-center text-ink-soft">
        <Equalizer />
      </div>
    );
  }

  if (order.status === "ready" && order.shareId) {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <div className="text-5xl" aria-hidden>🎉</div>
          <h2 className="font-display mt-1 text-2xl font-bold">Your song is ready!</h2>
        </div>
        <SongPlayer shareId={order.shareId} name={order.request.name} fromName={order.request.fromName} lyrics={order.lyrics} showShare />
      </div>
    );
  }

  if (order.status === "draft" && justPaid) return <Making title="Confirming your payment…" />;
  if (order.status === "paid" || order.status === "generating") return <Making title={`Making ${order.request.name}'s song…`} />;
  if (order.status === "failed") return <Failed order={order} onRetried={load} />;
  return <Draft order={order} onChange={setOrder} />;
}

function Making({ title }: { title: string }) {
  return (
    <Card className="space-y-4 py-10 text-center">
      <Equalizer />
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <p className="text-ink-soft">
        Our band is warming up 🎸 This usually takes a minute or two. You can keep this page open – it updates by itself.
      </p>
    </Card>
  );
}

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
    <Card className="space-y-4 text-center">
      <div className="text-4xl" aria-hidden>😬</div>
      <h1 className="font-display text-2xl font-bold">The band hit a wrong note</h1>
      <p className="text-ink-soft">
        Your payment went through, but something went wrong while making the song.
        {order.canRetry ? " Let's try again – it won't cost anything extra." : " Please contact us and we'll fix it for you."}
      </p>
      {err && <Notice tone="error">{err}</Notice>}
      {order.canRetry && (
        <Button onClick={retry} disabled={busy}>
          {busy ? <Spinner label="Starting…" /> : "🔁 Try again"}
        </Button>
      )}
    </Card>
  );
}

function Draft({ order, onChange }: { order: PublicOrder; onChange: (o: PublicOrder) => void }) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);
  const [notice, setNotice] = useState<{ tone: "warn" | "error" | "info"; text: string } | null>(null);

  async function regenerate(req: SongRequest) {
    setBusy(true);
    setNotice(null);
    try {
      const res = await api<PublicOrder | Refusal>(`/api/orders/${order.id}/regenerate`, req);
      if (isRefusal(res)) {
        setNotice({ tone: "warn", text: res.message });
      } else {
        onChange(res);
        setEditing(false);
        setNotice({ tone: "info", text: "✨ Fresh lyrics coming right up!" });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (e) {
      setNotice({ tone: "error", text: (e as Error).message });
    }
    setBusy(false);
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

  return (
    <div className="space-y-5">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-ink-soft">
          Free lyric preview · a {order.request.style} song for {order.request.name}
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold leading-tight">{order.lyrics.title}</h1>
      </div>

      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      <Card>
        <LyricsView lyrics={order.lyrics} />
      </Card>

      <Card className="space-y-3 border-berry/20 text-center">
        <h2 className="font-display text-xl font-semibold">Love it? Let&apos;s make it a real song 🎧</h2>
        <p className="text-ink-soft">
          We&apos;ll produce a ~60 second {order.request.style.toLowerCase()} song with these lyrics. You&apos;ll get a
          player, a download and a link to share.
        </p>
        <Button className="w-full" onClick={pay} disabled={paying || busy}>
          {paying ? <Spinner label="Opening checkout…" /> : `Make my song · ${PRICE_LABEL}`}
        </Button>
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold">Not quite right?</h2>
          <span className="rounded-full bg-cream px-3 py-1 text-sm font-semibold">
            {order.regenerationsLeft} of {MAX_REGENERATIONS} rewrites left
          </span>
        </div>
        {order.regenerationsLeft === 0 ? (
          <p className="text-ink-soft">You&apos;ve used all {MAX_REGENERATIONS} rewrites – this version is the one!</p>
        ) : editing ? (
          <SongForm
            initial={order.request}
            submitLabel="🔁 Rewrite the lyrics"
            busyLabel="Rewriting…"
            busy={busy}
            onSubmit={regenerate}
          />
        ) : (
          <>
            <p className="text-ink-soft">Change any details (or none) and we&apos;ll write a fresh version.</p>
            <Button variant="secondary" className="w-full" onClick={() => setEditing(true)}>
              ✏️ Tweak details &amp; rewrite
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
