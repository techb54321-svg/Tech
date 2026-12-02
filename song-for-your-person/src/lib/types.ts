import { z } from "zod";
import { OCCASIONS, RELATIONSHIPS, STYLES } from "./options";

/** What the customer types into the form. Checked on the server with zod. */
export const SongRequestSchema = z.object({
  name: z.string().trim().min(1, "Please enter their name").max(40),
  occasion: z.enum(OCCASIONS),
  occasionOther: z.string().trim().max(60).optional().default(""),
  relationship: z.enum(RELATIONSHIPS),
  relationshipOther: z.string().trim().max(40).optional().default(""),
  details: z
    .string()
    .trim()
    .min(5, "Tell us at least one thing they love")
    .max(600, "Please keep this under 600 characters"),
  style: z.enum(STYLES),
  fromName: z.string().trim().max(60).optional().default(""),
});

export type SongRequest = z.infer<typeof SongRequestSchema>;

/** The lyrics, always in the shape Chorus → Verse 1 → Chorus → Verse 2 → Chorus. */
export const LyricsSchema = z.object({
  title: z.string(),
  chorus: z.array(z.string()),
  verse1: z.array(z.string()),
  verse2: z.array(z.string()),
  /** The "oh-oh" / "na-na" singalong line, sung at the end of the final chorus. */
  singalong: z.string(),
});

export type Lyrics = z.infer<typeof LyricsSchema>;

export type OrderStatus =
  | "draft" // lyrics preview, not paid
  | "paid" // payment confirmed by webhook, song not started yet
  | "generating" // music is being made
  | "ready" // song file saved
  | "failed"; // music generation failed (customer can retry)

export interface Order {
  id: string;
  shareId: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  request: SongRequest;
  lyrics: Lyrics;
  regenerations: number;
  stripeSessionId: string | null;
  musicPrompt: string | null;
  audioFile: string | null;
  audioMime: string | null;
  error: string | null;
  generationAttempts: number;
}

/** The section order used everywhere (display, music plan). */
export function lyricSections(l: Lyrics) {
  return [
    { label: "Chorus", lines: l.chorus },
    { label: "Verse 1", lines: l.verse1 },
    { label: "Chorus", lines: l.chorus },
    { label: "Verse 2", lines: l.verse2 },
    { label: "Final Chorus", lines: [...l.chorus, l.singalong] },
  ];
}
