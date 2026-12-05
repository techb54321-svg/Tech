# Hey Body Studio (demo)

A clickable demo for pitching to paediatricians and investors. A clinician chooses approved
scenes from a library, like picking ingredients for a recipe, and Hey Body turns them into a
personalised explainer video for the child, in the style of the *Hey Heart, Why Do You Beat?*
book, plus a plain-English summary for the parent. Made for children aged 3 to 10: the video
speaks to the child, the summary speaks to the parent.

Hey Body does not record, listen to or read the consult, and no AI chooses the scenes. It only
adds the child's name, the doctor's name, the age version and the language.

**Everything runs in the browser.** No patient data is stored or sent. The only things kept are
saved recipes (see below), which hold no details about any child, and the clinician's name.

## The flow

**One screen, one tap.** For a family seen before with the standard recipe, the clinician
types the child's first name, picks the age and taps **Approve and show QR code**. That tap is
the sign-off: there is no separate build step, waiting screen or tick box.

1. **New video** (`#choose`; old `#consult` links open it):
   - **What are you explaining?** Picking a recipe applies it at once: its topic, scenes and
     questions. Approved recipes come first (the built-in one, then any saved). Topics that are
     not approved yet are listed under "Coming soon", greyed, with their status.
   - The sign-off details for the topic (version, approver, dates) sit under the picker.
   - The child's first name, age and language, and the video buddy. The name and age start
     empty for each new family (the demo opens with the "Mia" sample) and the approve button
     says what is missing until both are filled in.
   - A one-line total: "Mia's video · 13 scenes · about 2.6 min · with a parent summary". If the
     scenes or questions differ from the recipe, it says "Scenes or questions changed for this
     family".
   - **Approve and show QR code**, then two optional links: **▶ Preview the video** and
     **Edit the wording**.
   - **Change scenes, questions and names** (folded away): the parent / carer's name
     (optional; without it the page says "the family"), the clinician's name, the scene tick
     boxes, the family questions, what the parent summary includes, and saving or deleting a
     recipe.
   - The clinician's name is shown at the top ("Clinician: Dr Sarah · change") and remembered on
     this computer (`heybody.clinician` in `localStorage`). It is the only thing remembered apart
     from saved recipes, and it is not patient data.
2. **The hand-over**: a QR code for the parent to scan in the room, plus "Copy link" and "Open
   on this device". **Done · next family** clears the child's name, age, parent, buddy, hand edits
   and approval, puts the scenes and questions back to the recipe in use, and puts the cursor in
   the name box. Nothing about the last family is kept. See "The family link" below.
3. **Edit the wording** (`#review`, optional): the storyboard. The scene switches share one state
   with the first screen. The clinician can switch scenes, edit the wording (an edited scene is
   tagged "Edited · not the signed-off wording" and edits are counted in the audit line) and edit
   the parent summary, then approve from there. Going back keeps hand edits. Changing the child's
   or doctor's name, or the age, resets them (they carry the old name or age wording) and clears
   approval.
4. **Preview** (`#family` in the clinician's browser): the family page as the parent will see it,
   with "← Back to new video" and an approve button. With the teach-back scene in, the page starts
   with "Did Mia teach you?": the three things from the film as tick boxes for the parent. The
   ticks stay in that page; nothing is sent anywhere.
5. **Scene library** (`#library`): the approved / in-production topics, with their sign-off details.

The approve button stays off, with the reason underneath, until there is a name and an age, the
topic is approved, at least one scene is chosen and "Get help if" is filled in.

The standard recipe gives the standard film: the original 12 scenes, in the same order and with
the same recorded voices, plus the teach-back scene before goodnight (13 scenes).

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
A damaged code falls back to the sample video. The approval travels in the link, so the
parent's page says "Approved by" the clinician. The link uses the page's own address, so a
parent can open it when the app is hosted at an ordinary web address. Inside the claude.ai
artifact preview, the page's address belongs to the preview, so the code may only open for
people who can see the artifact.

## Saved recipes

"Save as a recipe" (under "Change scenes, questions and names") stores a name, the topic, the ticked scenes and the ticked questions, in
`localStorage` (`heybody.recipes.v1`). It never stores anything about a child, and refuses a
recipe name containing the child's name. Saving under an existing name replaces that recipe; the
built-in name is reserved. If the browser blocks storage (or a save fails), recipes are kept
until the page is reloaded or closed, and the page says so. Unreadable stored data is ignored.
One recipe is built in: "Innocent murmur · standard". Deleting a saved recipe goes back to it.

## Sign-off details

The approved topic shows a version, who approved it, when, and when it is due for review, on
the first screen, on its library card and in the Review audit line. **The current values are samples**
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
