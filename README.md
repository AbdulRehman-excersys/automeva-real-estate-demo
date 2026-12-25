# Automeva AI LeadFlow (demo)

An interactive demo of AI-assisted lead management for real estate businesses. It runs entirely in
the browser with fictional data: no backend, API keys or external services.

## Run it

Requires Node.js 22.12 or newer (`node -v`).

```bash
cd ~/AbdulRehman/automeva-real-estate-demo
npm install
npm run dev          # http://localhost:3000
```

For client presentations use the production build, which is faster:

```bash
npm run build && npm start
```

## Check it

| Command             | What it does                          |
| ------------------- | ------------------------------------- |
| `npm run typecheck` | Strict TypeScript                     |
| `npm run lint`      | ESLint (Next.js and TypeScript rules) |
| `npm test`          | Vitest and Testing Library            |
| `npm run build`     | Production build                      |
| `npm run check`     | All of the above                      |

## The 3 to 5 minute demo

Before recording: use a 1366×768 or larger window, open the account menu → **Reset demo**, then
**Show welcome screen** if you want the video to open on it.

1. Welcome screen → **Start guided demo**. A guide bar appears at the bottom with a talking point
   and one next action for each step.
2. **Overview**: the journey from inquiry to viewing, then "Needs your attention".
3. **Simulate new inquiry**. Jordan Ellis asks about Juniper Court and the assistant's reply arrives.
4. Click Jordan's replies (or **Auto-play**). The stage tracker and **Qualification** panel fill in.
5. **Schedule viewing** → **Send and sign (simulated)** → pick a time → **Confirm viewing**. The confirmation lists what was updated.
6. **View lead record**, then **Show the overview** from the guide bar.

After booking, open the lead: **Other homes within budget** and **After the viewing, how did it go?**
show what happens next. Choosing **Wants to make an offer** moves the lead to Negotiating.

The guide bar can be closed at any time and reopened with **Guided demo** in the top bar.
**Ctrl K** (⌘K on a Mac) searches records and jumps to screens. To show that the rules are real,
choose "Around $500,000" or "about a year": the lead moves to Nurturing with the reason shown.

See `presenter-notes.md` for the full path through deal and payment tracking and answers to likely
questions.

## Architecture

`app → features → store → services → domain`, with `data` providing the sample records.

| Path             | Contents                                                                         |
| ---------------- | -------------------------------------------------------------------------------- |
| `src/domain`     | Types and pure rules: qualification, slots, metrics, lead search, storyline      |
| `src/services`   | Commands `(database, input) → database`; one action updates every related record |
| `src/data`       | Seed data (dated relative to today) and the conversation script                  |
| `src/store`      | Zustand store and safe localStorage persistence                                  |
| `src/features`   | One folder per screen                                                            |
| `src/components` | Design-system primitives and the app shell                                       |
| `tests`          | Domain, service and UI tests                                                     |

To move to a real backend, keep `domain`, replace the store's `apply` calls with API calls and run
the service logic on the server.

## Simulated and implemented

| Implemented                               | Simulated                                      |
| ----------------------------------------- | ---------------------------------------------- |
| Search, filters, sorting, pagination      | The AI assistant (a fixed script, no model)    |
| Status, owner, notes, timeline            | Sending messages, follow-ups and confirmations |
| Qualification rules and slot availability | Automation runs (no email, SMS or CRM)         |
| Form validation, persistence, reset       | Agent calendars                                |

## Design system

Tokens and motion live in `src/app/globals.css` (`@theme`). Micro-interactions run 150 to 250ms,
drawers and entrances a little longer, and `prefers-reduced-motion` turns movement off. See
`design-audit.md` for the reasoning.

## Not in this demo

A live deployment would typically add listing (MLS) feeds, real SMS, WhatsApp and email with
recorded consent, calendar sync, missed-call follow-up, a seller pipeline, and a fair-housing
compliance review of what the assistant says.

## Limitations

- No authentication, permissions or server. Data is per browser.
- Only the Jordan Ellis conversation is scripted; other threads are history plus follow-ups.
- A **Test run** records a history and timeline entry but changes no status and sends nothing.
- The follow-up reminder workflow does not fire on a timer.
- One market: Austin, Texas, US dollars, English, browser time zone.
- Listing photos are stock images from Unsplash (see `public/properties/CREDITS.md`), not the
  addresses shown.
- No dark theme. Holiday handling covers only 1 January, 4 July and 25 December.
- Notifications are built from the demo's own activity; there is no push or email.
- The sample figures (including reply time) are invented. Do not quote them as results.
- `npm audit` reports a high-severity advisory in `parse5`, pulled in by `jsdom`. It is used only by
  tests, not by the app. Upgrading to jsdom 31 fixes it but requires Node 22.22.2 or newer.

See `plan.md` for product decisions and the production roadmap.
# automeva-real-estate-demo
