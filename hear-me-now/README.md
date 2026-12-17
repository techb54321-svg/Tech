# Hear Me Now

Talk like a local, two minutes a day. A character rings you, you pick up, chat
through a short real-life scene, and hang up.

No build step and no server: serve the folder (`python3 -m http.server`) and
open `index.html`.

## What it does

- **Nine languages, two characters each.** Spanish, French, Japanese, Italian,
  German, Hindi, Portuguese, Arabic and Swedish — a woman and a man per
  language, so the voice can match the face. Characters are drawn portraits
  that blink and move their mouths while they talk.
- **Voices follow the face.** Browsers do not report a voice's gender, so the
  app recognises common voices by name, picks the character the device has a
  matching voice for, and otherwise shifts the pitch. The Stats page lets you
  choose the exact voice.
- **Built for beginners.** A "First words" lesson in every language, a warm-up
  page to hear every phrase before the phone rings, a button to hear a reply
  before you say it, and word-by-word feedback on what was heard.
- **Five scenes each.** First words, order a coffee, make a new friend,
  introduce yourself at work, tell a fun story.
- **They call you.** Every call starts with a ringing screen. A next call is
  scheduled for tomorrow (you can change the time) and rings when it is due and
  the app is open.
- **Speak, tap or type.** Characters talk with the browser's voice for that
  language. Where speech recognition exists (Chrome, Edge, Safari) you answer
  out loud; otherwise tap or type.
- **Three help levels.** Guided (see the replies), Meaning (English only, reveal
  if stuck), Immersion (no hints). Japanese, Hindi and Arabic show a
  romanisation under every line.
- **Reviews inside calls.** Phrases you have said come back mid-call when due,
  on a spaced-repetition schedule, and can also be reviewed on demand.
- **Recap, streak, daily goal, XP.** Every call ends with what you said, with
  audio. Stats track streak, phrases spoken today and progress per language.
- **Installable and offline.** Progress lives in `localStorage` on the device.
  No accounts; nothing is uploaded.

## Limits

Calls follow a script (two accepted replies per turn) unless a conversation
server is set in `config.js` (see `../hear-me-now-server`). With one, every scene
except First words becomes a live conversation: the character answers whatever
the learner says, shows a polished version of their sentence with a one-line
note, and offers two ideas for what to say next. If the server cannot be
reached, the call falls back to the script. In live calls the text of the
conversation is sent to that server; nothing else leaves the device.

Lessons follow a course (`COURSE` in `data.js`): five units of three lessons,
each unlocking the next. Five lessons are scripted; the other ten are live-only
and need the conversation server, which also writes their key phrases (cached on
the device), explains any tapped word, and writes coach notes with a short
drill after each live call. Every lesson has a phrase page and a listening quiz.
If the server has an ElevenLabs key, lines are spoken by studio voices;
otherwise the phone's own voices are used.

Spoken replies get a green / yellow / red score and, where the phone can record
while it listens, a "▶ You" button to hear yourself back. The score measures how
much of the right sentence the phone's speech recogniser heard (blended with its
confidence when the browser reports one); it is a guide to being understood, not
a phoneme-level pronunciation test. A red score starts a short say-it-again
drill. When the server has an ElevenLabs key, each spoken reply is recorded and sent
to the server to be transcribed (phones cannot reliably record and recognise at
once); otherwise the browser's own speech recognition is used.

Reminders only fire while the app is open. The Hindi and Arabic scripts
have not been checked by a native speaker.

## Routes

`#/` home · `#/prep/:lang-:scene` warm-up · `#/call/:lang-:scene` incoming call · `#/recap/:lang-:scene` ·
`#/review/session` · `#/phrases` · `#/profile` · `#/install`

## Files

`data.js` holds languages, characters and scripts (add a language by appending
to `LANGS`). `app.js` is the app, `styles.css` the look, `sw.js` the offline
cache (bump `CACHE` when you change files).

## December 2026 update

- **A real call screen.** The caller's portrait is now big and in the middle, with rings that pulse while they talk, a green glow while you speak, and a line underneath that says what is happening ("Sofía is speaking…", "Your turn", "Listening…").
- **Missed calls and voicemail.** If the daily call time passes while the app is closed, you find a missed call waiting, with a short voicemail in the language (and its translation). Tap Call back to start the call.
- **Calls stay at the time you chose.** Before, the reminder time crept later after every call. Now it stays at your chosen time each day.
- **A welcome for new people.** Pick a language, your name, how much you know and a daily time, then the character rings straight away.
- **This week and Recent calls.** Home shows a seven-day chart of how much you spoke; Stats shows a call log, like a phone's.
- **Works as a Claude page.** When opened inside Claude, the conversation, word look-ups and coach notes come from Claude (claude-brain.js), voices fall back to Claude's voice, and pop-up boxes are replaced by in-page ones.
