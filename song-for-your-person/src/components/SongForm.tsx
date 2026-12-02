"use client";
// The form that asks about the person.
// - "wizard" mode (home page): one friendly question per screen, with a progress bar.
// - "compact" mode (tweak & rewrite): everything on one screen, quick to edit.
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  DETAIL_IDEAS,
  OCCASION_EMOJI,
  OCCASIONS,
  RELATIONSHIPS,
  STYLE_BLURB,
  STYLE_COLOURS,
  STYLE_EMOJI,
  STYLES,
  type MusicStyle,
  type Occasion,
  type Relationship,
} from "@/lib/options";
import type { SongRequest } from "@/lib/types";
import { Button, Spinner } from "./ui";

const EMPTY: SongRequest = {
  name: "",
  occasion: "Birthday",
  occasionOther: "",
  relationship: "Friend",
  relationshipOther: "",
  details: "",
  style: "Pop",
  fromName: "",
};

const inputClass =
  "w-full rounded-2xl border-2 border-ink/10 bg-white px-4 py-3.5 text-[17px] outline-none transition placeholder:text-ink-soft/55 focus:border-berry focus:ring-4 focus:ring-berry/15";

// ---------------------------------------------------------------------------
// Pickers
// ---------------------------------------------------------------------------

function Pills<T extends string>({ name, options, value, onChange }: { name: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup">
      {options.map((opt) => (
        <label key={opt} className="cursor-pointer">
          <input type="radio" name={name} value={opt} checked={value === opt} onChange={() => onChange(opt)} className="peer sr-only" />
          <span className="inline-flex min-h-11 items-center rounded-full border-2 border-ink/10 bg-white px-4 text-[15px] font-semibold transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-sky/40">
            {opt}
          </span>
        </label>
      ))}
    </div>
  );
}

function OccasionTiles({ value, onChange }: { value: Occasion; onChange: (v: Occasion) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3" role="radiogroup">
      {OCCASIONS.map((o) => (
        <label key={o} className="cursor-pointer">
          <input type="radio" name="occasion" value={o} checked={value === o} onChange={() => onChange(o)} className="peer sr-only" />
          <span className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-ink/10 bg-white px-2 py-3 text-center font-semibold transition peer-checked:border-berry peer-checked:bg-berry/10 peer-checked:shadow-[0_4px_0_var(--color-berry)] peer-focus-visible:ring-4 peer-focus-visible:ring-sky/40">
            <span className="text-2xl" aria-hidden>{OCCASION_EMOJI[o]}</span>
            {o}
          </span>
        </label>
      ))}
    </div>
  );
}

