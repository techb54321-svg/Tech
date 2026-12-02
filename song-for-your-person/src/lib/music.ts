// Turns lyrics into a song. Uses the ElevenLabs Music API when
// ELEVENLABS_API_KEY is set, otherwise makes a short fake test jingle.
import "server-only";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { assertFakeAllowed, config } from "./config";
import type { MusicStyle } from "./options";
import { musicPrompt, musicStyleTags } from "./prompts";
import { lyricSections, type Lyrics } from "./types";

export interface Song {
  audio: Buffer;
  mime: string;
  ext: string;
  prompt: string;
}

/** Target song length. Sections are sized by how many lines they have. */
const TARGET_MS = 60_000;

export async function makeSong(lyrics: Lyrics, style: MusicStyle): Promise<Song> {
  const prompt = musicPrompt(style);
  if (!config.elevenLabsKey) {
    assertFakeAllowed("Music generation (ELEVENLABS_API_KEY)");
    await new Promise((r) => setTimeout(r, 4000)); // pretend it takes a while
    return { audio: fakeJingle(), mime: "audio/wav", ext: "wav", prompt };
  }
  return { audio: await elevenLabsSong(lyrics, style), mime: "audio/mpeg", ext: "mp3", prompt };
}

/**
 * The plan we send to ElevenLabs: one "chunk" per section of the song, each
 * with its lyrics, length and style tags. Exported so you can inspect it.
 */
export function buildCompositionPlan(lyrics: Lyrics, style: MusicStyle) {
  const sections = lyricSections(lyrics);
  const totalLines = sections.reduce((n, s) => n + s.lines.length, 0);
  const styleTags = musicStyleTags(style);

  return {
    chunks: sections.map((s, i) => {
      const isChorus = s.label.includes("Chorus");
      const durationMs = Math.max(4000, Math.round((TARGET_MS * s.lines.length) / totalLines / 100) * 100);
      return {
        text: `[${s.label}]\n${s.lines.join("\n")}`,
        durationMs,
        // The first chunk sets the tone of the whole song, so it gets the
        // full list of styles; later chunks add a little direction.
        positiveStyles:
          i === 0
            ? [...styleTags, "song starts straight into the chorus"]
            : isChorus
              ? ["big catchy chorus", "backing vocals", "handclaps", "high energy"]
              : ["lighter verse groove", "playful", "bouncy"],
        negativeStyles: ["explicit lyrics", "spoken word", "long instrumental intro"],
      };
    }),
  };
}

let client: ElevenLabsClient | null = null;

async function elevenLabsSong(lyrics: Lyrics, style: MusicStyle): Promise<Buffer> {
  client ??= new ElevenLabsClient({ apiKey: config.elevenLabsKey });
  const stream = await client.music.compose(
    {
      modelId: config.elevenLabsModel as "music_v2_5",
      compositionPlan: buildCompositionPlan(lyrics, style),
      outputFormat: "mp3_44100_128",
    },
    { timeoutInSeconds: 300, maxRetries: 1 },
  );
  const chunks: Uint8Array[] = [];
  const reader = stream.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
  }
  const audio = Buffer.concat(chunks);
  if (audio.length < 10_000) throw new Error("ElevenLabs returned an empty song.");
  return audio;
}

// ---------------------------------------------------------------------------
// Fake jingle: a happy 8-second tune, generated as a WAV file in code.
// ---------------------------------------------------------------------------

function fakeJingle(): Buffer {
  const rate = 22050;
  const beat = 0.25; // seconds per note
  // C major arpeggios, a cheerful little loop.
  const melody = [60, 64, 67, 72, 67, 64, 60, 64, 62, 65, 69, 74, 69, 65, 62, 65,
                  64, 67, 71, 76, 71, 67, 64, 67, 60, 64, 67, 72, 76, 72, 67, 72];
  const samples = new Int16Array(Math.floor(rate * beat * melody.length));
  melody.forEach((note, n) => {
    const freq = 440 * 2 ** ((note - 69) / 12);
    const start = Math.floor(n * beat * rate);
    const len = Math.floor(beat * rate);
    for (let i = 0; i < len; i++) {
      const t = i / rate;
      const env = Math.min(1, i / 200) * Math.exp(-4 * t); // pluck shape
      const v = Math.sin(2 * Math.PI * freq * t) * 0.6 + Math.sin(4 * Math.PI * freq * t) * 0.15;
      samples[start + i] = Math.round(v * env * 0.5 * 32767);
    }
  });
  const data = Buffer.from(samples.buffer);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}
