// Reads settings from environment variables (the .env.local file).
// Every secret stays on the server: none of these are prefixed with
// NEXT_PUBLIC_, so Next.js never sends them to the browser.
import "server-only";
import path from "node:path";

function env(name: string): string | undefined {
  const v = process.env[name]?.trim();
  return v ? v : undefined;
}

export const config = {
  anthropicKey: env("ANTHROPIC_API_KEY"),
  anthropicModel: env("ANTHROPIC_MODEL") ?? "claude-sonnet-5-5",
  elevenLabsKey: env("ELEVENLABS_API_KEY"),
  elevenLabsModel: env("ELEVENLABS_MUSIC_MODEL") ?? "music_v2_5",
  stripeSecretKey: env("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: env("STRIPE_WEBHOOK_SECRET"),
  /** Public address of the site, e.g. https://songforyourperson.com */
  siteUrl: env("SITE_URL"),
  dataDir: path.resolve(/*turbopackIgnore: true*/ process.cwd(), env("DATA_DIR") ?? "data"),
  allowFakeInProduction: env("ALLOW_FAKE_SERVICES") === "true",
};

/** Which services are running for real vs. in "fake" test mode. */
export function serviceModes() {
  return {
    lyrics: config.anthropicKey ? "real" : "fake",
    music: config.elevenLabsKey ? "real" : "fake",
    payments: config.stripeSecretKey ? "real" : "fake",
  } as const;
}

/**
 * Safety net: on a live site, a missing key must not silently switch to
 * free fake songs. Fake mode is only allowed in development, or when
 * ALLOW_FAKE_SERVICES=true is set on purpose (e.g. a private demo).
 */
export function assertFakeAllowed(service: string) {
  if (process.env.NODE_ENV === "production" && !config.allowFakeInProduction) {
    throw new Error(
      `${service} is not configured. Add its API key to the environment ` +
        `(or set ALLOW_FAKE_SERVICES=true for a private demo).`,
    );
  }
}
