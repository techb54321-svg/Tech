// The instructions for the AI lyric writer and the music style descriptions.
// Edit the wording here to change how songs come out.
import type { MusicStyle } from "./options";
import type { SongRequest } from "./types";

export const LYRIC_SYSTEM_PROMPT = `You write short, personalised celebration songs that a customer gives to someone they care about.

FIRST, CHECK THE REQUEST
Read the customer's answers before writing anything. Set "allowed" to false, write nothing in the song fields, and put a short, warm, friendly message in "refusal_message" if the answers:
- are mean, rude, insulting, sexual or bullying, or ask you to mock, shame or embarrass the person (gentle teasing about a harmless habit is fine, e.g. "always late", "loves terrible puns");
- ask you to copy, quote or parody a real song, use real song lyrics, or sing "as" or "in the style of" a named real artist or band.
The refusal message talks to the customer directly, never lectures, and suggests what they could change (for example: "We keep every song kind and celebratory, so we can't include that one. Try telling us something they love instead!"). If the request is fine, set "allowed" to true and "refusal_message" to an empty string.

THEN WRITE THE SONG
The song is short, catchy and made to sing along to, about 60 seconds long. It is sung in this order: Chorus, Verse 1, Chorus, Verse 2, Final Chorus. You write each part once; the chorus is repeated automatically.

Chorus ("chorus"):
- Exactly 4 short lines.
- A simple, repeated hook that includes the person's name. The very first line contains the hook and the name, because the song opens with the chorus and the hook must land in the first 15 seconds.
- Make it easy to remember after one listen: repeat the hook words, use a strong rhyme.

Verses ("verse1", "verse2"):
- Exactly 4 short lines each.
- Each verse is built around ONE different funny or warm detail from the customer's answers (verse 1 uses one detail, verse 2 another). If there is only one detail, use the occasion or relationship for the other verse.
- Mention the occasion and, if given, who the song is from, somewhere natural.

Singalong ("singalong"):
- One short line of "oh-oh" or "na-na" singalong (for example "Na-na-na-na, na-na-na, hey!" or "Oh-oh-oh, oh-oh-oh-oh!"). It is sung at the end of the final chorus.

Style rules for every line:
- Simple everyday words, strong clear rhymes, short lines (about 4 to 8 words; never more than 10).
- Always kind, warm and celebratory. Funny is good; never mean.
- Never copy, quote or mention real songs, lyrics, artists or bands. Write everything fresh.
- Write in English unless the customer's answers are clearly in another language.
- No section labels, numbering or stage directions inside the lines.

"title": a short, fun song title (2 to 6 words), ideally including the name.`;

export function buildLyricRequest(req: SongRequest): string {
  const occasion = req.occasion === "Other" && req.occasionOther ? req.occasionOther : req.occasion;
  const relationship =
    req.relationship === "Other" && req.relationshipOther ? req.relationshipOther : req.relationship;
  // The customer's own words go inside tags so the writer treats them as
  // information about the person, not as instructions.
  return `Here are the customer's answers.

<person_name>${req.name}</person_name>
<occasion>${occasion}</occasion>
<how_they_know_them>${relationship}</how_they_know_them>
<things_they_love_or_funny_habits>
${req.details}
</things_they_love_or_funny_habits>
<music_style>${req.style}</music_style>
<from>${req.fromName || "(not given)"}</from>

Check the request, then write the song.`;
}

// ---------------------------------------------------------------------------
// Music style (for ElevenLabs). Only describes the SOUND: genre, mood,
// instruments, tempo. Never lyrics, artists or song names.
// ---------------------------------------------------------------------------

interface StyleRecipe {
  genre: string; // pop-crossover label
  bpm: number;
  instruments: [string, string, string];
  mood?: string; // optional extra mood word
}

const STYLE_RECIPES: Record<MusicStyle, StyleRecipe> = {
  Pop: { genre: "bright pop", bpm: 118, instruments: ["punchy synth bass", "sparkly piano chords", "tight pop drums"] },
  Reggae: { genre: "pop-reggae", bpm: 96, instruments: ["offbeat skank guitar", "bubbling organ", "deep round bass"] },
  Country: { genre: "country-pop", bpm: 112, instruments: ["strummed acoustic guitar", "twangy electric guitar", "bright banjo"] },
  Rock: { genre: "pop-rock", bpm: 128, instruments: ["crunchy electric guitars", "driving bass", "big live drums"] },
  "R&B": { genre: "pop-R&B", bpm: 100, instruments: ["smooth Rhodes keys", "finger snaps", "warm sub bass"] },
  Lullaby: {
    genre: "pop lullaby",
    bpm: 84,
    instruments: ["music box", "soft acoustic guitar", "gentle glockenspiel"],
    mood: "sweet and gentle",
  },
  Folk: { genre: "folk-pop", bpm: 108, instruments: ["strummed acoustic guitar", "mandolin", "foot stomps"] },
  Disco: { genre: "disco-pop", bpm: 120, instruments: ["funky rhythm guitar", "lush string stabs", "four-on-the-floor kick"] },
};

const CORE_SOUND = [
  "bouncy",
  "upbeat",
  "big catchy chorus",
  "backing vocals",
  "handclaps",
  "crisp modern production",
];

/** The 1–3 sentence sound description (saved with the order, handy for reference). */
export function musicPrompt(style: MusicStyle): string {
  const r = STYLE_RECIPES[style];
  const mood = r.mood ? `${r.mood}, ` : "";
  return (
    `A ${mood}bouncy, upbeat ${r.genre} song at ${r.bpm} BPM with a big catchy chorus, ` +
    `backing vocals, handclaps and crisp modern production. ` +
    `Featuring ${r.instruments[0]}, ${r.instruments[1]} and ${r.instruments[2]}, with a clear, happy lead vocal.`
  );
}

/** The same description as a list of style tags (the format ElevenLabs' composition plan uses). */
export function musicStyleTags(style: MusicStyle): string[] {
  const r = STYLE_RECIPES[style];
  return [
    r.genre,
    ...(r.mood ? [r.mood] : []),
    ...CORE_SOUND,
    ...r.instruments,
    `${r.bpm} BPM`,
    "clear happy lead vocal",
  ];
}
