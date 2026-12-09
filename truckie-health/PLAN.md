# Truckie Health: the plan

**Status: waiting for your OK. Nothing is built yet.**
Written 9 December 2026.

## 1. What I will build

One web app with four doors, all at one web address:

| Who | What they use |
|---|---|
| Drivers | A phone app. It installs from Chrome on Android and keeps working with poor signal. |
| Health coaches | A web console for their own drivers. |
| Fleets (employers) | A web portal that only ever shows group totals. |
| You (admin) | Screens to manage content, coaches and companies. |

Everything is original. The name, words, screens and artwork are written fresh. I will not copy anything from the US apps.

## 2. What you decided

| Question | Your answer |
|---|---|
| First use | A demo to show people. Fake drivers only. |
| Driver login | Email and password. |
| AI coach | It may be told a driver's program, check-ins and body check numbers, but only if that driver switches each one on. |
| Build tools | React, TypeScript, Tailwind and Supabase, published with GitHub Pages. |
| Where it lives | Its own repository called `truckie-health`. |

## 3. The tools, in plain words

- **The app** is built with React, TypeScript and Tailwind. After the first visit the whole app is stored on the phone, so it opens with no signal. Anything a driver logs offline is saved on the phone and sent when signal returns.
- **Login and the database** use Supabase in its Sydney data centre. Every table has a lock on it, so each person can only reach what they are allowed to see. The locks sit in the database itself, not just in the screens.
- **The AI coach** is Claude, made by Anthropic. The phone never talks to Anthropic directly. It talks to a small server function in Supabase, which reads the API key from an environment variable.
- **Publishing** uses GitHub Pages, which is free. It holds the app's files only. No health data is stored there.
- **Why not Next.js:** it shines for public websites. This is a logged-in app that must work offline, and the setup above does that with one less company handling data.
- **Cost while testing:** GitHub and Supabase are free at this size. The AI coach costs roughly 1 to 2 US cents a message with the model I will use, and far less with a smaller one.

## 4. How your rules are met

| Your rule | How the build meets it |
|---|---|
| Clear consent | A plain consent screen at sign-up. Sharing with a coach and using the AI coach are separate switches, off until the driver turns them on. Every yes and no is recorded with its date. |
| Download or delete | Two buttons in Settings: "Download my data" and "Delete my account and data". |
| Hosted in Australia | All personal data sits in Supabase Sydney. One exception, by the driver's choice: AI coach messages go to Anthropic, which is overseas. |
| Every table locked | Database locks on every table. An automated test fails if any table is ever left unlocked. |
| Employers see totals only | The fleet portal cannot read any single person's rows. It gets totals only, and any group under 10 shows as "not enough people". |
| Road safety | An "Are you parked?" check when the app opens, and again whenever it has been closed for a few minutes. Big buttons, dark mode by default, no notifications. |
| Health safety | General wellbeing only. Red-flag answers and readings show fixed "see your GP" or "call 000" messages. Mind screens show Lifeline 13 11 14. |
| One folder to review | Every threshold and piece of health content sits in `health-content/`, each with its source and marked "needs clinical review". |
| AI coach | Short, plain, friendly Australian English. It says it is an AI and follows the same safety rules. A fixed safety net catches red-flag words whatever the AI says. A file called `AI-DATA.md` lists exactly what is sent, and a test keeps the code honest to that list. |
| Language | Every on-screen word lives in a language file, so more languages can be added later. |
| Fake data only | All seed people are invented. |

## 5. Three phases, with a stop after each

**Phase 1: Driver app**
Sign-up, login and consent. "Are you parked?" check. Today screen with three tasks and five one-tap check-ins. Roster and shift-aware tips. Programs with 5-minute routines. Habits, streaks, points, levels and trophies. AI coach, and the driver's side of human coach chat. Roadhouse food guide. Body check dashboard with history. Driver medical countdown and checklist. Download and delete my data. Tests for login, privacy and points. README and launch checklist.

