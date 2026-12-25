# Design audit: AI LeadFlow

Audited on the running build at 1366×768 (typical for screen recording), plus 834px and 390px.

## Current strengths

- Coherent neutral palette with one brand violet and the Automeva navy.
- Business rules are real: qualification, slot availability and linked record updates.
- The qualification panel quoting the buyer's words is a distinctive idea worth building on.
- No console errors; axe clean; storyline completes and resets.

## Weaknesses

- The overview opens with five equal numbers. A visitor cannot see the journey from inquiry to viewing.
- Nothing on the overview says what needs doing now.
- At 768px tall, pipeline, viewings and activity are mostly below the fold.
- The leads table wraps property names and column headings, so rows have uneven heights.
- The conversation screen spends about 150px on a page heading, squeezing the chat.
- A new inquiry appears fully formed; the assistant's first reply is not seen arriving.
- Booking ends with a closing dialog and a small toast: a weak finish for the key moment.
- No welcome or presenter support; the guide is a drawer that hides the screen being shown.

## Navigation

- Flat list of seven items with no grouping; sidebar cannot be collapsed to give the demo room.
- No breadcrumbs, notifications or profile menu in the top bar.
- Search finds records only; it cannot jump to screens or start actions.

## Component inconsistencies

- Dialogs and drawers animate in but vanish instantly on close.
- Icon-only buttons have no tooltips.
- Hover treatment differs between tables, lists and cards.
- Cancelling a viewing happens with no confirmation.

## Animation opportunities

Page and section entrance; dialog and drawer exit; count-up figures; chart and bar growth; typing and
message arrival; criteria lighting up as they are captured; booking success; highlight on the record
that just changed; workflow run progress.

## Interaction improvements

Command palette (Ctrl/⌘ K), notifications, stage tracker in the conversation, booking confirmation
screen, guide bar with a talking point and next action.

## Responsive issues

- Tablet and phone work, but the conversation list collapses to a plain select with no stage context.
- A guide bar must not cover reply buttons on phones.

## Sample data issues

- Several leads show the same "5 min ago" last activity.
- "Won" leads have no viewing on record.
- Seeded viewings and the default booking date can fall on weekends or Christmas Day.

## Recommended visual direction

Keep the identity; make the **journey** the organising idea. The same four stages (inquiry, answered,
qualified, viewing) appear on the overview, in the conversation and in the guide, so a prospect
learns the product's story once. Calm surfaces, navy and violet, motion only where something changed.

## Priorities

1. Demo workflow: welcome, guide bar, conversation, booking finish.
2. Overview: journey hero and attention list, above the fold.
3. Shell: grouped collapsible sidebar, breadcrumbs, command palette, notifications, profile.
4. Motion system with reduced-motion support.
5. Tables, data consistency, confirmations.

## Outcome

| Priority        | Done                                                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Demo workflow   | Welcome screen, dismissible guide bar with talking points, reply arriving live, stage tracker, captured criteria highlighted, booking confirmation screen |
| Overview        | Animated journey hero and attention list above the fold at 1366×768                                                                                       |
| Shell           | Grouped collapsible sidebar, breadcrumbs, command palette, notifications, account menu, sample-data label                                                 |
| Motion          | Page entrance, dialog and drawer exit, count-up, bar and chart growth, status pop, row highlight, run progress; reduced motion honoured                   |
| Data and tables | Single-line rows, business-day viewings, completed viewings for won leads, varied activity times, two-click cancel                                        |

### Verified

Type check, lint, 33 tests and production build. Chromium walkthrough of the guided storyline,
reset and repeat with no console errors; keyboard-only run of the storyline; reduced motion; axe on
all screens, dialogs and popovers with no violations after fixes; layouts at 1920, 1366, 1024, 834
and 390px with no horizontal page overflow.

### Remaining

Not tested in Safari, Firefox, with a screen reader or on physical devices. Animation smoothness was
not measured, and no screen recording was made. At 1366×768 the lower dashboard panels need a
scroll. On phones the guide bar hides its talking point.

## Later change

The illustrations were replaced with stock photos and the logo with a real estate icon.
