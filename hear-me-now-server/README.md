# Hear Me Now conversation server

A small Cloudflare Worker that plays the character in a live practice call. The
app sends the language, character, scene and the conversation so far; the server
asks Claude for the character's next line and returns it with a translation, a
gentle correction of what the learner said, and two ideas for what to say next.

Without this server the app still works: every call follows its built-in script.

## Turning it on

1. In the repository, open **Settings → Secrets and variables → Actions** and add:
   - `CLOUDFLARE_API_TOKEN` — a Cloudflare token with the "Edit Cloudflare Workers" template
   - `CLOUDFLARE_ACCOUNT_ID` — from the Cloudflare dashboard
   - `ANTHROPIC_API_KEY` — from the Claude Console
2. Run the **Deploy Hear Me Now conversation server** workflow (Actions tab → Run workflow).
   Its summary shows the server address, like `https://hear-me-now.your-name.workers.dev`.
3. Put that address in `hear-me-now/config.js` as `chatUrl` and push. The app's
   deploy picks it up, and calls show "Live conversation".

Optional: add an `ELEVENLABS_API_KEY` repository secret and run the workflow again
to have characters speak with ElevenLabs studio voices. Voices are stock ones by
default; set the `VOICES` variable in `wrangler.toml` to use others.

The keys never reach the browser; they are stored as Worker secrets.

## Cost and limits

Each learner turn is one short model request (about seven per call). The
`MAX_TURNS_PER_HOUR` variable in `wrangler.toml` caps requests per visitor, and
only pages listed in `ALLOWED_ORIGINS` (plus localhost) may use the server. Set a
spend limit in the Claude Console as the firm ceiling.

## API

- `GET /health` → `{ ok, configured }`
- `POST /lesson` `{ language, title, goal }` → `{ phrases }` (six key phrases)
- `POST /word` `{ language, word, sentence }` → `{ meaning, base, note }`
- `POST /coach` `{ language, level, history }` → `{ wins, focus, tip, drill, remember }`
- `POST /hear?l=<lang code>` with a short audio recording as the body → `{ text }` (needs the ElevenLabs key; not stored)
- `GET /speak?l=<lang code>&g=<f|m>&t=<text>` → audio (needs the ElevenLabs key; cached)
- `POST /chat` with `{ language, character, city, gender, scene, learner, level, maxTurns, last, history: [{ role: "assistant" | "user", text }] }`
  → `{ reply, you, note, suggestions, done }`, where `reply`, `you` and each suggestion are `{ text, romanization, translation }`.

## Local testing

    npm install
    npx wrangler dev        # put ANTHROPIC_API_KEY in a .dev.vars file (not committed)
