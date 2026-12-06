# Hey Body Studio (demo)

A clickable demo for pitching to paediatricians and investors. A clinician chooses approved
scenes from a library, like picking ingredients for a recipe, and Hey Body turns them into a
personalised explainer video for the child, in the style of the *Hey Heart, Why Do You Beat?*
book, plus a plain-English summary for the parent. Made for children aged 3 to 10: the video
speaks to the child, the summary speaks to the parent.

Hey Body does not record, listen to or read the consult, and no AI chooses the scenes. It only
adds the child's name, the doctor's name, the age version and the language. The wording is the
signed-off wording: the clinician chooses scenes and questions, but can't change a line by hand.

Two videos can be chosen: **Heart · Innocent murmur** (Heart narrates) and **Lungs · Asthma and
using a spacer** (Lungs narrates, with Leo, a boy, as the child in the film). The asthma video is a
**draft for clinical review**, marked so wherever it shows (see "The asthma video" below).

**Everything runs in the browser.** No patient data is stored or sent. The only things kept, in
the browser's `localStorage`, are the clinician's name (`heybody.clinician`), saved recipes
(`heybody.recipes.v1`) and which recipe was used last (`heybody.lastRecipe`, which is also how the
studio knows which video to tick next time). None of them holds anything about a child.

## The flow

**Choose, then name, age, tap.** The first screen is one card with two steps. The clinician
first chooses a video from the content library, then personalises it: types the child's first
name, taps the age and taps **Approve**. That tap is the sign-off and shows the QR code straight
away: there is no build step, waiting screen or tick box. The video used last in this browser is
already ticked, so for a typical family the clinician goes straight to the name. The first time on
a device the clinician taps the video once and types their own name once.

