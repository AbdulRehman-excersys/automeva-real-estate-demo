import { addBusinessDays } from "@/domain/calendar";
import { defaultRate } from "@/domain/deals";
import { startOfDay } from "@/domain/metrics";
import type {
  Activity,
  Appointment,
  AutomationId,
  AutomationRun,
  Database,
  DealStage,
  Lead,
  LeadSource,
  LeadStatus,
  Message,
  Note,
} from "@/domain/types";
import { formatMoney } from "@/lib/format";
import { AGENTS, AUTOMATIONS, DEFAULT_SETTINGS, PROPERTIES } from "./catalog";

/** name, status, source, property, owner (-1 = none), age in days, budget ratio, timeline months */
type Row = [string, LeadStatus, LeadSource, string, number, number, number, number];

const ROWS: Row[] = [
  ["Priya Raman", "new", "Zillow", "rainey", -1, 0, 0, 0],
  ["Caleb Whitfield", "new", "Facebook Ads", "eastloft", -1, 0, 0, 0],
  ["Amara Nwosu", "contacted", "Website", "hyde", 1, 1, 0, 0],
  ["Lucas Berger", "contacted", "Google Ads", "bluebonnet", 0, 1, 0, 0],
  ["Elena Petrova", "qualified", "Referral", "bluebonnet", 1, 2, 1.04, 3],
  ["Theo Lindgren", "nurturing", "Realtor.com", "hyde", 0, 2, 0.7, 9],
  ["Maya Castellanos", "viewing", "Website", "rainey", 1, 3, 1.0, 2],
  ["Omar Haddad", "negotiating", "Referral", "cedar", 3, 4, 0.98, 2],
  ["Grace Holloway", "qualified", "Zillow", "hyde", 0, 4, 1.02, 4],
  ["Noah Feldman", "viewing", "Google Ads", "bluebonnet", 0, 5, 0.96, 3],
  ["Isabella Rossi", "contacted", "WhatsApp", "eastloft", 2, 6, 0, 0],
  ["Ethan Brooks", "nurturing", "Facebook Ads", "rainey", 1, 7, 0.75, 12],
  ["Zara Sheikh", "qualified", "Website", "juniper", 1, 8, 0.99, 5],
  ["Liam O'Connor", "lost", "Zillow", "domain", 2, 9, 1.0, 1],
  ["Chloe Martin", "viewing", "Realtor.com", "juniper", 0, 10, 1.01, 3],
  ["Mateo Silva", "won", "Referral", "domain", 2, 12, 1.05, 1],
  ["Freya Andersen", "contacted", "Website", "travis", 3, 13, 0, 0],
  ["Julian Park", "negotiating", "Google Ads", "bluebonnet", 1, 15, 0.97, 2],
  ["Nadia Karim", "won", "Website", "travis", 3, 17, 1.0, 2],
  ["Samuel Osei", "nurturing", "Zillow", "cedar", 3, 19, 0.6, 8],
  ["Ruby Callahan", "qualified", "Facebook Ads", "eastloft", 2, 21, 1.08, 2],
  ["Victor Hale", "lost", "Google Ads", "hyde", 0, 24, 0.65, 14],
  ["Anika Sorensen", "viewing", "Website", "hyde", 1, 26, 0.95, 4],
  ["Dylan Mercer", "nurturing", "WhatsApp", "domain", 2, 33, 0.8, 7],
  ["Sienna Clarke", "won", "Realtor.com", "rainey", 1, 38, 1.0, 1],
  ["Hugo Laurent", "lost", "Website", "juniper", 0, 45, 0.7, 10],
  ["Imani Carter", "contacted", "Zillow", "bluebonnet", 0, 52, 0, 0],
  ["Felix Novak", "qualified", "Referral", "juniper", 1, 61, 0.93, 6],
  ["Leah Goldberg", "won", "Google Ads", "eastloft", 2, 70, 1.1, 1],
  ["Aaron Vale", "lost", "Facebook Ads", "domain", 2, 80, 0.9, 9],
];

const HOUR = 3_600_000;

