// A quick, free first check that runs before any AI call. It only catches
// the obvious cases; the AI lyric writer does the careful check (see
// LYRIC_SYSTEM_PROMPT), which also understands context and tone.
import type { SongRequest } from "./types";

const COPYING_PATTERNS = [
  /\bin the style of\b/i,
  /\bsing(?:s|ing)? (?:it )?(?:as|like)\b/i,
  /\bsound(?:s|ing)? (?:just )?like\b/i,
  /\b(?:lyrics|words) (?:from|of)\b/i,
  /\b(?:cover|parody|remix) (?:of|version)\b/i,
  /\bto the (?:tune|melody) of\b/i,
];

// Words that are never OK in a gift song, whatever the context.
const BLOCKED_WORDS = [
  "fuck", "shit", "cunt", "bitch", "slut", "whore", "dick", "cock", "pussy",
  "retard", "faggot", "nigger", "sex", "sexy", "naked", "nude", "porn", "boobs",
  "kill yourself", "kys", "hate her", "hate him", "hate them",
];

export const FRIENDLY_REFUSAL =
  "We keep every song kind, warm and celebratory, so we can't write that one. " +
  "Try telling us what they love, a happy memory, or a funny (harmless) habit instead!";

export const COPYING_REFUSAL =
  "We write brand-new, original songs, so we can't copy a real song or sing as a real artist. " +
  "Pick a music style instead and we'll make something just for them!";

export function quickSafetyCheck(req: SongRequest): string | null {
  const text = [req.name, req.occasionOther, req.relationshipOther, req.details, req.fromName]
    .join(" \n ")
    .toLowerCase();
  if (COPYING_PATTERNS.some((p) => p.test(text))) return COPYING_REFUSAL;
  const padded = ` ${text.replace(/[^a-z0-9' ]+/g, " ")} `;
  if (BLOCKED_WORDS.some((w) => padded.includes(` ${w} `) || padded.includes(` ${w}s `))) {
    return FRIENDLY_REFUSAL;
  }
  return null;
}