function StyleCards({ value, onChange }: { value: MusicStyle; onChange: (v: MusicStyle) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2.5" role="radiogroup">
      {STYLES.map((s) => {
        const [a, b] = STYLE_COLOURS[s];
        const selected = value === s;
        return (
          <label key={s} className="cursor-pointer">
            <input type="radio" name="style" value={s} checked={selected} onChange={() => onChange(s)} className="peer sr-only" />
            <span
              className="relative flex h-full min-h-24 flex-col justify-between overflow-hidden rounded-2xl border-2 border-ink/10 bg-white p-3 transition peer-focus-visible:ring-4 peer-focus-visible:ring-sky/40"
              style={selected ? { background: `linear-gradient(135deg, ${a}, ${b})`, borderColor: "transparent", color: "white", boxShadow: "0 5px 0 rgba(43,29,58,.25)" } : undefined}
            >
              <span className="flex items-center justify-between">
                <span className="text-2xl" aria-hidden>{STYLE_EMOJI[s]}</span>
                {selected && <span className="rounded-full bg-white/30 px-2 text-xs font-bold">✓</span>}
              </span>
              <span>
                <span className="font-display block text-lg font-semibold leading-tight">{s}</span>
                <span className={`block text-xs leading-snug ${selected ? "text-white/90" : "text-ink-soft"}`}>{STYLE_BLURB[s]}</span>
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

function DetailsBox({ value, onChange, name }: { value: string; onChange: (v: string) => void; name: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  function addIdea(idea: string) {
    const next = value.trim() ? `${value.trimEnd()}\n${idea} ` : `${idea} `;
    onChange(next.slice(0, 600));
    requestAnimationFrame(() => {
      const t = ref.current;
      if (t) {
        t.focus();
        t.setSelectionRange(t.value.length, t.value.length);
      }
    });
  }
  return (
    <div className="space-y-2.5">
      <textarea
        id="details"
        ref={ref}
        className={`${inputClass} min-h-36 resize-y leading-relaxed`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`e.g. ${name ? `${name} ` : ""}talks to the tomatoes in the garden, makes the world's best pancakes, always sings in the car`}
        maxLength={600}
      />
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-ink-soft">Need ideas? Tap one:</p>
        <p className="text-xs tabular-nums text-ink-soft">{value.length}/600</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {DETAIL_IDEAS.map((idea) => (
          <button
            key={idea}
            type="button"
            onClick={() => addIdea(idea)}
            className="rounded-full border-2 border-dashed border-ink/15 bg-white px-3 py-1.5 text-sm font-semibold text-ink-soft transition hover:border-berry hover:text-berry"
          >
            + {idea.replace(/[…:]$/, "")}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Validation (the server checks again – this is just for friendly messages)
// ---------------------------------------------------------------------------

function problemFor(step: number, f: SongRequest): string | null {
  if (step === 0 && !f.name.trim()) return "What's their name? It goes in the chorus!";
  if (step === 1 && f.occasion === "Other" && !f.occasionOther.trim()) return "Tell us the occasion.";
  if (step === 2 && f.details.trim().length < 5) return "Tell us at least one thing they love – that's what makes the song theirs.";
  return null;
}

// ---------------------------------------------------------------------------
// The form
// ---------------------------------------------------------------------------

function Question({ title, hint, children }: { title: ReactNode; hint?: string; children: ReactNode }) {
  return (
    <div className="animate-pop space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold leading-tight">{title}</h2>
        {hint && <p className="mt-1 text-[15px] text-ink-soft">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

export function SongForm({
  mode = "wizard",
  initial,
  submitLabel,
  busy,
  onSubmit,
  onStepChange,
}: {
  onStepChange?: (step: number) => void;
  mode?: "wizard" | "compact";
  initial?: SongRequest;
  submitLabel: string;
  busy: boolean;
  onSubmit: (req: SongRequest) => void;
}) {
  const [form, setForm] = useState<SongRequest>(initial ?? EMPTY);
  const [step, setStep] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const set = <K extends keyof SongRequest>(key: K, value: SongRequest[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setProblem(null);
  };
  const who = form.name.trim().split(/\s+/)[0] || "them";

  const nameInput = (
    <input
      id="name"
      className={inputClass}
      value={form.name}
      onChange={(e) => set("name", e.target.value)}
      placeholder="e.g. Grandma Jo"
      maxLength={40}
      autoComplete="off"
      enterKeyHint="next"
    />
  );
  const otherOccasion = form.occasion === "Other" && (
    <input className={inputClass} value={form.occasionOther} onChange={(e) => set("occasionOther", e.target.value)} placeholder="e.g. Passed their driving test" maxLength={60} aria-label="Other occasion" />
  );
  const otherRelationship = form.relationship === "Other" && (
    <input className={inputClass} value={form.relationshipOther} onChange={(e) => set("relationshipOther", e.target.value)} placeholder="e.g. Neighbour" maxLength={40} aria-label="Other relationship" />
  );
  const fromInput = (
    <input id="from" className={inputClass} value={form.fromName} onChange={(e) => set("fromName", e.target.value)} placeholder="e.g. Sam and the kids" maxLength={60} autoComplete="off" />
  );

  // ---- compact: everything on one screen ----
  if (mode === "compact") {
    const submit = (e: FormEvent) => {
      e.preventDefault();
      const p = [0, 1, 2].map((s) => problemFor(s, form)).find(Boolean);
      if (p) return setProblem(p);
      onSubmit(form);
    };
    const label = "font-display mb-2 block text-base font-semibold";
    return (
      <form onSubmit={submit} className="space-y-5">
        <div><label htmlFor="name" className={label}>Name</label>{nameInput}</div>
        <div className="space-y-2"><span className={label}>Occasion</span><OccasionTiles value={form.occasion} onChange={(v) => set("occasion", v)} />{otherOccasion}</div>
        <div className="space-y-2"><span className={label}>How you know them</span><Pills<Relationship> name="relationship" options={RELATIONSHIPS} value={form.relationship} onChange={(v) => set("relationship", v)} />{otherRelationship}</div>
        <div><label htmlFor="details" className={label}>Things they love</label><DetailsBox value={form.details} onChange={(v) => set("details", v)} name={who} /></div>
        <div className="space-y-2"><span className={label}>Music style</span><StyleCards value={form.style} onChange={(v) => set("style", v)} /></div>
        <div><label htmlFor="from" className={label}>From (optional)</label>{fromInput}</div>
        {problem && <p role="alert" className="text-sm font-semibold text-berry-dark">{problem}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? <Spinner label="Rewriting…" /> : submitLabel}</Button>
      </form>
    );
  }

  // ---- wizard: one question per screen ----
  const steps = [
    <Question key="who" title="Who's the lucky person?" hint="Their name goes right into the chorus.">
      {nameInput}
      <div className="space-y-2 pt-1">
        <p className="font-display font-semibold">And they are your…</p>
        <Pills<Relationship> name="relationship" options={RELATIONSHIPS} value={form.relationship} onChange={(v) => set("relationship", v)} />
        {otherRelationship}
      </div>
    </Question>,
    <Question key="occasion" title={<>What are we celebrating{form.name.trim() ? <> for <span className="text-berry">{who}</span></> : null}?</>}>
      <OccasionTiles value={form.occasion} onChange={(v) => set("occasion", v)} />
      {otherOccasion}
    </Question>,
    <Question key="details" title={<>Tell us about <span className="text-berry">{who}</span></>} hint="2–3 things they love, funny habits or inside jokes. Keep it kind – we'll make it sing.">
      <DetailsBox value={form.details} onChange={(v) => set("details", v)} name={who} />
    </Question>,
    <Question key="style" title="Pick their sound">
      <StyleCards value={form.style} onChange={(v) => set("style", v)} />
      <div className="pt-1">
        <label htmlFor="from" className="font-display mb-2 block font-semibold">Who&apos;s it from? <span className="font-sans text-sm font-normal text-ink-soft">(optional)</span></label>
        {fromInput}
      </div>
    </Question>,
  ];
  const last = step === steps.length - 1;

  function next(e: FormEvent) {
    e.preventDefault();
    const p = problemFor(step, form);
    if (p) return setProblem(p);
    if (last) return onSubmit(form);
    setStep(step + 1);
    onStepChange?.(step + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <form onSubmit={next} className="space-y-6">
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-soft">
          <span>Step {step + 1} of {steps.length}</span>
          <span>{["The person", "The occasion", "The details", "The sound"][step]}</span>
        </div>
        <div className="flex gap-1.5" aria-hidden>
          {steps.map((_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-gradient-to-r from-berry to-tangerine" : "bg-ink/10"}`} />
          ))}
        </div>
      </div>

      {steps[step]}

      {problem && <p role="alert" className="animate-pop text-[15px] font-semibold text-berry-dark">{problem}</p>}

      <div className="flex gap-3">
        {step > 0 && (
          <Button type="button" variant="secondary" onClick={() => { setProblem(null); setStep(step - 1); onStepChange?.(step - 1); }} disabled={busy} aria-label="Back">
            ←
          </Button>
        )}
        <Button type="submit" className="flex-1" disabled={busy}>
          {busy ? <Spinner label="Writing…" /> : last ? submitLabel : "Next →"}
        </Button>
      </div>
    </form>
  );
}