**Phase 2: Coach console and challenges**
Coach console: only drivers who agreed to share, their programs and tasks, chat, notes. Challenges with leaderboards. The optional social feed and family invites. Admin screens for content and coaches.

**Phase 3: Fleet portal and rewards**
Fleet portal: company code, challenges, reward budgets, group totals. Points store and company-funded rewards. Admin screens for companies and rewards.

After each phase I stop and tell you how to open it on your phone, what is real and what is placeholder.

## 6. One extra idea: demo mode

Because your first use is a demo, the login screen will have a "Try the demo" button. It loads a made-up driver with a few weeks of history. Nothing leaves the phone, and it needs no login and no signal. Handy for showing people in a shed or a truck yard.

## 7. Things I have assumed. Tell me if any are wrong.

1. **AUSDRISK needs permission.** The Australian Government owns the copyright and asks people to contact it before reproducing the tool. Until you have permission, the app will link to the official tool and let the driver record their score, which still drives the dashboard light. The in-app questions can be switched on once you have permission.
2. **Even you, as admin, cannot read a driver's health entries in the app.** Admin screens manage content and accounts only. (Whoever holds the Supabase login can still see the raw database, so that login needs strong protection. It is on the launch checklist.)
3. **Coaches work for you, not for employers.** You assign each driver to a coach.
4. **Employers see how many drivers joined, never who.** I also suggest employers see taking-part totals and check-in trends only, and no body check numbers even as totals.
5. **Rewards are sent out by you, not the employer.** The employer sets a budget and sees the total spent.
6. **Points are only ever for taking part.** Logging a reading earns the same points whatever the number is.
7. **Steps are typed in by the driver** for now, since wearables come later.
8. **Family join by invite from a driver.** Adults only. They see the feed and nothing else.
9. **Streaks forgive one missed day a week,** so a rough shift does not wipe out a streak.
10. **No push notifications in this version,** to keep phones quiet on the road.
11. **The demo asks for an access code at sign-up** and shows a "Demo: fake data only" strip, because the web address is public.
12. **The AI coach uses Claude Opus 5.5.** A cheaper model is a one-line change if you prefer.
13. **Safety numbers can only change by editing the `health-content/` folder,** never from an admin screen, so every change leaves a record.

## 8. What I need from you

**Now, with your OK (about 3 minutes):** create the new repository. I tried, and GitHub does not let me create one for you.

1. Go to <https://github.com/new>.
2. Repository name: `truckie-health`. Choose **Public**. Tick **Add a README file**. Click **Create repository**.
3. Open <https://github.com/apps/claude/installations/select_target> and pick your account. Under "Repository access", if "Only select repositories" is chosen, add `truckie-health` and save. If "All repositories" is chosen, there is nothing to do.

**Later, when Phase 1 is ready (about 15 minutes, and I will give exact clicks):** switch on GitHub Pages, create a free Supabase project in Sydney, and paste a few keys into GitHub. An Anthropic API key switches on the AI coach. Until then you can still open the app in demo mode at `https://techb54321-svg.github.io/truckie-health/`.

## 9. Later, not built now

Wearables. Voice mode. Health check stations. App store versions.

I would add to this list: text-message login, reminders, an Australian-hosted route for the AI coach, real exercise videos, and more languages.

## 10. Before any real driver uses it

I will keep the full list in `LAUNCH-CHECKLIST.md`. The big ones:

- Clinical review of everything in `health-content/`.
- Privacy and legal review. Health information has extra rules under the Privacy Act.
- Permission for AUSDRISK.
- A check that the app stays on the "general wellbeing" side of the TGA's medical device rules.
- Its own web address. The free GitHub address is shared with your other sites, which is fine for a demo only.
- For the AI coach: safety testing, and either each driver's clear consent to overseas processing or a move to the Australian-hosted route.
- A new Australian blood pressure guideline is on its way. The thresholds will need checking against it.
