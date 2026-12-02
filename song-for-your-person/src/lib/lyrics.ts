// Writes the lyrics. Uses Claude when ANTHROPIC_API_KEY is set, otherwise a
// fake writer that fills in a template (so you can test the whole flow free).
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { assertFakeAllowed, config } from "./config";
import { buildLyricRequest, LYRIC_SYSTEM_PROMPT } from "./prompts";
import { FRIENDLY_REFUSAL, quickSafetyCheck } from "./safety";
import type { Lyrics, SongRequest } from "./types";

export type LyricsResult = { ok: true; lyrics: Lyrics } | { ok: false; message: string };

export async function writeLyrics(req: SongRequest): Promise<LyricsResult> {
  const quick = quickSafetyCheck(req);
  if (quick) return { ok: false, message: quick };

  if (!config.anthropicKey) {
    assertFakeAllowed("Lyric writing (ANTHROPIC_API_KEY)");
    return fakeLyrics(req);
  }
  return claudeLyrics(req);
}

// ---------------------------------------------------------------------------
// Real lyrics: Claude
// ---------------------------------------------------------------------------

// The exact shape we ask Claude to reply in (structured output), so we never
// have to guess where the chorus or verses are.
const ClaudeReplySchema = z.object({
  allowed: z.boolean(),
  refusal_message: z.string(),
  title: z.string(),
  chorus: z.array(z.string()),
  verse1: z.array(z.string()),
  verse2: z.array(z.string()),
  singalong: z.string(),
});

let client: Anthropic | null = null;

async function claudeLyrics(req: SongRequest): Promise<LyricsResult> {
  client ??= new Anthropic({ apiKey: config.anthropicKey, timeout: 90_000, maxRetries: 2 });

  // Up to 2 tries: if the first draft breaks the format rules, ask again.
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await client.beta.messages.parse({
      model: config.anthropicModel,
      max_tokens: 4000,
      system: LYRIC_SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildLyricRequest(req) }],
      output_config: { effort: "low", format: betaZodOutputFormat(ClaudeReplySchema) },
      // If the model's safety filter declines, Anthropic retries on a
      // suitable fallback model automatically.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });

    if (response.stop_reason === "refusal") return { ok: false, message: FRIENDLY_REFUSAL };
    const reply = response.parsed_output;
    if (!reply) continue;
    if (!reply.allowed) {
      return { ok: false, message: reply.refusal_message.trim() || FRIENDLY_REFUSAL };
    }

    const lyrics: Lyrics = {
      title: reply.title.trim(),
      chorus: clean(reply.chorus),
      verse1: clean(reply.verse1),
      verse2: clean(reply.verse2),
      singalong: reply.singalong.trim(),
    };
    if (looksRight(lyrics, req.name)) return { ok: true, lyrics };
    console.warn("Lyrics did not follow the format, retrying", lyrics);
  }
  throw new Error("The lyric writer didn't return a usable song. Please try again.");
}

const clean = (lines: string[]) => lines.map((l) => l.trim()).filter(Boolean);

function looksRight(l: Lyrics, name: string) {
  const firstName = name.trim().split(/\s+/)[0].toLowerCase();
  return (
    l.title.length > 0 &&
    l.chorus.length === 4 &&
    l.verse1.length >= 3 && l.verse1.length <= 6 &&
    l.verse2.length >= 3 && l.verse2.length <= 6 &&
    l.chorus.join(" ").toLowerCase().includes(firstName) &&
    /\b(oh|na)-/i.test(l.singalong) &&
    [...l.chorus, ...l.verse1, ...l.verse2, l.singalong].every((line) => line.length <= 200)
  );
}

// ---------------------------------------------------------------------------
// Fake lyrics: a template, with a little variety so "regenerate" visibly works
// ---------------------------------------------------------------------------

function fakeLyrics(req: SongRequest): LyricsResult {
  const name = req.name.trim();
  const details = req.details
    .split(/[\n,;.]+| and /)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);
  const d1 = details[0] ?? "the way you smile";
  const d2 = details[1] ?? details[0] ?? "the fun we've had";
  const occasion = (req.occasion === "Other" ? req.occasionOther : req.occasion) || "today";
  const hooks = [
    `Hey ${name}, it's your day!`,
    `${name}, ${name}, here we go!`,
    `Sing it loud for ${name}!`,
  ];
  const hook = hooks[Math.floor(Math.random() * hooks.length)];
  const from = req.fromName ? `Love from ${req.fromName}, so true` : "We all love you, it's true";

  return {
    ok: true,
    lyrics: {
      title: `[TEST] The ${name} Song`,
      chorus: [hook, "Throw your hands up, shout hooray", `Everybody sing for ${name}`, "Let the good times play!"],
      verse1: [
        `Here's to ${d1.toLowerCase()}`,
        "It makes us grin from ear to ear",
        `A ${occasion.toLowerCase()} cheer for you`,
        "The best is finally here!",
      ],
      verse2: [`And don't forget ${d2.toLowerCase()}`, "You make the whole room shine", from, "Now sing it one more time!"],
      singalong: "Na-na-na-na, na-na-na, hey!",
    },
  };
}
