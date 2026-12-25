import type { Database, Lead, LeadSource, LeadStatus } from "./types";
import { LEAD_STATUSES } from "./types";

const DAY = 86_400_000;

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isFollowUpDue(lead: Lead, now: Date): boolean {
  if (!lead.nextFollowUpAt || lead.status === "won" || lead.status === "lost") return false;
  return new Date(lead.nextFollowUpAt).getTime() < startOfDay(now).getTime() + DAY;
}

/** Leads that have passed qualification, whatever happened afterwards. */
const PAST_QUALIFICATION: ReadonlySet<LeadStatus> = new Set([
  "qualified",
  "viewing",
  "negotiating",
  "won",
]);

export interface DashboardMetrics {
  total: number;
  newLeads: number;
  qualified: number;
  booked: number;
  followUpsDue: number;
  medianResponseMinutes: number | null;
  daily: { day: string; inquiries: number; answered: number }[];
  sources: { source: LeadSource; count: number }[];
  pipeline: { status: LeadStatus; count: number }[];
}

export function dashboardMetrics(db: Database, days: number, now: Date): DashboardMetrics {
  const from = startOfDay(now).getTime() - (days - 1) * DAY;
  const inRange = db.leads.filter((l) => new Date(l.createdAt).getTime() >= from);

  // Short ranges are charted per day, long ranges per week.
  const bucket = days > 31 ? 7 : 1;
  const daily = Array.from({ length: Math.ceil(days / bucket) }, (_, i) => {
    const start = new Date(from);
    start.setDate(start.getDate() + i * bucket);
    const end = new Date(start);
    end.setDate(end.getDate() + bucket);
    const leads = inRange.filter((l) => {
      const at = new Date(l.createdAt);
      return at >= start && at < end;
    });
    return {
      day: start.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      inquiries: leads.length,
      answered: leads.filter((l) => l.firstResponseAt).length,
    };
  });

  const waits = inRange
    .flatMap((l) =>
      l.firstResponseAt ? [(Date.parse(l.firstResponseAt) - Date.parse(l.createdAt)) / 60_000] : [],
    )
    .sort((a, b) => a - b);
  const mid = Math.floor(waits.length / 2);
  const median = waits.length
    ? waits.length % 2
      ? waits[mid]!
      : (waits[mid - 1]! + waits[mid]!) / 2
    : null;

  const sources = new Map<LeadSource, number>();
  for (const l of inRange) sources.set(l.source, (sources.get(l.source) ?? 0) + 1);

  const ids = new Set(inRange.map((l) => l.id));
  return {
    total: inRange.length,
    newLeads: inRange.filter((l) => l.status === "new").length,
    qualified: inRange.filter((l) => PAST_QUALIFICATION.has(l.status)).length,
    booked: db.appointments.filter((a) => a.status !== "cancelled" && ids.has(a.leadId)).length,
    followUpsDue: db.leads.filter((l) => isFollowUpDue(l, now)).length,
    medianResponseMinutes: median,
    daily,
    sources: [...sources]
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count),
    pipeline: LEAD_STATUSES.map((status) => ({
      status,
      count: inRange.filter((l) => l.status === status).length,
    })),
  };
}
