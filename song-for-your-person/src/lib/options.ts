// The choices shown on the form. Kept in one place so the form, the
// server-side checks and the music prompt all agree.

export const OCCASIONS = [
  "Birthday",
  "New job",
  "Wedding",
  "Retirement",
  "Thank you",
  "Just because",
  "Other",
] as const;

export const RELATIONSHIPS = [
  "Friend",
  "Partner",
  "Parent",
  "Child",
  "Sibling",
  "Grandparent",
  "Colleague",
  "Boss",
  "Teacher",
  "Other",
] as const;

export const STYLES = [
  "Pop",
  "Reggae",
  "Country",
  "Rock",
  "R&B",
  "Lullaby",
  "Folk",
  "Disco",
] as const;

export type Occasion = (typeof OCCASIONS)[number];
export type Relationship = (typeof RELATIONSHIPS)[number];
export type MusicStyle = (typeof STYLES)[number];

export const STYLE_EMOJI: Record<MusicStyle, string> = {
  Pop: "🎤",
  Reggae: "🌴",
  Country: "🤠",
  Rock: "🎸",
  "R&B": "💜",
  Lullaby: "🌙",
  Folk: "🪕",
  Disco: "🪩",
};

export const OCCASION_EMOJI: Record<Occasion, string> = {
  Birthday: "🎂",
  "New job": "💼",
  Wedding: "💍",
  Retirement: "🏖️",
  "Thank you": "🙏",
  "Just because": "💛",
  Other: "✨",
};

/** How many times the customer may regenerate lyrics after the first draft. */
export const MAX_REGENERATIONS = 3;

/** Price shown in the UI. The real charge is set in src/lib/payments.ts. */
export const PRICE_LABEL = "A$9.99";
export const PRICE_CENTS = 999;
export const CURRENCY = "aud";

/** One-line descriptions shown on the style cards. */
export const STYLE_BLURB: Record<MusicStyle, string> = {
  Pop: "Bright, shiny, made for dancing",
  Reggae: "Sunny, laid-back island bounce",
  Country: "Twangy, warm, foot-tapping",
  Rock: "Big guitars, big energy",
  "R&B": "Smooth, groovy and sweet",
  Lullaby: "Soft, gentle and cosy",
  Folk: "Acoustic, stompy, heartfelt",
  Disco: "Glitterball groove, all night",
};

/** Colour pair (from → to) for each style's cover art. */
export const STYLE_COLOURS: Record<MusicStyle, [string, string]> = {
  Pop: ["#ff5fa2", "#ffb86b"],
  Reggae: ["#2ec4a6", "#ffd23f"],
  Country: ["#e0803b", "#f6d186"],
  Rock: ["#3a2a5e", "#e8457c"],
  "R&B": ["#7b5cd6", "#ff7eb6"],
  Lullaby: ["#8ab6f9", "#d9c8ff"],
  Folk: ["#6aa84f", "#f3c969"],
  Disco: ["#b44bff", "#4d9de0"],
};

/** Tap-to-add ideas for the "things they love" box. */
export const DETAIL_IDEAS = [
  "Their favourite food is…",
  "They always…",
  "Their hobby is…",
  "An inside joke:",
  "They're the best at…",
  "Their pet is called…",
];
