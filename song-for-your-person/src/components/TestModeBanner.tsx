"use client";
import { useEffect, useState } from "react";

type Modes = { lyrics: string; music: string; payments: string };

/** A yellow strip at the top whenever any service is using fake responses. */
export function TestModeBanner() {
  const [modes, setModes] = useState<Modes | null>(null);
  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then(setModes)
      .catch(() => {});
  }, []);
  if (!modes) return null;
  const fake = Object.entries(modes).filter(([, v]) => v === "fake").map(([k]) => k);
  if (fake.length === 0) return null;
  return (
    <div className="bg-sunny px-4 py-1.5 text-center text-xs font-bold text-ink">
      🧪 Test mode – fake {fake.join(", ")} (no real AI or payments for these)
    </div>
  );
}
