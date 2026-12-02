"use client";
// The friendly form that asks about the person.
import { useState, type FormEvent } from "react";
import {
  OCCASION_EMOJI,
  OCCASIONS,
  RELATIONSHIPS,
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

const CHIP_COLOURS = ["peer-checked:bg-berry", "peer-checked:bg-tangerine", "peer-checked:bg-mint", "peer-checked:bg-sky", "peer-checked:bg-grape"];

function Chips<T extends string>({
  name,
  options,
  value,
  onChange,
  emoji,
}: {
  name: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  emoji?: Record<T, string>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt, i) => (
        <label key={opt} className="cursor-pointer">
          <input
            type="radio"
            name={name}
            value={opt}
            checked={value === opt}
            onChange={() => onChange(opt)}
            className="peer sr-only"
          />
          <span
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-ink/10 bg-white px-4 text-[15px] font-semibold transition peer-checked:border-transparent peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-sky/40 ${CHIP_COLOURS[i % CHIP_COLOURS.length]}`}
          >
            {emoji && <span aria-hidden>{emoji[opt]}</span>}
            {opt}
          </span>
        </label>
      ))}
    </div>
  );
}

function Field({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="font-display block text-lg font-semibold">
        {label}
      </label>
      {hint && <p className="-mt-1 text-sm text-ink-soft">{hint}</p>}
      {children}
    </div>
  );
}

const inputClass =
  "w-full rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 text-base outline-none transition placeholder:text-ink-soft/60 focus:border-berry focus:ring-4 focus:ring-berry/15";

export function SongForm({
  initial,
  submitLabel,
  busyLabel,
  busy,
  disabled,
  onSubmit,
}: {
  initial?: SongRequest;
  submitLabel: string;
  busyLabel: string;
  busy: boolean;
  disabled?: boolean;
  onSubmit: (req: SongRequest) => void;
}) {
  const [form, setForm] = useState<SongRequest>(initial ?? EMPTY);
  const set = <K extends keyof SongRequest>(key: K, value: SongRequest[K]) => setForm((f) => ({ ...f, [key]: value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      <Field label="What's their name?" htmlFor="name">
        <input
          id="name"
          className={inputClass}
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="e.g. Grandma Jo"
          maxLength={40}
          required
          autoComplete="off"
        />
      </Field>

      <Field label="What's the occasion?">
        <Chips<Occasion> name="occasion" options={OCCASIONS} value={form.occasion} onChange={(v) => set("occasion", v)} emoji={OCCASION_EMOJI} />
        {form.occasion === "Other" && (
          <input
            className={inputClass}
            value={form.occasionOther}
            onChange={(e) => set("occasionOther", e.target.value)}
            placeholder="e.g. Passed their driving test"
            maxLength={60}
            aria-label="Other occasion"
          />
        )}
      </Field>

      <Field label="How do you know them?">
        <Chips<Relationship> name="relationship" options={RELATIONSHIPS} value={form.relationship} onChange={(v) => set("relationship", v)} />
        {form.relationship === "Other" && (
          <input
            className={inputClass}
            value={form.relationshipOther}
            onChange={(e) => set("relationshipOther", e.target.value)}
            placeholder="e.g. Neighbour"
            maxLength={40}
            aria-label="Other relationship"
          />
        )}
      </Field>

      <Field
        label="2–3 things they love (or funny habits!)"
        hint="Inside jokes, hobbies, a favourite food, a silly habit. Keep it kind – we'll make it sing."
        htmlFor="details"
      >
        <textarea
          id="details"
          className={`${inputClass} min-h-32 resize-y`}
          value={form.details}
          onChange={(e) => set("details", e.target.value)}
          placeholder={"Loves her garden and talking to the tomatoes\nMakes the world's best pancakes\nAlways sings in the car"}
          maxLength={600}
          required
        />
        <p className="text-right text-xs text-ink-soft">{form.details.length}/600</p>
      </Field>

      <Field label="Pick a music style">
        <Chips<MusicStyle> name="style" options={STYLES} value={form.style} onChange={(v) => set("style", v)} emoji={STYLE_EMOJI} />
      </Field>

      <Field label="Who's it from? (optional)" htmlFor="from">
        <input
          id="from"
          className={inputClass}
          value={form.fromName}
          onChange={(e) => set("fromName", e.target.value)}
          placeholder="e.g. Sam and the kids"
          maxLength={60}
          autoComplete="off"
        />
      </Field>

      <Button type="submit" className="w-full" disabled={busy || disabled}>
        {busy ? <Spinner label={busyLabel} /> : submitLabel}
      </Button>
    </form>
  );
}
