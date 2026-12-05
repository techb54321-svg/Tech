# Hey Body Studio (demo)

A clickable demo for pitching to paediatricians and investors. A clinician chooses approved
scenes from a library, like picking ingredients for a recipe, and Hey Body turns them into a
personalised explainer video for the child, in the style of the *Hey Heart, Why Do You Beat?*
book, plus a plain-English summary for the parent. Made for children aged 3 to 10: the video
speaks to the child, the summary speaks to the parent.

Hey Body does not record, listen to or read the consult, and no AI chooses the scenes. It only
adds the child's name, the doctor's name, the age version and the language.

**Everything runs in the browser.** No patient data is stored or sent. The only things kept, in
the browser's `localStorage`, are the clinician's name (`heybody.clinician`), saved recipes
(`heybody.recipes.v1`) and which recipe was used last (`heybody.lastRecipe`). None of them holds
anything about a child.

## The flow

**Name, age, tap.** The first screen is one card. For a typical family the clinician types the
child's first name, taps the age and taps **Approve**. That tap is the sign-off and shows the QR
code straight away: there is no build step, waiting screen or tick box. The first time on a
device the clinician also types their own name once.

1. **New video** (`#choose`; old `#consult` links open it). The card opens **blank** for every
   family, with the cursor in the name box:
   - **Child's first name**, **Grown-up's name (optional)** (blank means the page says "the
     family"), **Age** (one tap on 3 to 10; digits on the keyboard work too) and **Language**
     (English, Mandarin, Arabic, Vietnamese; the translations are marked as drafts).
   - **Try a sample child** (or the link `#choose:sample`) fills in the demo sample: Mia, age 5,
     English, and "Dr Sarah" only if no clinician name is set yet. Sample values are marked
     "Sample" on screen and are never stored. Typing a different name leaves the sample, and
     clears the sample's age and clinician name. A name needs at least one letter ("123" is
     refused with "Use letters for the child's first name.").
   - **You're approving** (the read-back next to the approve button) says, in words, exactly what
     the tap will send: "Mia's heart video · about 2½ min · plus a summary for the grown-ups",
     the age version, the language and the voice ("Heart's own voice", or for example "computer
     voice for 4 of 13 lines (the line you reworded, 3 say other names)": each reason is
     counted), and
     what differs from the recipe (for example "+ Keep playing", "1 line reworded by you"), or
     "✓ Standard recipe, no changes". It quotes the parent summary's "What to do" line, has
     **Read the whole summary** (shows the summary exactly as the family will read it; for a
     translation it shows the English version to check, with a switch to the translated text, and
     says when the translation also has the fever sentence that the English has only with the
     fever scene) and **▶ Watch the video** (shown once the clinician's name is in).
   - **Your name, as families will see it** appears only when no clinician name is set. It is
     remembered in this browser (`heybody.clinician`) so it is asked for once; if the browser
     blocks storage, the note under the box says so. The approve
     button says whose name goes on the page ("Approve as Dr Sarah"); **Not Dr Sarah?** under it
     opens the name box on a shared computer, and **Forget my name in this browser** removes it.
     Until a clinician name is in, summary text shows the gap as "[your name]".
   - **Approve** (Enter on the button) stays greyed until the name, age and clinician name are in,
     the topic is approved, at least one scene is chosen and "Get help if" is filled in. Tapping it
     while greyed says what is missing and moves to it. Pressing Enter in a box moves to the next
     missing thing; it never approves.
   - **The sign-off pill** in the card's heading ("✓ Approved script v1.0 · sample sign-off")
     opens the topic's sign-off details.
   - **Change what's in the video** (folded away): optional scenes (core scenes are listed,
     locked, in a closed "Always in the video" section), the questions answered for the
     grown-ups, a link to the storyboard for changing a line or the summary, and saving or
     deleting a recipe.
