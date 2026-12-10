# Llámame

Learn Spanish one phone call at a time. Pick a contact, answer the call, and
talk your way through a real situation — ordering coffee, calming your
grandmother, booking a doctor's appointment.

No build step and no server: open `index.html` over HTTP(S), or serve the folder
with `python3 -m http.server`.

## How it works

- **Contacts grid → call.** Six characters, two calls each. Later contacts
  unlock as you level up.
- **Speak, tap or type.** Characters talk using the browser's Spanish voice.
  Where speech recognition exists (Chrome, Edge, Safari) you answer out loud;
  otherwise tap or type a reply.
- **Three hint levels.** See the Spanish reply, see only the English meaning, or
  get no help at all.
- **Reviews happen inside calls.** Phrases you have said come back mid-call when
  they are due, on a spaced-repetition schedule. You can also review on demand.
- **Recap after every call.** XP, talk time, and each line you said with audio.
- **Installable and offline.** It is a PWA; progress lives in `localStorage` on
  the device. There are no accounts and nothing is uploaded.

## Routes

`#/` contacts · `#/call/:id` incoming call · `#/recap/:id` last recap ·
`#/review/session` review · `#/lucia` phrasebook and tips · `#/profile` ·
`#/install`

## Files

`data.js` holds the contacts and call scripts — add a call by appending to
`CALLS`. `app.js` is the app, `styles.css` the look, `sw.js` the offline cache
(bump `CACHE` when you change files).
