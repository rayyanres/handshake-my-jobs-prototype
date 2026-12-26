# Handshake Student Prototype — `My jobs` Detail & Follow-Up Drawer

An interactive, client-side prototype that enhances Handshake’s student **My jobs** tracker with the context students currently lose after hitting *Save* or *Apply*: **closing deadlines, exact resume version sent, external ATS confirmation, simulated response-window tracking, personal interview sub-stages, private notes, and a built-in follow-up composer**.

> **Prototype with made-up data:** Every student profile, recruiter name, email (`@example.com`), application ID, campus event, message, and response-window estimate in this repository is invented. Real company names appear only for realistic job-listing context. No real Handshake account or API is connected.

**Live prototype:** https://rayyanres.github.io/handshake-my-jobs-prototype/  
**Repository:** https://github.com/rayyanres/handshake-my-jobs-prototype

![Handshake My Jobs prototype with slide-over detail drawer](assets/cover-screenshot.png)

---

## What this prototype does & how to run it

### Problem picked (and why over other ideas)
While reviewing the student side of Handshake, four friction points stood out:

1. **Search noise & weak location filtering** — irrelevant alerts and broad matches in Jobs search.
2. **External ATS black hole** — Handshake’s `My jobs` table tracks `All / Saved / Applied / Interviewing / Hired / Declined`, but once you apply externally (Workday, Greenhouse, iCIMS), you have no clear place to remember whether you finished submitting, which resume you uploaded, or why you can’t withdraw inside Handshake.
3. **Silent applications with no next step** — coarse statuses like `Applied` don’t tell students whether they are still inside a normal wait window, when to follow up, or which recruiter/campus event connects to that role.
4. **Missed saved-job deadlines** — saved jobs sit quietly in a flat list without urgency indicators before they expire.

**Why I picked #2 + #3 + #4 together inside `My jobs`:** fixing search ranking would require backend relevance data and ML models I can’t meaningfully prove in a static prototype. By contrast, upgrading `My jobs` with a **slide-over detail & follow-up drawer** stays on a single existing Handshake screen, makes the problem immediately clickable, and solves the spreadsheet workaround students currently build alongside Handshake.

### Key interactive features
- **Authentic Handshake student shell:** Left navigation rail (`Home`, `Jobs > My jobs`, `Events`, `Employers`, `Inbox`, `Career center`), crisp light canvas, obsidian ink (`#14151C`), deep teal accents (`#0B5D69`), and Handshake’s slanted-`H` lime brand mark (`#D3FB52`).
- **Compact “Needs attention” strip:** One-click filters for `saved closing soon`, `follow-ups due`, and `external to confirm`.
- **Enhanced `My jobs` table (responsive down to mobile cards):** Keeps Handshake’s familiar columns (`Company`, `Role`, `Date updated`, `Location`, `Status`) and adds **one high-signal column** (`Next step / pulse`), sortable headers, stage tabs with live counts, instant search (`/` shortcut), quick filter chips, and inline external-submit confirmation.
- **Slide-over Application Detail Drawer:** Click any row (or use `↑` / `↓` and `Esc`) to view:
  - **Submission snapshot:** Channel (`Handshake Direct`, `Greenhouse ATS`, `Workday External`, `iCIMS Sync`), exact resume version attached (editable for `Saved` roles), job ref ID, and a personal sub-stage selector (`Online assessment`, `Recruiter screen`, `Technical interview`, `Final round`, etc.).
  - **Response window meter:** Compares days since applying against a simulated typical campus response window and clearly marks it as a *Simulated estimate*.
  - **Follow-up composer:** Pre-filled draft with 3 tone presets (`Polite check-in`, `Post-fair reminder`, `Post-interview thank you`), `Copy text`, and simulated `Send via Handshake Inbox` (logs live into the `Inbox` view and clears the overdue nudge).
  - **Prep checklist, auto-saving private notes, and timeline:** Distinguishes `Synced` events from `Self-tracked` entries.
  - **Real withdraw rules:** Lets you withdraw `Handshake Direct` pending applications and explains why external/ATS-synced applications must be withdrawn directly with the employer.
- **`+ Add external job` modal & `Export CSV`:** Lets students track off-Handshake applications without a separate spreadsheet.
- **Extension states (`Demo view` menu):** Preview `Loading skeleton`, `Empty state`, `Error state` (with retry), and `Reset sample data`.

