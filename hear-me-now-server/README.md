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

The key never reaches the browser; it is stored as a Worker secret.

## Cost and limits

Each learner turn is one short model request (about seven per call). The
`MAX_TURNS_PER_HOUR` variable in `wrangler.toml` caps requests per visitor, and
only pages listed in `ALLOWED_ORIGINS` (plus localhost) may use the server. Set a
spend limit in the Claude Console as the firm ceiling.

## API

- `GET /health` → `{ ok, configured }`
- `POST /chat` with `{ language, character, city, gender, scene, learner, level, maxTurns, last, history: [{ role: "assistant" | "user", text }] }`
  → `{ reply, you, note, suggestions, done }`, where `reply`, `you` and each suggestion are `{ text, romanization, translation }`.

## Local testing

    npm install
    npx wrangler dev        # put ANTHROPIC_API_KEY in a .dev.vars file (not committed)
