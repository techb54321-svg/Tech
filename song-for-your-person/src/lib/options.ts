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