### How to run locally
This prototype has **zero build steps and zero external dependencies** (other than Google Fonts with system fallbacks).

```bash
git clone https://github.com/rayyanres/handshake-my-jobs-prototype.git
cd handshake-my-jobs-prototype
python3 -m http.server 4173
```

Then open `http://localhost:4173` (or open `index.html` directly in any browser).

### Publishing to a live public link
- **GitHub Pages:** Push to a public repo → *Settings → Pages → Deploy from branch (`main`, `/ (root)`)* — live in ~30 seconds with no build config.
- **Vercel / Netlify:** Import the repo with Framework Preset `Other` and Build Command empty.

---

## AI tools used & working rules

**Tools used:** Antigravity (AI coding assistant) for layout implementation, CSS token authoring, invented sample data generation, interactive state wiring, and QA testing via browser automation.

**Rules I follow when working with an agent:**
1. **Verify real product facts first:** Check current Handshake Help Center docs and release notes so the prototype doesn’t rebuild a feature Handshake already ships.
2. **Own the product scope:** Keep the prototype to one screen and one cohesive flow instead of letting the agent over-build a sprawling dashboard.
3. **Never put real personal data in prompts or code:** Use strictly invented names, `@example.com` emails, and synthetic IDs.
4. **Click through the actual rendered UI:** Inspect desktop, mobile, and edge states (loading, empty, error) rather than trusting generated code alone.
5. **Label simulated data honestly:** Any metric the real product would compute on the backend (like typical response windows) must be visibly labeled as simulated in the UI and README.

---

## One AI output I kept, changed, or threw out — and why

**Changed:** An early layout instinct was to put a multi-card analytics dashboard across the top of `My jobs` (total applications, response rate chart, interviews funnel, saved count). I **threw that out** and replaced it with a **single-row “Needs attention” strip** (`2 saved closing soon`, `3 follow-ups due`, `1 external to confirm`).

**Why:** Real Handshake students opening `My jobs` don’t need vanity KPI charts — they want to know *which role needs an action right now*. A thin clickable action bar matches Handshake’s calm, utility-first layout and keeps the actual table above the fold on laptop screens.

---

## One technical choice I made — and why

**Choice:** Zero-build **Vanilla HTML/CSS/JavaScript** with **client-side `localStorage` persistence** and **relative date generation** (`daysFromNow(offset)` in `js/data.js`).

- **Why Vanilla HTML/CSS/JS?** Keeping the project dependency-free makes the codebase easy for any reviewer to read in 5 minutes and lets it deploy directly to GitHub Pages, Vercel, or Netlify without a bundler or CI pipeline.
- **Why `localStorage`?** Notes, checklists, new external jobs, and sent follow-ups survive page refreshes so the prototype feels genuinely real while staying 100% private and local (with a one-click `Reset sample data` option).
- **Why relative dates?** Hard-coding a fixed calendar date causes `"Closes in 2 days"` badges to rot as soon as a reviewer opens the link next month. Computing dates relative to today keeps every deadline and response-window nudge accurate whenever it’s viewed.

---

## Assumptions made

1. **Simulated response windows:** Typical employer response times (e.g., `5–10 days`) are hard-coded estimates in `js/data.js`. In production, these would come from anonymized historical employer activity on Handshake (with a minimum sample-size threshold to avoid misleading small-sample estimates).
2. **Simulated Inbox send:** Clicking **Send via Handshake Inbox** doesn’t email a real recruiter; it writes a message into the local `Inbox` state and appends a timeline event.
3. **Single-student dataset:** No authentication or backend sync is modeled; one invented student profile (`Maya Chen`, Pacific State University ’27) is used.
4. **Public ATS rules:** External/Greenhouse/iCIMS withdrawal messaging mirrors Handshake’s published Help Center rules (November 2026).

---

## How I’d measure if this works better for students

If shipped as an A/B experiment on `My jobs`:
- **Saved-to-applied conversion within deadline:** Do fewer saved jobs expire unsubmitted after adding deadline badges?
- **Repeat visits & time-to-action:** Does the drawer reduce bounce back and forth between `My jobs`, job detail pages, and `Inbox`?
- **External confirmation completion rate:** What share of `Apply Externally` clicks get marked *Yes, applied* or *Not yet* within 7 days?
- **Follow-up quality (guardrail):** Track recruiter reply rate on sent follow-ups alongside spam/mute rate so nudges help students without flooding university recruiting teams.