export function createSeed(now: Date): Database {
  const today = startOfDay(now);
  const iso = (ms: number) => new Date(ms).toISOString();
  /** Local time `hour` on the day `offset` days from today. */
  const at = (offset: number, hour: number, minute = 0) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    d.setHours(hour, minute);
    return d.toISOString();
  };

  const leads: Lead[] = [];
  const activities: Activity[] = [];
  const messages: Message[] = [];
  const runs: AutomationRun[] = [];

  const activity = (
    leadId: string,
    kind: Activity["kind"],
    summary: string,
    ms: number,
    actor: string,
  ) =>
    activities.push({ id: `act-${activities.length}`, leadId, kind, summary, actor, at: iso(ms) });
  const run = (automationId: AutomationId, leadId: string, ms: number, detail: string) =>
    runs.push({
      id: `run-${runs.length}`,
      automationId,
      leadId,
      at: iso(ms),
      outcome: "success",
      detail,
    });

  ROWS.forEach(([name, status, source, key, owner, age, ratio, months], i) => {
    const property = PROPERTIES.find((p) => p.id === `prop-${key}`)!;
    const id = `lead-${String(i + 1).padStart(3, "0")}`;
    const first = name.split(" ")[0]!;
    // Today's leads are placed shortly before "now" so they are never in the future.
    const created =
      age === 0
        ? now.getTime() - (i + 1) * 0.6 * HOUR
        : Date.parse(at(-age, 8 + (i % 11), (i * 7) % 60));
    const answeredAt = status === "new" ? null : created + (2 + (i % 6)) * 60_000;
    // Capped at a different point for each lead so "last activity" reads naturally.
    const last = Math.min(
      now.getTime() - (20 + i * 47) * 60_000,
      created + Math.min(age, 1 + (i % 5)) * 20 * HOUR + HOUR / 4,
    );
    const closed = status === "won" || status === "lost";
    const budget = ratio ? Math.round((property.price * ratio) / 50) * 50 : undefined;

    leads.push({
      id,
      name,
      email: `${name
        .toLowerCase()
        .replace(/[^a-z ]/g, "")
        .replace(" ", ".")}@example.com`,
      phone: `(512) 555-${String(143 + i).padStart(4, "0")}`,
      status,
      source,
      propertyId: property.id,
      ownerId: owner < 0 ? null : AGENTS[owner]!.id,
      qualification: budget
        ? {
            intent: property.listing === "rent" ? "rent" : "buy",
            budget,
            location: property.neighborhood,
            timelineMonths: months,
          }
        : {},
      createdAt: iso(created),
      firstResponseAt: answeredAt ? iso(answeredAt) : null,
      lastActivityAt: iso(Math.max(last, answeredAt ?? created)),
      nextFollowUpAt: closed ? null : at(status === "new" ? 0 : (i % 6) - 1, 10),
    });

    activity(id, "inquiry", `Inquiry about ${property.title} from ${source}`, created, name);
    messages.push({
      id: `msg-${id}-1`,
      leadId: id,
      from: "lead",
      body: `Hi, I'm interested in ${property.title}. Could you share more details?`,
      at: iso(created),
    });
    if (!answeredAt) return;
    messages.push({
      id: `msg-${id}-2`,
      leadId: id,
      from: "assistant",
      body: `Hello ${first}, thanks for asking about ${property.title}. Are you planning to ${property.listing === "rent" ? "rent" : "buy"}, and when would you like to move?`,
      at: iso(answeredAt),
    });
    activity(id, "message", "First reply sent (simulated)", answeredAt, "AI assistant");
    run("inquiry-response", id, answeredAt, `Replied to ${name}`);
    if (budget) {
      const assessed = answeredAt + 6 * 60_000;
      messages.push({
        id: `msg-${id}-3`,
        leadId: id,
        from: "lead",
        body: `We can go up to ${formatMoney(budget)}${property.listing === "rent" ? " a month" : ""}, ideally moving in about ${months} month${months === 1 ? "" : "s"}.`,
        at: iso(assessed),
      });
      activity(id, "automation", "Qualification recorded", assessed, "AI assistant");
      run("lead-qualification", id, assessed, `Assessed ${name}`);
      run("crm-update", id, assessed + 1000, `Updated record for ${name}`);
    }
  });

  const leadId = (name: string) => leads.find((l) => l.name === name)!.id;
  const onBusinessDay = (offset: number, hour: number) => {
    const day = addBusinessDays(today, offset);
    day.setHours(hour, 0);
    return day.toISOString();
  };
  const booking = (
    name: string,
    offset: number,
    hour: number,
    status: Appointment["status"],
    notes = "",
  ): Appointment => {
    const lead = leads.find((l) => l.id === leadId(name))!;
    return {
      id: `apt-${lead.id}`,
      leadId: lead.id,
      propertyId: lead.propertyId,
      agentId: lead.ownerId!,
      startsAt: onBusinessDay(offset, hour),
      status,
      notes,
    };
  };
  const appointments = [
    booking("Maya Castellanos", 1, 11, "confirmed", "Wants to see the parking space."),
    booking("Noah Feldman", 2, 14, "pending"),
    booking("Chloe Martin", 3, 10, "confirmed"),
    booking("Anika Sorensen", 5, 15, "pending", "Bringing a family member."),
    booking("Omar Haddad", -1, 13, "completed"),
    booking("Julian Park", -4, 16, "completed"),
    booking("Liam O'Connor", -6, 9, "cancelled"),
    booking("Mateo Silva", -7, 10, "completed"),
    booking("Nadia Karim", -10, 14, "completed"),
    booking("Sienna Clarke", -22, 11, "completed"),
    booking("Leah Goldberg", -40, 15, "completed"),
  ];
  for (const a of appointments) {
    const lead = leads.find((l) => l.id === a.leadId)!;
    const bookedAt = Math.min(
      now.getTime() - HOUR,
      Date.parse(lead.createdAt) + 12 * HOUR,
      Date.parse(a.startsAt) - HOUR,
    );
    activity(a.leadId, "appointment", "Viewing booked", bookedAt, "Automation");
    run("booking-confirmation", a.leadId, bookedAt, `Confirmation sent to ${lead.name}`);
  }

  // Compliance and deal records that follow from each sample lead's history.
  const DEALS: Record<string, DealStage> = {
    "Omar Haddad": "contract",
    "Julian Park": "offer",
    "Mateo Silva": "paid",
    "Nadia Karim": "paid",
    "Sienna Clarke": "paid",
    "Leah Goldberg": "paid",
  };
  for (const lead of leads) {
    const property = PROPERTIES.find((p) => p.id === lead.propertyId)!;
    if (lead.source !== "Zillow" && lead.source !== "Realtor.com") {
      lead.smsConsentAt = lead.createdAt;
    }
    const stage = DEALS[lead.name];
    if (stage) {
      const amount = property.price;
      lead.deal = {
        stage,
        amount,
        rate: defaultRate(property, DEFAULT_SETTINGS),
        updatedAt: lead.lastActivityAt,
      };
    }
    const toured =
      ["viewing", "negotiating", "won"].includes(lead.status) ||
      appointments.some((a) => a.leadId === lead.id);
    if (toured && property.listing === "sale") lead.agreementSignedAt = lead.createdAt;
  }

  const note = (name: string, body: string, author: string, n: number): Note => ({
    id: `note-${n}`,
    leadId: leadId(name),
    body,
    author,
    at: at(-1, 17, n),
  });
  const notes = [
    note(
      "Elena Petrova",
      "Referred by a past client. Prefers a phone call after 5 pm.",
      "Sofia Alvarez",
      1,
    ),
    note(
      "Omar Haddad",
      "Offer discussion after the viewing. Waiting on lender letter.",
      "Hannah Lindqvist",
      2,
    ),
    note("Maya Castellanos", "Works downtown and wants a short commute.", "Sofia Alvarez", 3),
  ];

  run(
    "follow-up-reminder",
    leadId("Theo Lindgren"),
    Date.parse(at(-1, 9)),
    "Reminder sent to Marcus Reed",
  );
  run(
    "viewing-invitation",
    leadId("Elena Petrova"),
    Date.parse(at(-1, 12)),
    "Invited Elena Petrova to view",
  );

  return {
    agents: AGENTS,
    properties: PROPERTIES,
    leads,
    activities,
    notes,
    messages,
    appointments,
    automations: AUTOMATIONS,
    runs,
    settings: DEFAULT_SETTINGS,
    simulation: null,
  };
}