1. **New video** (`#choose`; old `#consult` links open it). The child's details open **blank** for
   every family.

   **Step 1 · Choose from the library.**
   - One tile per approved video: its picture, its name ("Innocent murmur") and a line saying
     what is in it ("Standard recipe · 13 scenes · about 2½ min"; the count and length follow the
     age, language and names). Saved recipes are tiles too, and say how they differ from the
     standard one ("Your recipe · 14 scenes · about 2½ min · + Keep running and playing, just like
     always"). The video used last in this browser is ticked. On a new device, or if the browser
     blocks storage, nothing is ticked, the cursor starts on the first tile, and one tap chooses it
     and moves the cursor to the name box (inside the same tap, which is what lets a tablet or
     phone open its keyboard; not yet confirmed on a real iPad or iPhone). Tapping another tile
     switches to it and says so ("Using …"); tapping the ticked one again leaves the scenes as they
     are (after a demo, which ticks the standard video without remembering it, that tap remembers
     it). With the keyboard, the arrow keys move between tiles and choose, and
     Enter chooses and moves on to the name.
   - On wide screens a row of small scene pictures under the tiles shows the ticked video's
     scenes in order (pictures only: it never shows a name).
   - **Change scenes or questions · optional** (folded away, shown once a video is ticked):
     optional scenes (core scenes are listed, locked, in a closed "Always in the video"
     section), the questions answered for the grown-ups, and saving or deleting a recipe.
     **Done changing scenes** closes it and moves to whatever is still missing. If the ticks
     differ from the tile's recipe, the tile says "· changed".
   - **"7 more topics on the way · About the scenes · Print QR cards"**: one line, so the topics that can't be
     chosen yet don't sit in the clinician's way. Their names and sign-off state are under **About
     the scenes**.
   - **The sign-off pill** next to the step's heading ("✓ Approved script v1.0 · sample
     sign-off") opens the topic's sign-off details.

   **Step 2 · Personalise** (the heading also names the ticked video, "· Innocent murmur video",
   or a saved recipe's name, for when step 1 has scrolled off a small screen):
   - **Child's first name**, **Grown-up's name (optional)** (blank means the page says "the
     family"), **Age** (one tap on 3 to 10; digits on the keyboard work too) and **Language**
     (English, Mandarin, Arabic, Vietnamese; the translations are marked as drafts).
   - Typing an age: 3 to 9 pick that age, and "1" waits a moment for a second digit, so "10" picks
     10. Anything else (0, 1, 2, 11 and up) leaves the age as it was and says "Hey Body videos are
     for ages 3 to 10." (Before, "11" quietly picked 10 and "2" did nothing.) A "1" left waiting is
     forgotten as soon as another key is pressed or the screen is tapped, so the message never
     arrives after a valid age has been chosen. Holding Shift (or Caps Lock, Alt Gr) between the
     two digits doesn't count as another key, so "10" also works on a French (AZERTY) keyboard,
     where the digits are typed with Shift.
   - On a phone, while the name is typed, the page scrolls just enough that the age row sits above
     the on-screen keyboard (under the name box, never past its label), so the age can be tapped
     without closing the keyboard first. Tested with a simulated keyboard, not yet on a real phone.
   - **Try a sample child** (or the link `#choose:sample`) fills in the demo sample: Mia, age 5,
     English, and "Dr Sarah" only if no clinician name is set yet. Sample values are marked
     "Sample" on screen and are never stored. Typing a different name leaves the sample, and
     clears the sample's age and clinician name. A name needs at least one letter ("123" is
     refused with "Use letters for the child's first name.").
   - **Your name, as families will see it** appears only when no clinician name is set. It is
     remembered in this browser (`heybody.clinician`) so it is asked for once; if the browser
     blocks storage, the note under the box says so. **Not Dr Sarah?** under the approve button
     opens the name box on a shared computer with the old name selected, so typing replaces it,
     and **Forget my name in this browser** removes it.
     Until a clinician name is in, summary text shows the gap as "[your name]".

   **You're approving, and Approve:**
   - **You're approving** (the read-back next to the approve button) says, in words, exactly what
     the tap will send: "Mia's heart video · about 2½ min · plus a summary for the grown-ups",
     the library content and its version ("Heart · Innocent murmur v1.0", marked "Sample
     sign-off" while the sign-off details are samples, and "Draft script: needs clinical review"
     for the asthma video), the age version, the language and the voice ("Heart's own voice",
     "Lungs' own voice", or for example "computer voice for 3 of 13 lines (3 say other names)":
     each reason is counted), and
     what differs from the recipe (for example "+ Keep playing"), or
     "✓ Standard recipe, no changes". It quotes the parent summary's "What to do" line, has
     **Read the whole summary** (shows the summary exactly as the family will read it, in the same order, and hides
     the "What to do" quote above it meanwhile, so a short screen has room for the summary; for a
     translation it shows the English version to check, with a switch to the translated text, and
     says when the translation also has the fever sentence that the English has only with the
     fever scene), **▶ Watch the video** and **See every line** (both shown once the
     clinician's name is in). A long "What to do" (the asthma one) is quoted up to its first
     sentences, with "…"; **Read the whole summary** shows all of it. Before a video is chosen it says "Choose a video from the library to
     see exactly what the family gets."
   - **Approve** (Enter on the button) says whose name goes on the page ("Approve as Dr Sarah ·
     show QR code"). It stays greyed until a video is chosen, the name, age and clinician name are
     in, the topic is approved and at least one scene is chosen.
     Tapping it while greyed says what is missing and moves to it ("Choose a video from the
     library first." moves to the tiles). Pressing Enter in a box moves to the next missing
     thing; it never approves. On a phone the pinned approve row also names the video
     ("Mia, 5 · Innocent murmur · English", or the saved recipe's name). That line never wraps
     or spills sideways: the video's name is shortened with "…" first (a few letters of it always
     show), then the language and grown-up, then the child's name. The age always shows.
2. **The hand-over** (a full-screen card, "↻ Turn the screen to the family"): the child's buddy
   and "Mia's heart video" on one side, the QR code on the other ("Grown-ups: point your phone
   camera here", with a wordless picture of a phone camera pointing at a code, for families who
   don't read English), with a one-line recap of what was approved. The child can pick a different
   video buddy there: it changes the buddy only, keeps the approval and redraws the code.
   **No phone camera? Play it on this screen** opens the family page on this screen. Along the
   bottom: **← Change something** (back to the card, with the details kept; approval is cleared
   only if something is changed; on the card, with a mouse or keyboard, the cursor goes into the
   name box with the name selected, because a typo is the usual reason; on a touch screen it
   doesn't, so the keyboard doesn't pop up; from the storyboard or the preview, the cursor goes
   back to that page's approve button, as before), **Copy for notes** (below), **Copy link** (if the browser won't copy,
   the link appears in a box with "Select the link and copy it") and **Done · next family**.
   Escape, or the browser's Back (an iPad edge-swipe), also goes back to
   the card, which then says "Mia's code has been shown" with **Show it again** and
   **Done · next family**. On an iPhone SE the six buddies fit in one row and **Play it on this
   screen** shows without scrolling; held sideways, the buddies are two rows of three and the
   buttons fit in one row.

   **Copy for notes** copies one line to paste into the clinic notes or letter, for example:
   "6 Dec 2026: Hey Body personalised video and written summary for the family. Heart · Innocent
   murmur v1.0 (SAMPLE sign-off, not for real use), ages 5–7 version, English, standard recipe, no
   changes. The summary includes when to get help. Approved by Dr Sarah." It never has the
   child's name, the grown-up's name, the age or the link (the notes already say who the patient
   is), and says "(Demo with the sample child.)" for the demo. A translation is named with "draft
   translation (not yet certified)", a saved recipe by its name, and changes are listed as on the
   read-back. If the browser won't copy, the line appears in a box to copy by hand. The button is
   hidden on phones (upright or held sideways, whatever their width), where nobody writes notes.
   A short browser window on a desktop or laptop (one with a mouse) keeps it, unless the window
   is also narrower than 640 pixels, where four buttons don't fit in one row.
3. **Done · next family** clears everything about the child: name, grown-up, age, language (back
   to English), buddy and approval. The chosen video stays ticked (it is not about a
   child); its scenes and questions go back to its recipe, the scene list folds away, and the card
   goes back to the top with the cursor in the name box. The hidden storyboard,
   summary, preview and hand-over are emptied too. For 15 seconds a message offers **Show Mia's code again**, in case the parent
   hadn't scanned it; only the link is held in memory for those 15 seconds, and the offer goes as
   soon as the next child's details are typed or tapped, so it can never be shown to the next
   family. **Start again** (the link next to the name) clears the card without showing a code.

   **On a shared iPad or computer, it clears itself.** If nobody touches the screen for 3 minutes
   while the QR code is up, or for 5 minutes while a child's details are on the card (or on the
   storyboard or preview), or the tab or app is in the background for 5 minutes, Hey Body clears
   everything about the child, as **Done** does, and says "Cleared after 5 minutes without use.
   Nothing about the child was kept." That message stays until the next touch, so the next
   clinician sees why the card is blank. It never clears while the video is playing on the
   clinic's screen, or on a family's own page. A quiz question waiting for a tap doesn't count as
   playing: if nobody answers for 5 minutes, the screen clears. Only the time of the last touch is kept, in memory.
4. **See every line** (`#review`, optional, from the read-back's **See every line** link): the
   storyboard. It opens once a video is chosen and the child's name, age and the clinician's name
   are in, so it never shows stand-in names; before that its address goes back to what is missing.
   Every line is shown with its picture, as the child will hear it, and the parent summary as the
   family will read it. **The wording can't be changed here**: it is the signed-off wording, so no
   free text is typed and nothing unreviewed reaches a family. The clinician can switch optional
   scenes, change the language or buddy, watch the video and approve from there. The age is shown,
   not changed, here (it is set on the card). Any change is listed on the card's read-back before
   approving. Family links made before this change that carry hand-edited wording open with the
   signed-off wording, marked "not yet approved".
5. **Watch the video** (`#family` in the clinician's browser): the family page as the parent will
   see it, with a bar on top to go back to the card or approve. Like the storyboard, it needs the
   names and the age first. With the teach-back scene in, the
   page starts with "Did Mia teach you?": the three things from the film as tick boxes for the
   parent. The ticks stay in that page; nothing is sent anywhere.
6. **About the scenes** (`#library`): every topic, approved or on the way, with its sign-off
   details. Each topic that can be chosen has a **Use this video** button, which ticks it in the
   library and goes back to the card with the cursor in the name box, **Copy a link to this
   video** and **Print QR cards** (below).
   Topics on the way are shown muted, with no buttons. If the browser won't copy, the link
   appears in a box under the button, selected, to copy by hand (one box, however many times the
   button is pressed).

   **A link for each video.** `#choose:heart-murmur` (or `#choose:lungs-asthma`) opens Hey Body with that video already
   ticked and the cursor in the name box, even on a device that has never used it. It's for a
   bookmark, an iPad's home screen (the page has a home-screen icon: Heart, from the celebration
   scene) or the intranet page next to the paper leaflet. It doesn't replace a saved recipe of the
   same topic that is already ticked, and does nothing while a child's name is on the card. A
   topic that isn't approved, or doesn't exist, is ignored.

Reloading the page, or coming back to it, starts blank (and says why): details about a
child are never kept. (The family's own page keeps its place on reload, as it always has.) If a
family's link is opened in the studio's own tab, going Back to the studio reloads it blank, so the
link's details never land on the card. The browser's Back and Forward never bring up a "what's
missing" message; only a tap does.

A double tap counts as one tap. When Approve, **← Change something**, **Done**, a library tile or
**Use this video** changes what is under the finger, a second tap in the same spot straight away does nothing (it would otherwise copy
the link, reopen the code or open the sign-off details). Keyboard presses are never held back.

On wide screens (900px and up) the card has two columns: step 1 above step 2 on the left, and the
read-back with the approve button on the right, kept on screen while scrolling. On narrower
screens it is one column (library, then the boxes, then the read-back) and the approve row stays
at the bottom of the screen, also while the scene list is open. On a short screen the card is
scrolled just far enough, when it opens and after **Done**, that the name box and the age row are
both in view above the approve row. After a reload it scrolls no further than keeps the note
saying why the card is blank in view, and after going Back from a family's link it stays at the
top (so Forward opens that page at its top).

The standard recipe gives the standard film: the original 12 scenes, in the same order and with
the same recorded voices, plus the teach-back scene before goodnight (13 scenes). Heart's own
(recorded) voice is used for English, for unedited lines and for the names it was recorded with (Mia, Dr
Sarah); anything else uses the computer voice, and the read-back says so.

7. **Print a take-home sheet** (on the family page, for the family and for the clinician's
   preview): a printed page in the family's language with the child's facts, the parent summary,
   the chosen questions and a code to watch the video again (on the clinician's preview, the code
   appears once the video is approved). The browser's own Print gives the same sheet. It is built
   from what is on the page when printing, and lives only there. The murmur's sheet is one A4
   page; the asthma sheet is two, with **Asthma first aid** first.

## QR cards

For a busy clinic, a clinician can approve a topic's standard video once and print a sheet of 8
cards to hand out like a leaflet (**Print QR cards** on the library, and under step 1). The dialog
says what the card opens, takes the clinician's name, and **Approve and print 8 cards** (or
**Approve and copy the link**). The card's code (`#card:<code>`) holds only the doctor's name, the
topic, the day and a fingerprint of the words: nothing about any child. The family scans it, types
the child's first name and age, and picks a buddy, on their own phone; that stays in the open page
only (never in the link, never stored), so scanning again asks again (**Change name or age** on
the page). If the approved wording changes later, old cards open marked "not yet approved". Cards
for the asthma video carry the draft marking everywhere: a warning in the dialog, "Demo only: draft
script, not yet clinically reviewed" on each printed card (in red under the code, so the card's
text fits for any clinician name) and in the sheet's footer, and "Demo:
draft script, not yet clinically reviewed" under the approval line on the family's phone.

## The asthma video (draft for clinical review)

**Lungs · Asthma and using a spacer v0.1 draft** (its library tile says "Asthma"). Lungs, a felt pair of lungs in a blue beanie,
explains asthma to Leo (brown skin, curly black hair, striped T-shirt, red sneakers): the
breathing tubes, a flare-up (tight, swollen, sticky tubes, "like breathing through a thin
straw"), the signs, telling a grown-up straight away, the blue or grey reliever puffer, the
spacer step by step (cap off, shake, puffer in, mouthpiece or mask, one puff, 4 breaths, shake
again before each puff, cap back on), sitting up tall, kind ambulance helpers, and that children
with asthma can run and play. Optional scenes: mouthpiece, mask, slow-breath technique (ages 5 and
up), spacer cleaning, asthma first aid 4x4x4 (5 and up), triggers, smoke, allergies,
thunderstorm asthma (5 and up), preventer and rinsing, sport, reliever before sport, action plan
and check-ups. 33 scenes; the standard video is the 13 core scenes, the quiz and badge, plus
triggers, action plan, check-ups and the teach-back card (19 scenes, about 4 minutes).

- **Australian guidance**: National Asthma Council asthma first aid (4 separate puffs, 4
  breaths each, wait 4 minutes, 4 more, then Triple Zero), Asthma Australia, the Royal Children's
  Hospital and the Sydney Children's Hospitals Network. "Puffer", "spacer", "Triple Zero (000)".
  Ages 3–4 hear "your grown-up will call an ambulance" instead.
- **Parent summary**: what asthma is, what to do (action plan, reliever with spacer, preventer,
  priming, smoke-free home, check-ups) and **Asthma first aid** (the heading this topic uses for
  "Get help if"), which comes first on the family page and the take-home sheet. Five questions
  for the grown-ups can be ticked (three are in the standard recipe).
- **Film**: 16 animated felt clips (the spacer scene cuts to a second clip as the puffer goes into
  the spacer, and the second-puff scene as the cap goes back on: each age's and language's wording
  has its own cue words for this, in the scene's `cuts`, so the cut lands on that step whichever
  version plays) and 12 still scenes with a slow zoom, for the optional scenes. Clip
  files are `scenes/a-*.mp4/.webm` with `.jpg` posters; `scenes/a-lungs.jpg` is Lungs on the
  title and quiz cards, and `scenes/a-tile.jpg` the library picture. One small flaw: in the
  second-puff scene's last clip the cap lands on the spacer's mouthpiece rather than the puffer.
- **Voice**: the ages 5–7 English wording is recorded (`voice/a-*.mp3`, ElevenLabs voice
  "Milly", Australian), including the quiz. Other ages, the title card and the translations use
  the device's voice, as for the murmur.
- **Quiz**: "What happens to your tubes in a flare-up?", "If breathing feels hard, what do you
  do?", "Can you still run and play?", with film stills as the right answers. Badge: "Breathing
  Champion".
- **Draft marking**: in the library ("Draft for clinical review", "Draft script: needs clinical
  review before use with families"), on the sign-off pill in step 1 ("Draft script v0.1 draft ·
  needs clinical review", in red) and its details, in the read-back, on the hand-over screen, in
  Copy for notes, on QR cards (see above), and to the family ("Demo: draft script, not yet
  clinically reviewed" under the approval badge and in the take-home sheet's footer). Its sign-off
  values are samples, like the murmur's.
- **Review pack**: `stories/asthma-spacer-review.md` has every line in each age version, the
  "your turn" prompts, the quiz, the recap facts, the parent summary and questions, the sources,
  and 25 open questions for the reviewer. Translations (Mandarin, Arabic, Vietnamese) are drafts
  and need certified medical translation, the first-aid text above all.
- **Built from**: `stories/asthma-script.json` (every line in each age version and language, the
  quiz, summaries, sources and open questions, as data; the scene list in `index.html` was
  generated from it with the recorded voices' word timings). Clips were transcoded with
  `tools/asthma_transcode.sh`. (`stories/asthma-leo.md` is an earlier outline, "The Wheezy
  Whistle", kept for reference.)

## Rules that keep a mix safe

- **Core scenes** cannot be unticked.
- **Linked scenes.** A scene can list scenes it needs (`NEEDS` in `index.html`). Ticking it
  ticks those too and says why (the reason shown matches the child's age band); a needed scene
  is locked while a scene that needs it is ticked. Current links:
  - Recap card (`outro`) needs "Lots of children have a whoosh" (`common`) and "The whoosh may
    go quiet as the child grows" (`grow`): the recap says "innocent murmur" (from `common`) and
    "I'm healthy and strong… you can play" (only `grow` says "strong and healthy").
  - Fever (`fever`) needs `common`: it ends "That's okay too!" (ages 5–7) or "That's normal for
    an innocent murmur" (ages 8–10), following on from the lots-of-children reassurance.
  - Keep playing (`play`) needs `common`: it starts "So keep…", following on from the
    lots-of-children reassurance.
- **The quiz's "Can you still run and play?"** needs at least one chosen scene that tells the
  child so (`PLAY_MSG`): in English the growing-up, keep-playing or recap scene; in the
  translations the lots-of-children, keep-playing or recap scene (the translated growing-up
  scene doesn't say it). The last such scene is locked. If a language change or a recipe still
  leaves a gap, the first screen and Review both warn.
- **"Get help if"** ("Asthma first aid" for asthma) in the parent summary is always sent.
- The asthma video's links: the rinse scene needs the preventer scene. Its "Can you still run
  and play?" is always covered, because the keep-playing scene is a core scene.
- **The fever sentence** in the English parent summary follows the fever scene's tick. The
  standard film doesn't include the fever scene, so the standard parent summary no longer has
  "It may sound louder with a fever or after exercise." (it did before this change). The
  translated summaries have it built into one paragraph, so it is always there in other languages.
- Scenes hidden for an age band (the murmur's toy-train scene for ages 3–4; asthma's slow-breath,
  first-aid 4x4x4 and thunderstorm scenes for ages 3–4) stay hidden.
- The stethoscope scene (`listen`) now sits between the whoosh and the jumping scenes, so for
  ages 8–10 "Doctors call it an innocent murmur" never follows the stethoscope line. It is not
  in the standard film, so the standard film is unchanged.

## Teach-back

The teach-back scene (`teach`) comes after the badge: Heart says "Now you be the teacher! Tell
your grown-up the three things you found out." over a card with the three heart facts (the same
age-band bullets as the recap card), then pauses for the child's turn. It is in the standard
film and can be unticked. It needs the lots-of-children and growing-up scenes, because the three
facts come from them. **The new line, its card title, the parent checklist text and their
zh/ar/vi translations are new draft wording and need clinical review and certified translation,
like the rest.** The line is voiced by the narrator (`voice/n-teach.mp3`).

## The family link

The QR code opens `index.html#family:<code>`. The code packs the names, age, language, buddy,
chosen scenes and questions, hand edits and approval into the link itself, after the `#`, which
browsers never send to a server. Opening it shows only the family page (no clinician steps).
The approval travels in the link, so the parent's page says "Approved by" the clinician. The link
uses the page's own address, so a parent can open it when the app is hosted at an ordinary web
address. Inside the claude.ai artifact preview, the page's address belongs to the preview, so the
code may only open for people who can see the artifact.

- **The approval date.** The link carries the day it was approved, and the family page says
  "✓ Approved by Dr Sarah · 6 Dec 2026". The date comes from the clinic device's clock.
- **What was approved.** The link also carries a short fingerprint of the words the family will
  see and hear (the topic and its version, the language, each scene's line, the quiz, the
  teach-back facts, the summary and the questions). If the page has since been updated so the
  same link would show different words, the family page says "This video has been updated since
  Dr Sarah approved it, so it is marked “not yet approved”. Ask the clinic if you're unsure." and
  the badge says "Preview: not yet approved". Links made before this change have no fingerprint
  and open as before. The fingerprint is a check against honest changes, not a lock: without a
  server, someone who knows how can still make a link that says "Approved".
- **A damaged link** (cut short when pasted, or a phone that can't read it) shows "This link
  didn't open fully. Part of the link may be missing, or this phone couldn't read it. Please scan
  the code again, or ask the clinic for a new one." and nothing else: no video, no names. (It used
  to show the sample child's video, which a parent could take for another child's.) A link cut
  right after `#family:` gets the same message. While any link is being read (a fraction of a
  second), the page shows only its header, so the page's built-in sample ("Mia", "Dr Sarah") is
  never painted, not even for a frame. A message left from a link opened earlier in the same tab
  is taken off when the next one opens. If two links are opened one after the other in the same
  tab, the one opened last always wins, even when the earlier one is slower to read (before,
  a slow earlier link finishing late could replace the newer child's video).
- **Older phones.** Phones whose browser can't unpack the code itself (iPhone Safari before
  iOS 16.4) unpack it with a small bundled library (`vendor/tiny-inflate.js`). A link cut short
  stops with the damaged-link message instead of guessing.
- **Language on the family page.** The parent can switch language. (Links made before the
  wording became read-only, and carrying hand edits, open with the signed-off wording, marked
  "not yet approved".)
- **Screen readers.** The page says it is in English, and the translated parts of the family
  page say their own language: the title, the video's cards and play button, the captions and the
  grown-ups' panels. The player's own buttons stay English, as they are, and so do the English
  descriptions of the buddy pictures in the video ("The child's video buddy"), which say they
  are English so a screen reader doesn't read them in an Arabic or Mandarin voice. The two English-only
  panels on a translated page ("Keep the conversation going", "Rewatch any time") stay left to
  right on an Arabic page, so their full stops no longer jump to the wrong end, and the Arabic
  title and play button run right to left, so the child's name comes where an Arabic reader
  expects it. (The language is set on the player's area from outside it; the player itself was
  left unchanged.)

## Saved recipes

"Save as a recipe" (under "Change scenes or questions") stores a name, the topic, the ticked
scenes and the ticked questions, in `localStorage` (`heybody.recipes.v1`). Recipes are tiles in
step 1's library, after the built-in "Innocent murmur" and "Asthma" tiles, and each saved tile names (up to two)
ways it differs from the standard one. The last one used is ticked again next time
(`heybody.lastRecipe`, which holds only the recipe's id). It never stores anything about a child, and refuses a
recipe name containing the child's or the grown-up's name (the refused name is cleared from the
box, and **Done** and **Start again** clear the box too, so it can't be saved later).

A recipe belongs to one video. Saving under the name of a recipe for the same video replaces it;
a name already used by a recipe for the other video is refused, so one video's recipe never
overwrites the other's. Deleting a recipe (or the app removing one) goes back to that video's own
standard recipe.

Because the library comes before the name, a recipe can be saved before the child's name is
typed. So a saved recipe whose name holds this family's name is removed by the app itself: as
soon as the name is in (the box is left), and again at approval, **Start again**, **Done** and
when the page closes. Nothing needs deleting by hand, and Approve is never held up by it.

- The child's box is a first name: all of it counts, and each word of it ("Kai Smith" catches
  "Kai mix"; a child called Al, Nana or Bin, or "A-J", is protected like any other). The
  grown-up's box counts word by word ("Priya and Raj" catches "Priya play" and "Raj's pick";
  "Mrs Patel" catches "Patel family"), leaving out roles, titles and words like "her" ("Mum",
  "Nan", "carer", "Mrs"). Every other word counts, surnames like Das, Le, Do or Bin included.
  Left out in both boxes:
  - joining words ("and", "the", "for", "of", "with"): "Mia and Leo" doesn't remove "Run and
    play", and "the Patel family" counts only Patel. "Or" counts unless it is between two words
    ("Or Cohen", "Or and Noa"; not "Mum or Dad").
  - a particle straight before the surname it belongs to (only spaces or hyphens between): in
    "Maria do Carmo", "Mrs de la Cruz" or "Mr Al-Hassan", Carmo, Cruz and Hassan count, so "What to
    do" and "Versión de base" stay. As the first or last word, or before "and", "&", a comma or a
    bracket, it counts ("Al Smith", "Thanh Le", "Anita Das and Raj", "Mrs Le & Mr Tran").
  - Ma, Pa, Nan, Nana and Mam as roles ("Nan & Grandad", "Sarah (Nan)", "Her Nan", "Priya's ma").
    After a title or a name with a space they are a surname ("Mrs Ma", "Mrs. Ma", "Lily J. Ma").

  A Chinese or Korean full name written together also gives its given name ("王小明" catches
  "小明的视频"), unless that is a role ("王妈妈" doesn't make 妈妈 a name). Single letters don't
  count on their own.
- A word is matched whole: "Kai's mix" holds Kai and "Kaiser" doesn't. A grown-up's surname may be
  plural ("For the Patels", "The Smiths' version", "The Joneses"). A child's name with a bare -s
  isn't caught ("Mias video"): it would remove too many ordinary recipes ("5 mins" for Min, "Dr
  Evans" for Evan, "Both sides" for Sid). Any kind of apostrophe, or none, and accents are ignored,
  so "D’Arcy", "D'Arcy" and "DArcy" match, "Zoe’s mix" holds Zoë, and Łukasz, Bjørn and Đức match
  Lukasz, Bjorn and Duc. Hyphens, dots between letters and hidden marks are read both ways, and
  either way counts: "A-J" matches "AJ" and "Zoe-short" holds Zoë; "A.J. no fever" holds AJ, and
  "Mia.short", "Mrs.Patel version" and "For J.Smith" hold Mia, Patel and Smith; a Persian name typed
  with a joiner matches, and a zero-width space or soft hyphen ("Mia" + hidden mark + "mix") ends
  a word. Names in scripts written without spaces (Chinese, Japanese, Korean, Thai and others) are
  found anywhere in the recipe name ("小明的版本" holds 小明), a name written straight into such
  text is found too ("Mia的视频" holds Mia), and in Arabic and Hebrew a short word joined to the
  front ("for", "and") is allowed.
- Saving a recipe uses the same names, so "Priya play" can't be saved while the grown-up is
  "Priya and Raj".
- When one recipe was removed and only a word of the grown-up's name matched (it may be an
  ordinary word: "Short version" for a Mrs Short), the message says which word and offers **Keep
  it**, which puts that recipe back in its place on the shelf (ticked again if it was in use and
  nothing else was chosen since) and leaves it while the grown-up's box stays as it is. It is
  never offered when two or more recipes went, and never for the child's name: a kept recipe is
  still removed if the child's name is or becomes one of its words, if the grown-up's box changes
  (a new family is checked afresh), and after **Start again** or **Done**. The names are checked
  again when it is pressed: if a box was edited since and the recipe now holds the child's name
  or another word of the grown-up's, it says "Not kept". The message is taken off at approval
  too. From the keyboard, focus moves to the kept tile, scrolled into view.
- A message says so ("Removed the saved recipe “Kai heart mix”, because recipes never keep a
  family's name. The scenes on this card stay as they are."). The card keeps this family's ticks,
  shown as changes from the standard recipe, and the hand-over says "standard recipe · changed for
  Kai". If the same tap said something else (tapping the standard tile: "Using …"), both are
  said. No such message is put over the family's hand-over (one still showing is taken off when
  Approve goes through), or over "Cleared. Nothing about … was kept." after **Start again** or
  **Done**.
- The tiles are redrawn only once the tap in progress has landed, even a slow press, so the age
  row doesn't move under the finger; if the card moved, a second tap in the same spot straight
  away counts as part of a double tap. A message's own button (**Keep it**, "Show … code again")
  goes when tapped, so a double tap on it is one tap too, and doesn't reach the age or language
  buttons underneath. Keyboard focus stays where it was. Tapping the standard tile
  straight from the name box uses the standard recipe, as it looked.
- Not removed: the demo's sample child Mia (a grown-up's name typed during the demo still
  counts), and the clinician's own name where it is written as their name: their box as typed,
  of two words or more (a full stop after a word optional: "Dr A Patel standard", "Dr. Wei J. Lee
  standard", "Dra. García – corta", "Dr.Lee short"), the same without its title ("Wei Lee
  short"), or their own title (Dr or Prof if the box has none) and one word of their name,
  hyphenated or after a particle ("Dr Patel – short", "Dr Das – short", "Dr Jean-Paul set", "Dr da
  Silva – short", "Dr Evans's set", "Dr Patels set"). That one word is never an initial on its own
  ("A.J." counts only inside the whole box "A.J. Patel", and "A." at the start of a box is an
  initial, not a title like "Lic."), never a particle unless it ends their name ("Dr Das" for Dr
  Anita Das, but not "Mr Das" for Mr João da Silva), and never part of a longer word ("Mr D'Souza",
  "Dr Lee-Kai" still count). Anything after that still counts: for Dr
  Sarah Jones, "Dr Jones - Sarah's mix" holds a child called Sarah. The same word written any other
  way counts too: when Dr Patel sees the Patels, "For the Patels" and "Mrs Patel version" are
  removed, and when Dr Sarah Jones sees a Sarah, "Sarah's mix" is. A family's own page never touches recipes.

Saving under an existing name replaces that recipe; the built-in name is reserved. If the browser blocks storage (or a save fails), recipes are kept
until the page is reloaded or closed, and the page says so. Unreadable stored data is ignored.
Two recipes are built in: "Innocent murmur · standard" and "Asthma · standard". Deleting a saved recipe ("Delete
“Murmur · with play”") ticks the built-in one and remembers it. A saved recipe for a topic that is
not approved gets no tile.

**Adding a topic to the library.** Everything a child or family sees for a topic is kept together
in `CONTENT` in `index.html`, under the topic's id: the innocent murmur (`'heart-murmur'`) and the
asthma draft (`'lungs-asthma'`). The rest of the app reads it through `C()` (the current topic's
entry), so a new topic needs no changes to the app's logic. To add one:

1. Add its entry to `CONTENT` with the same parts as the murmur's, all written and clinically
   signed off like the murmur's, and certified translations: `scenes` (clips, lines and recorded
   voices), `desc` and `descAge` (labels for the clinician), `needs` (linked scenes), `playMsg`,
   `age` (age versions), `tr` (translations), `ui` (the family page's words, the recap and
   teach-back facts), `qz` (quiz), `sum` (translated summaries and questions), `enSummary` and
   `enQA` (the English summary and questions, as `murmurSummary` and `murmurQA`), `noun` ("Leo's
   tummy video"), `narrator` (whose recorded voice the read-back mentions), `book` (or `null`
   for no book panel), `notFor` (scenes left out for an age band), `qpic` (each quiz answer's
   picture: an emoji or `'img:<scene still>'`, right answer first), `qvoice`, `yvoice`,
   `quizVoice` and `nearlyVoice` (recorded quiz lines), `taskIcon` (the "your turn" icons),
   `bandHint` (the storyboard's note on each age version) and, optionally, `seekFirst` (put
   "Get help if" first on the family page and the take-home sheet). The narrator's small
   picture on the title and quiz cards is set per topic in the CSS (`#stage[data-topic=…]`).
2. In `TOPICS`, give it `approved: true` and its real version, reviewer, date and review date
   (`draft: true` marks a script still waiting for clinical review, as the asthma one is).
3. Add its standard recipe to `BUILTIN`. Its tile picture needs an `img` and `r` crop in `TOPICS`
   (as the murmur's has).

A topic can be chosen, and its `#choose:` link works, only when it is approved in `TOPICS` and
has an entry in `CONTENT`. A few scene ids are known by name (`intro`, `quiz`, `award`, `teach`,
`bye` for the lullaby, `whoosh` for the murmur's sound tracker, `fever` for the murmur's fever
sentence); the asthma video reuses `intro`, `quiz`, `award`, `teach`, `play`, `outro` and `bye`.
The player now reads the quiz pictures, quiz voices and "your turn" icons from the topic's entry
(the murmur's own values, `QPIC`, `QVOICE`, `YVOICE`, `TASK_ICON`, are unchanged).

Four small player fixes came out of the review of this round (no wording, clips or voices changed):
- A newly loaded video (a new child, a renamed QR card, or a new age or language) starts its quiz
  at "Quiz time!" and question 1. Before, it could open on the question the last child reached.
- The time allowed for a line spoken by the device's voice counts Chinese characters (Chinese has
  no spaces between words), so Mandarin lines are no longer cut off before they finish. This
  affected the murmur's Mandarin version too.
- A recorded line without word timings (the murmur's optional fever scene) lights its caption
  words evenly as it plays, instead of all at the end with a page error.
- A clip cut can carry cue words for each age and language (asthma's spacer and second-puff
  scenes do), so the cut follows the device's voice to that step, or comes at the end of the line
  if the voice doesn't report where it is.

## Sign-off details

The approved topic shows a version, who approved it, when, and when it is due for review, behind
the sign-off pill in step 1 of the first screen, in the read-back next to the approve button
(marked "Sample sign-off" while they are samples), on its "About the scenes" card and in the
storyboard's audit line. **The current values are samples**
("Sample reviewer", "Sample date") and are marked as such on screen. Replace them in `TOPICS`
in `index.html` with the real ones. Topics not yet approved show "Draft · not yet approved ·
review date set at approval". The asthma video can be chosen for the demo but is marked as a
draft script needing clinical review wherever its sign-off shows, and to the family.

## Running it

Serve the folder and open `index.html`:

```bash
cd hey-heart-studio && python3 -m http.server 8000
```

The page is written for the claude.ai Artifact host, which adds the `<!doctype html>`
wrapper; browsers still render it fine opened directly.

## Files

- `index.html`: the whole app (HTML, CSS, JS).
- `scenes/`: animated clips, stills and posters for each scene (`a-*` for asthma).
- `voice/`: the narrators' recorded lines (`a-*` for Lungs). `music/`, `sfx/`, `avatars/`: music, sound effects
  (switched off) and video buddies.
- `tools/`: scripts used to make and edit the clips (`asthma_transcode.sh` for the asthma video).
- `vendor/qrcode.min.js`: QR Code Generator for JavaScript 1.4.4 by Kazuhiko Arase (MIT
  licence, header kept), bundled so the code works offline.
- `vendor/tiny-inflate.js`: tiny-inflate 1.0.3 by Devon Govett (MIT licence, header added with
  the licence text), unchanged apart from a wrapper that sets `window.tinyInflate`. It unpacks
  family links on phones that can't do it themselves.
- `icons/apple-touch-icon.png`: the home-screen icon (Heart, cropped from `scenes/see-you.jpg`).
- `stories/`: scripts and recording lists; `asthma-spacer-review.md` is the asthma video's
  clinical review pack and `asthma-script.json` its script as data.

## Medical content

The scene scripts, age versions, translations, quiz and parent summary in `index.html`
(`SCENES`, `AGE`, `TR`, `QZ`, `UI`, `SUM`, `murmurSummary`, `murmurQA`, gathered for the murmur
in `CONTENT`) are draft wording for the demo and need clinical review before any real use. The
scene descriptions in `DESC` are labels for the clinician only and are never narrated. None of
the murmur's wording was changed in this round.

The asthma video's wording (`A_SCENES` and `CONTENT['lungs-asthma']`) is new, written for the demo
from Australian guidance, and is a draft for clinical review: see `stories/asthma-spacer-review.md`.