2. **The hand-over** (a full-screen card, "↻ Turn the screen to the family"): the child's buddy
   and "Mia's heart video" on one side, the QR code on the other ("Grown-ups: point your phone
   camera here"), with a one-line recap of what was approved. The child can pick a different
   video buddy there: it changes the buddy only, keeps the approval and redraws the code.
   **No phone camera? Play it on this screen** opens the family page on this screen. Along the
   bottom: **← Change something** (back to the card, with the details kept; approval is cleared
   only if something is changed), **Copy link** (if the browser won't copy, the link appears in a
   box with "Select the link and copy it") and **Done · next family**. Escape, or the browser's Back (an iPad edge-swipe), also goes back to
   the card, which then says "Mia's code has been shown" with **Show it again** and
   **Done · next family**.
3. **Done · next family** clears everything about the child: name, grown-up, age, language (back
   to English), buddy, hand edits and approval. The scenes and questions go back to the recipe in
   use, and the card goes back to the top with the cursor in the name box. The hidden storyboard,
   summary, preview and hand-over are emptied too. For 15 seconds a message offers **Show Mia's code again**, in case the parent
   hadn't scanned it; only the link is held in memory for those 15 seconds, and the offer goes as
   soon as the next child's details are typed or tapped, so it can never be shown to the next
   family. **Start again** (the link next to the name) clears the card without showing a code.
4. **Change the wording** (`#review`, optional, from "Change what's in the video"): the
   storyboard. It opens once the child's name, age and the clinician's name are in, so it never
   shows stand-in names; before that the link goes back to what is missing. The clinician can switch optional scenes, edit a line (an edited scene is tagged
   "Edited · not the signed-off wording") or the parent summary, change the language or buddy,
   watch the video and approve from there. The age is shown, not changed, here (it is set on the
   card). Any change is listed on the card's read-back before approving. Changing the child's or
   doctor's name, or the age, resets hand edits (they carry the old name or age wording) and
   clears approval.
5. **Watch the video** (`#family` in the clinician's browser): the family page as the parent will
   see it, with a bar on top to go back to the card or approve. Like the storyboard, it needs the
   names and the age first. With the teach-back scene in, the
   page starts with "Did Mia teach you?": the three things from the film as tick boxes for the
   parent. The ticks stay in that page; nothing is sent anywhere.
6. **About the scenes** (`#library`): every topic, approved or on the way, with its sign-off
   details.

Reloading the page, or coming back to it, starts blank at the top (and says why): details about a
child are never kept. (The family's own page keeps its place on reload, as it always has.) If a
family's link is opened in the studio's own tab, going Back to the studio reloads it blank, so the
link's details never land on the card. The browser's Back and Forward never bring up a "what's
missing" message; only a tap does.

A double tap counts as one tap. When Approve, **← Change something** or **Done** changes what is
under the finger, a second tap in the same spot straight away does nothing (it would otherwise copy
the link, reopen the code or open the sign-off details). Keyboard presses are never held back.

On wide screens (900px and up) the card has two columns: the boxes on the left, and the read-back
with the approve button on the right, kept on screen while scrolling. On narrower screens it is
one column and the approve row stays at the bottom of the screen.

The standard recipe gives the standard film: the original 12 scenes, in the same order and with
the same recorded voices, plus the teach-back scene before goodnight (13 scenes). Heart's own
(recorded) voice is used for English, for unedited lines and for the names it was recorded with (Mia, Dr
Sarah); anything else uses the computer voice, and the read-back says so.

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
- **"Get help if"** in the parent summary is always sent and cannot be emptied.
- **The fever sentence** in the English parent summary follows the fever scene's tick. The
  standard film doesn't include the fever scene, so the standard parent summary no longer has
  "It may sound louder with a fever or after exercise." (it did before this change). The
  translated summaries have it built into one paragraph, so it is always there in other languages.
- Scenes hidden for an age band (the toy-train scene for ages 3–4) stay hidden.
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
A damaged code falls back to the sample video (Mia, from Dr Sarah, "for Mia and family"; the
sample grown-up name "Priya" is no longer used). The approval travels in the link, so the
parent's page says "Approved by" the clinician. The link uses the page's own address, so a
parent can open it when the app is hosted at an ordinary web address. Inside the claude.ai
artifact preview, the page's address belongs to the preview, so the code may only open for
people who can see the artifact.

## Saved recipes

"Save as a recipe" (under "Change what's in the video") stores a name, the topic, the ticked
scenes and the ticked questions, in `localStorage` (`heybody.recipes.v1`). Once a recipe is saved,
the recipes appear as one-tap buttons at the top of the card, and the last one used is picked
again next time (`heybody.lastRecipe`, which holds only the recipe's id). It never stores anything about a child, and refuses a
recipe name containing the child's or the grown-up's name (the refused name is cleared from the
box, and **Done** and **Start again** clear the box too, so it can't be saved later). Saving under an existing name replaces that recipe; the
built-in name is reserved. If the browser blocks storage (or a save fails), recipes are kept
until the page is reloaded or closed, and the page says so. Unreadable stored data is ignored.
One recipe is built in: "Innocent murmur · standard". Deleting a saved recipe goes back to it.

## Sign-off details

The approved topic shows a version, who approved it, when, and when it is due for review, behind
the sign-off pill on the first screen, on its "About the scenes" card and in the storyboard's audit
line. **The current values are samples**
("Sample reviewer", "Sample date") and are marked as such on screen. Replace them in `TOPICS`
in `index.html` with the real ones. Topics not yet approved show "Draft · not yet approved ·
review date set at approval".

## Running it

Serve the folder and open `index.html`:

```bash
cd hey-heart-studio && python3 -m http.server 8000
```

The page is written for the claude.ai Artifact host, which adds the `<!doctype html>`
wrapper; browsers still render it fine opened directly.

## Files

- `index.html`: the whole app (HTML, CSS, JS).
- `scenes/`: animated clips, stills and posters for each scene.
- `voice/`: the narrator's recorded lines. `music/`, `sfx/`, `avatars/`: music, sound effects
  (switched off) and video buddies.
- `tools/`: scripts used to make and edit the clips.
- `vendor/qrcode.min.js`: QR Code Generator for JavaScript 1.4.4 by Kazuhiko Arase (MIT
  licence, header kept), bundled so the code works offline.
- `stories/`: scripts and recording lists.

## Medical content

The scene scripts, age versions, translations, quiz and parent summary in `index.html`
(`SCENES`, `AGE`, `TR`, `QZ`, `UI`, `SUM`, `defaultSummary`, `QA`) are draft wording for the
demo and need clinical review before any real use. The scene descriptions in `DESC` are
labels for the clinician only and are never narrated.
