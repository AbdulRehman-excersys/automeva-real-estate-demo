# Automeva AI LeadFlow: Demo Plan

Status legend: `[ ]` not started, `[x]` done. Progress is recorded in section 22.

## 1. Product vision and demo objectives
AI LeadFlow keeps every property inquiry answered, qualified and followed up from one workspace.
The demo must, in 3 to 5 minutes: (a) show an inquiry arriving, (b) show an assistant qualifying it,
(c) book a viewing, (d) show the CRM record, timeline and dashboard updating by themselves.
It is a sales asset, so credibility matters more than feature count.

## 2. Target customers and ideal customer profile
Independent agencies and brokerages with 5 to 50 agents, receiving 100+ inquiries a month from
portals, their website, ads and messaging apps, in the US, UK, Europe and the UAE.
Buyer: owner or brokerage manager. Daily users: sales managers, agents, operations.

## 3. Business problems being solved
- Inquiries arrive in several places and some are never answered.
- First responses are slow outside office hours.
- Agents spend time on leads with no budget fit or timeline.
- Follow-ups depend on memory.
- Managers cannot see the pipeline without asking.
No conversion, revenue or time-saving figures are claimed anywhere in the product.

## 4. Product positioning and value proposition
"Answer, qualify and book from one place." It assists agents and does not replace them:
the assistant collects facts, an agent owns the relationship.

## 5. Demo user personas
Demo brokerage (fictional): **Northgate & Vale**, Austin, Texas, USD.
- Olivia Hart, brokerage manager (the signed-in user): watches pipeline and response.
- Marcus Reed, Sofia Alvarez, Daniel Okafor, Hannah Lindqvist: agents.
- Jordan Ellis, buyer: the storyline lead.

## 6. Core features and user journeys
1. Triage: overview → due follow-ups → lead → act.
2. Qualify: simulate inquiry → conversation → qualification summary.
3. Book: qualified lead → schedule viewing → confirmation.
4. Manage: search, filter, sort, reassign, change status, add notes.
5. Automate: toggle and run workflows, read run history.
6. Repeat: reset demo.

## 7. Screen and page inventory
| Route | Screen |
|---|---|
| `/` | Overview dashboard |
| `/leads` | Leads table |
| `/leads/[leadId]` | Lead detail |
| `/conversations` | AI conversation workspace |
| `/appointments` | Viewings and booking |
| `/automations` | Automation center |
| `/properties` | Listings |
| `/settings` | Demo configuration |
Global: sidebar, top bar (search, demo guide, reset), booking dialog, toasts, 404, error page.

## 8. UI/UX design direction
- Identity comes from the existing Automeva brand: the deep navy of the logo (`#122033`) for the
  sidebar, brand violet (`#6D34F2`) for actions, logo cyan (`#1C9FD6`) as the second data colour.
  Cool neutral canvas `#F6F7F9`, white surfaces, hairline borders `#E4E7EC`.
  The website's cream paper is deliberately not used: a daily work tool needs a neutral surface.
