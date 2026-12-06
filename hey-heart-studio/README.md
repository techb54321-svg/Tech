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
   - **"8 more topics on the way · About the scenes"**: one line, so the topics that can't be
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
     sign-off" while the sign-off details are samples), the age version, the language and the voice ("Heart's own voice", or for example "computer
     voice for 4 of 13 lines (the line you reworded, 3 say other names)": each reason is
     counted), and
     what differs from the recipe (for example "+ Keep playing", "1 line reworded by you"), or
     "✓ Standard recipe, no changes". It quotes the parent summary's "What to do" line, has
     **Read the whole summary** (shows the summary exactly as the family will read it, and hides
     the "What to do" quote above it meanwhile, so a short screen has room for the summary; for a
     translation it shows the English version to check, with a switch to the translated text, and
     says when the translation also has the fever sentence that the English has only with the
     fever scene), **▶ Watch the video** and **Change the wording** (both shown once the
     clinician's name is in). Before a video is chosen it says "Choose a video from the library to
     see exactly what the family gets."
   - **Approve** (Enter on the button) says whose name goes on the page ("Approve as Dr Sarah ·
     show QR code"). It stays greyed until a video is chosen, the name, age and clinician name are
     in, the topic is approved, at least one scene is chosen and "Get help if" is filled in.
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
   to English), buddy, hand edits and approval. The chosen video stays ticked (it is not about a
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
4. **Change the wording** (`#review`, optional, from the read-back's **Change the wording**
   link): the storyboard. It opens once a video is chosen and the child's name, age and the
   clinician's name are in, so it never shows stand-in names; before that its address goes back
   to what is missing. The clinician can switch optional scenes, edit a line (an edited scene is tagged
   "Edited · not the signed-off wording") or the parent summary (a line holds up to 600
   characters and a summary part up to 1200, which is what the family's link keeps, so the
   clinician approves exactly what the family reads), change the language or buddy,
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
   details. The approved topic has a **Use this video** button, which ticks it in the library
   and goes back to the card with the cursor in the name box, and **Copy a link to this video**.
   Topics on the way are shown muted, with no buttons. If the browser won't copy, the link
   appears in a box under the button, selected, to copy by hand (one box, however many times the
   button is pressed).

   **A link for each video.** `#choose:heart-murmur` opens Hey Body with that video already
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
- **Language on the family page.** For a link without hand edits, the parent can switch
  language as before. If the clinician changed the wording of a scene in the video, or the
  summary, those edits are in one language only, so the other languages are greyed out in the menu
  and the page stays exactly as approved. (Before, switching language dropped the clinician's
  edits.) An edit to a scene that was later taken out of the video doesn't count.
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
step 1's library, after the built-in "Innocent murmur" tile, and each saved tile names (up to two)
ways it differs from the standard one. The last one used is ticked again next time
(`heybody.lastRecipe`, which holds only the recipe's id). It never stores anything about a child, and refuses a
recipe name containing the child's or the grown-up's name (the refused name is cleared from the
box, and **Done** and **Start again** clear the box too, so it can't be saved later).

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
One recipe is built in: "Innocent murmur · standard". Deleting a saved recipe ("Delete
“Murmur · with play”") ticks the built-in one and remembers it. A saved recipe for a topic that is
not approved gets no tile.

**Adding a topic to the library.** Everything a child or family sees for a topic is kept together
in `CONTENT` in `index.html`, under the topic's id. The innocent murmur (`'heart-murmur'`) is the
only topic with content so far; the rest of the app reads it through `C()` (the current topic's
entry), so a second topic needs no changes to the app's logic. To add one:

1. Add its entry to `CONTENT` with the same parts as the murmur's, all written and clinically
   signed off like the murmur's, and certified translations: `scenes` (clips, lines and recorded
   voices), `desc` and `descAge` (labels for the clinician), `needs` (linked scenes), `playMsg`,
   `age` (age versions), `tr` (translations), `ui` (the family page's words, the recap and
   teach-back facts), `qz` (quiz), `sum` (translated summaries and questions), `enSummary` and
   `enQA` (the English summary and questions, as `murmurSummary` and `murmurQA`), `noun` ("Leo's
   tummy video"), `narrator` (whose recorded voice the read-back mentions) and `book` (or `null`
   for no book panel).
2. In `TOPICS`, give it `approved: true` and its real version, reviewer, date and review date.
3. Add its standard recipe to `BUILTIN`. Its tile picture needs an `img` and `r` crop in `TOPICS`
   (as the murmur's has).

A topic can be chosen, and its `#choose:` link works, only when it is approved in `TOPICS` and
has an entry in `CONTENT`. Two things are still the murmur's own and need moving into the entry
when a second topic arrives: the quiz's pictures and recorded voices (`QPIC`, `QVOICE`, `YVOICE`,
read by the player, which was left unchanged), and a few scene ids the app knows by name
(`teach`, `quiz`, `fever`, `play`, `outro`, `common`, `grow`), which a new topic can reuse or
replace. This change was checked to give exactly the same pages as before: the studio, hand-over,
links, notes line, library and family pages compared word for word in six cases (four languages,
all age bands), and the family page compared pixel by pixel at five screen sizes in light and
dark.

## Sign-off details

The approved topic shows a version, who approved it, when, and when it is due for review, behind
the sign-off pill in step 1 of the first screen, in the read-back next to the approve button
(marked "Sample sign-off" while they are samples), on its "About the scenes" card and in the
storyboard's audit line. **The current values are samples**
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
- `vendor/tiny-inflate.js`: tiny-inflate 1.0.3 by Devon Govett (MIT licence, header added with
  the licence text), unchanged apart from a wrapper that sets `window.tinyInflate`. It unpacks
  family links on phones that can't do it themselves.
- `icons/apple-touch-icon.png`: the home-screen icon (Heart, cropped from `scenes/see-you.jpg`).
- `stories/`: scripts and recording lists.

## Medical content

The scene scripts, age versions, translations, quiz and parent summary in `index.html`
(`SCENES`, `AGE`, `TR`, `QZ`, `UI`, `SUM`, `murmurSummary`, `murmurQA`, gathered for the murmur
in `CONTENT`) are draft wording for the demo and need clinical review before any real use. The
scene descriptions in `DESC` are labels for the clinician only and are never narrated. None of
this wording was changed in this round.
