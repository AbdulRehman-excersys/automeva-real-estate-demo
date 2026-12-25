import { isFollowUpDue } from "./metrics";
import type { Database, Lead, LeadSource, LeadStatus } from "./types";
import { LEAD_STATUSES } from "./types";

export type SortKey = "name" | "status" | "createdAt" | "lastActivityAt" | "nextFollowUpAt";

export interface LeadQuery {
  search: string;
  status: LeadStatus | "all";
  source: LeadSource | "all";
  ownerId: string | "all" | "unassigned";
  dueOnly: boolean;
  sort: SortKey;
  direction: "asc" | "desc";
}

export const DEFAULT_QUERY: LeadQuery = {
  search: "",
  status: "all",
  source: "all",
  ownerId: "all",
  dueOnly: false,
  sort: "lastActivityAt",
  direction: "desc",
};

export function queryLeads(db: Database, query: LeadQuery, now: Date): Lead[] {
  const titles = new Map(db.properties.map((p) => [p.id, p.title]));
  const needle = query.search.trim().toLowerCase();

  const matches = db.leads.filter(
    (l) =>
      (query.status === "all" || l.status === query.status) &&
      (query.source === "all" || l.source === query.source) &&
      (query.ownerId === "all" ||
        (query.ownerId === "unassigned" ? l.ownerId === null : l.ownerId === query.ownerId)) &&
      (!query.dueOnly || isFollowUpDue(l, now)) &&
      (!needle ||
        [l.name, l.email, l.phone, titles.get(l.propertyId) ?? ""].some((v) =>
          v.toLowerCase().includes(needle),
        )),
  );

  const sign = query.direction === "asc" ? 1 : -1;
  return matches.sort((a, b) => {
    const { sort } = query;
    if (sort === "status")
      return sign * (LEAD_STATUSES.indexOf(a.status) - LEAD_STATUSES.indexOf(b.status));
    const x = a[sort];
    const y = b[sort];
    // Leads without a follow-up stay at the end in both directions.
    if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
    return sign * x.localeCompare(y);
  });
}
