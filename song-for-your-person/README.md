# 🎶 Song for Your Person

A web app that writes and produces a short, catchy, personalised song for someone.
The customer fills in a friendly form, sees the lyrics **free**, can tweak and
rewrite them up to 3 times, pays **A$9.99** (Stripe), and gets a ~60 second song
with a player, download button and a shareable link.

- **Lyrics:** Anthropic Claude (`claude-sonnet-5-5`)
- **Music:** ElevenLabs Music API (`music_v2_5`, lyrics sent section by section)
- **Payments:** Stripe Checkout + webhook (the song is only made after Stripe confirms payment)
- **Storage:** SQLite (built into Node.js) + song files on disk, in the `data/` folder

Every service has a **fake test mode**. Leave its API key empty and the app uses
fake responses, so you can click through the whole flow for free.

---

## ▶️ Try it in your browser (no install)

1. Open this link while signed in to GitHub:
   https://codespaces.new/techb54321-svg/Tech?ref=claude/lucid-cray-q2j0pc&devcontainer_path=.devcontainer/song-for-your-person/devcontainer.json
2. Click **Create codespace** and wait 2–3 minutes while it sets up.
3. The app starts on its own and opens in a new tab. If it doesn't, open the **Ports** tab
   at the bottom and click the globe icon next to port 3000.
4. When you're done, stop the codespace at https://github.com/codespaces so it doesn't use
   up your free monthly hours.

## ✅ Checklist: run it on your computer

1. **Install Node.js 22 or newer** from https://nodejs.org (pick the "LTS" version).
2. Open a terminal in this folder (`song-for-your-person`).
3. Install the app's building blocks (only needed once):
   ```bash
   npm install
   ```
4. Create your settings file by copying the example:
   ```bash
   cp .env.example .env.local
   ```
5. Start the app:
   ```bash
   npm run dev
   ```
6. Open http://localhost:3000. A yellow **Test mode** strip at the top shows which services are fake.
7. Click through: fill the form → see lyrics → rewrite → pay on the pretend checkout → hear the test jingle → open the share link.

## ✅ Checklist: switch on the real services (one at a time)

Edit `.env.local`, then stop the app (Ctrl+C) and run `npm run dev` again after each change.

**1. Real lyrics (Anthropic)**
- [ ] Create an account at https://console.anthropic.com and add some credit.
- [ ] Create an API key and paste it after `ANTHROPIC_API_KEY=`.
- [ ] Restart. "lyrics" disappears from the test-mode strip. Make a song and check the lyrics.
- Cost: a few cents or less per lyric draft.

**2. Real music (ElevenLabs)**
- [ ] Get an ElevenLabs plan that includes the **Music API** (https://elevenlabs.io → Developers).
- [ ] Create an API key and paste it after `ELEVENLABS_API_KEY=`.
- [ ] Restart. Songs now take about 1–2 minutes and come back as MP3s.
- Check ElevenLabs' pricing for the cost of a 60-second song, so your A$9.99 covers it.

**3. Real payments (Stripe), in test mode first**
- [ ] Create a Stripe account. Keep the dashboard in **Test mode** (toggle at the top).
- [ ] Developers → API keys → copy the **Secret key** (`sk_test_…`) into `STRIPE_SECRET_KEY=`.
- [ ] Install the Stripe CLI (https://docs.stripe.com/stripe-cli) and run:
  ```bash
  stripe login
  ```
  ```bash
  stripe listen --forward-to localhost:3000/api/stripe/webhook
  ```
  It prints a `whsec_…` secret: put it in `STRIPE_WEBHOOK_SECRET=`. Keep that window open while testing.
- [ ] Restart the app. Pay with the test card `4242 4242 4242 4242`, any future date, any CVC.
- [ ] The song starts only after the webhook arrives. You'll see it in the `stripe listen` window.

---

## ✅ Checklist: put it online

The app saves its database and song files to a disk folder (`data/`), so it needs a
host with a **permanent disk**. The simplest choice is **Railway** (Render works the same way).

**Railway (recommended for this version)**
1. [ ] Push this code to GitHub (it's already in your repo).
2. [ ] At https://railway.app → New Project → Deploy from GitHub repo → pick this repo.
   In the service **Settings**, set **Root Directory** to `song-for-your-person`.
3. [ ] **Add a Volume** to the service, mounted at `/data`.
4. [ ] **Variables:** add `ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY`, `STRIPE_SECRET_KEY`,
   `DATA_DIR=/data`, and `SITE_URL=https://<your-app>.up.railway.app` (your real address).
5. [ ] Networking → Generate Domain (or connect your own domain).
6. [ ] In Stripe → Developers → **Webhooks** → Add endpoint:
   `https://<your-address>/api/stripe/webhook`, events `checkout.session.completed` and
   `checkout.session.async_payment_succeeded`. Copy its signing secret (`whsec_…`) into
   `STRIPE_WEBHOOK_SECRET` on Railway and redeploy.
7. [ ] Buy a song yourself with a test card. When it all works, switch Stripe to **Live mode**,
   swap in the live secret key and live webhook secret, and you're open for business.

**What about Vercel?** Vercel doesn't keep files between requests, so the SQLite
database and saved songs would disappear. To use Vercel, the storage needs to move
to **Supabase** (database and file storage). Only `src/lib/db.ts` and
`src/lib/storage.ts` would change.

On a live site, a missing API key shows an error instead of quietly giving away fake
songs. (`ALLOW_FAKE_SERVICES=true` overrides this, for private demos only.)

---

## How it works (plain-language tour)

| Step | What happens | Where in the code |
|---|---|---|
| 1. Form | The customer's answers are checked (lengths, valid choices). | `src/components/SongForm.tsx`, `src/lib/types.ts` |
| 2. Safety | A quick word check, then Claude itself checks for mean, rude, sexual, bullying or "copy a famous song/artist" requests and replies with a friendly message. | `src/lib/safety.ts`, `src/lib/prompts.ts` |
| 3. Lyrics | Claude writes Chorus → Verse → Chorus → Verse → Chorus in a fixed format, following the lyric rules. Up to 3 rewrites, counted on the server. | `src/lib/lyrics.ts`, `src/lib/prompts.ts` |
| 4. Pay | Stripe Checkout for A$9.99. | `src/lib/payments.ts` |
| 5. Webhook | Stripe tells the server "paid". The server checks the signature, marks the order paid (only once), then makes the song in the background. | `src/app/api/stripe/webhook/route.ts`, `src/lib/fulfil.ts` |
| 6. Music | Each section is sent to ElevenLabs with its lyrics, a length (adding up to ~60s) and style tags (genre, mood, instruments, tempo). | `src/lib/music.ts`, `src/lib/prompts.ts` |
| 7. Ready | Player, lyrics, download and a share link (`/s/…`). If making the song fails, the customer can retry for free (up to 3 tries). | `src/components/OrderView.tsx`, `src/components/SongPlayer.tsx` |

**Change the wording or style:** the lyric rules and the music style recipes (instruments, tempo per style) are all in `src/lib/prompts.ts`.

**Keys stay secret:** they're only read on the server (`src/lib/config.ts`) and never sent to the browser.

**Good to know**
- Order links (`/order/…`) and share links (`/s/…`) use long random codes, so nobody can guess them.
- There's a simple limit of 20 lyric drafts per hour per visitor, to protect your AI bill.
- The terminal may show "SQLite is an experimental feature". That's just Node.js being cautious; it's safe to ignore.
- Back up the `data/` folder (or the Railway volume): it holds every order and song.