- Type: Hanken Grotesk (Automeva's website body face), self-hosted, tabular numerals for figures.
- Radius: 6px controls, 10px panels, pill only for statuses. Shadows only on floating layers.
- Signature element: the **qualification sheet**. It fills in beside the conversation, each fact
  with the buyer's own words as evidence, then gives a verdict with reasons. Everything else is quiet.
- Motion only in response to actions (messages, dialogs, workflow steps). Reduced motion respected.

## 9. Technology stack
| Choice | Why |
|---|---|
| Next.js 16 App Router, React 19 | Preferred stack, file routing, simple deploy |
| TypeScript 5 strict | TS 7 is not yet supported by the lint tooling |
| Tailwind CSS 4 | Design tokens in CSS |
| Radix primitives, shadcn-style local components | Accessible dialogs, menus, switches, owned in repo |
| Lucide, Recharts | Icons and charts |
| React Hook Form + Zod | Booking and settings validation |
| Zustand (persist) | State is shared across routes and must survive reload |
| Sonner | Toasts |
| Vitest + Testing Library | Logic and critical UI tests |
ESLint 9 is used because Next's lint plugins do not yet all support ESLint 10.

## 10. Application architecture
Client-rendered demo with no backend. Dependencies point one way:

`app (routes) → features → store → services → domain`, with `data` providing the seed.

- `domain`: types and pure rules (qualification, slots, metrics). No React.
- `services`: pure commands `(database, input) → database`. All side effects on records live here,
  so one action updates lead, timeline, conversation and workflow history together.
- `store`: holds the database snapshot, calls services, persists through a safe storage
  adapter. A production version replaces this layer with API calls.

## 11. Folder structure
```
src/
  app/            routes, layout, error and not-found
  components/ui/  design-system primitives
  components/layout/  shell, sidebar, top bar, demo guide
  features/       dashboard, leads, conversation, appointments, automations, properties, settings
  domain/  services/  data/  store/  lib/  hooks/
public/properties/  local listing artwork
tests/
```

## 12. Component architecture
Primitives (Button, Panel, Badge, Dialog, Menu, Field) know nothing about real estate.
Feature components compose them and read the store through narrow selectors. Routes only compose
features. Business rules never sit in JSX.

## 13. Data models and relationships
`Lead` 1→1 `Property` (interest), 1→1 `Agent` (owner, optional), 1→n `Activity`, `Note`,
`Message`, `Appointment`. `Appointment` → `Lead`, `Property`, `Agent`.
`Automation` 1→n `AutomationRun` (run → optional `Lead`). `Settings` is a singleton.
All links are by stable string ID.

## 14. Mock data strategy
A seed function builds about 30 leads, 8 properties, 4 agents, appointments, activity, messages and
run history **relative to the current date**, so the demo never looks stale. Fictional names,
`example.com` emails, 555-01xx phone numbers. Listing images are local Unsplash stock photos:
no licensing risk and no broken URLs, with a fallback component anyway.

## 15. AI conversation simulation strategy
A deterministic script, no model call. The assistant asks intent, budget, area and timeline.
The presenter picks the buyer's reply (or uses Auto-play). Budget and timeline offer an alternative
reply so the qualification rules visibly produce a different verdict.
Rules: buying or renting known, budget at least 90% of asking price, area captured, timeline within
6 months. All met → Qualified; otherwise → Nurturing with reasons shown.
The screen is labelled "Simulated conversation".

## 16. Appointment scheduling simulation
Booking: lead, property, agent, date, time slot. Slots are derived from working hours minus the
agent's existing viewings and past times. Confirming updates lead status, timeline, conversation
(confirmation message) and workflow history. Pending viewings can be confirmed, completed or cancelled.
Times are the browser's local time.

## 17. State management approach
One Zustand store with a versioned persisted snapshot. UI-only state (filters, open dialogs) stays
local. Corrupt or unavailable storage falls back to a fresh seed. Reset replaces the snapshot.

## 18. Responsive design strategy
Desktop first. ≥1024px fixed sidebar; below that a drawer. Tables become stacked cards under
768px. Lead detail and conversation go from multi-column to single column or tabs.
Verified at 1440, 1280, 834 and 390px widths.

## 19. Accessibility requirements
Target WCAG 2.1 AA: keyboard operable, visible focus, labelled controls, dialog focus trapping,
status never shown by colour alone, text equivalents for charts, live region for new messages,
reduced motion honoured, skip link.

## 20. Security considerations and demo limitations
No authentication, network calls, secrets or real personal data. React escapes all user text;
no raw HTML injection. Data lives in one browser's localStorage. No real messages are sent.
Not production software: no multi-user, permissions, audit log, consent capture or server validation.

## 21. Testing strategy
Vitest for qualification, slots, metrics, services and seed integrity; Testing Library for the
conversation flow and booking validation; type check, lint, production build; scripted browser
walkthrough of the storyline with console-error capture and screenshots at four widths.

## 22. Development phases
- [x] 1. Inspection and planning
- [x] 2. Design system and foundation
- [x] 3. Core screens
- [x] 4. Interactive workflow
- [x] 5. Polish and QA


### Decisions recorded during the build
- Primitives are hand-written in the shadcn style (same Radix base) rather than added by its CLI.
- Vitest 5 and jsdom 26 (jsdom 31 needs a newer Node patch release than the project requires).
- Lead detail is a full page, not a drawer, so it can be linked and shown on its own.
- Leads switch from table to cards below 1024px (changed from 768px: the table was cramped on tablets).
- No separate repository interface: the persisted store plus pure services is the seam.
- Test runs of workflows never change lead status, so they are safe mid-presentation.

### Verification performed
Type check, lint, 26 tests and production build pass. Browser walkthrough (Chromium) of the
storyline, reload persistence and reset with no console errors; layouts checked at 1440, 1280, 834
and 390px; axe reports no violations on the eight screens. Not tested in Safari or Firefox, with a
screen reader, or on physical devices.

### Phase 6: design and interaction enhancement
- [x] Audit (`design-audit.md`), shell, motion system, overview, guided demo, data consistency.
- Added dependencies: Radix Popover and Tooltip. Motion is CSS only.
- The guide drawer was replaced by a docked guide bar, so it never covers the screen being shown.
- The top-bar search was replaced by a command palette.
- The guide and welcome preferences are stored separately from demo data, so reset keeps them.
- Current check counts: 33 tests; layouts at 1920, 1366, 1024, 834 and 390px.

### Phase 7: client feedback
- [x] Next.js dev badge off, real estate icon, stock property photos.
- [x] Viewing feedback (offer, deciding, not a fit), matching homes, reminder entry, financing note.
- Saved demo data moved to version 2, so older browser data is replaced with fresh sample data.

### Phase 8: what a presenter gets asked
- [x] Written buyer agreement required before a sale viewing (simulated signing).
- [x] Text consent recorded per lead; follow-up warns when there is none.
- [x] Deal tracker from offer or application to fee received. Tracking only, no payments.
- [x] Expected and received commission on the overview; `presenter-notes.md`.

### Phase 9: presenter feedback
- [x] Buyer agreement before viewings is now an optional setting, off by default.
- [x] Offer amount, commission percentage and deposit are typed in; default rate in Settings.

## 23. Acceptance criteria for each phase
1. Plan covers all 24 sections; no unrelated file touched.
2. Strict TypeScript builds; shell and primitives render at all widths.
3. Every route renders realistic data with empty states.
4. The 10-step storyline completes from reset, survives reload, and can be reset.
5. Type check, lint, tests and build pass; no console errors; no broken images or dead controls.

## 24. Future production roadmap
1. Backend (PostgreSQL), authentication, roles, multi-tenant isolation.
2. Lead intake: web forms, portal feeds, ad lead forms.
3. Messaging: email, SMS, WhatsApp with consent, opt-out and audit log.
4. LLM assistant with guardrails, human handover, evaluation set, fair-housing compliance review.
5. Calendar and CRM sync, job queue for automations.
6. Reporting, localisation (currency, time zone, language), GDPR/UK GDPR/CCPA tooling.
