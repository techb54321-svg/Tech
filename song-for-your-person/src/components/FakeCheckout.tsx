"use client";
// TEST MODE ONLY: stands in for Stripe's payment page.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "./api";
import { Button, Card, Notice, Spinner } from "./ui";
import { PRICE_LABEL } from "@/lib/options";

export function FakeCheckout({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function pay() {
    setBusy(true);
    setErr(null);
    try {
      await api(`/api/fake-payment/${id}`, {});
      router.push(`/order/${id}?paid=1`);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <Card className="space-y-5 text-center">
      <div className="text-4xl" aria-hidden>🧪💳</div>
      <h1 className="font-display text-2xl font-bold">Pretend checkout</h1>
      <p className="text-ink-soft">
        This page stands in for Stripe while you&apos;re testing. No card, no charge. Clicking pay acts exactly
        like Stripe&apos;s &ldquo;payment confirmed&rdquo; message to the server.
      </p>
      <div className="rounded-2xl bg-cream px-4 py-3 text-lg">
        Personalised song · <strong>{PRICE_LABEL}</strong>
      </div>
      {err && <Notice tone="error">{err}</Notice>}
      <div className="flex flex-col gap-3">
        <Button onClick={pay} disabled={busy}>
          {busy ? <Spinner label="Paying…" /> : `Pay ${PRICE_LABEL} (test)`}
        </Button>
        <Button variant="ghost" onClick={() => router.push(`/order/${id}`)}>
          Cancel and go back
        </Button>
      </div>
    </Card>
  );
}
