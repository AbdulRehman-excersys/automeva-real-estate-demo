import { isFollowUpDue, startOfDay } from "./metrics";
import type { Database, Lead } from "./types";

const DAY = 86_400_000;
const PAST_QUALIFICATION = new Set<Lead["status"]>(["qualified", "viewing", "negotiating", "won"]);

export interface Journey {
  inquiries: number;
  answered: number;
  qualified: number;
  viewing: number;
}

/** How far the leads from the last `days` days got. Each stage is a subset of the one before. */
export function journey(db: Database, days: number, now: Date): Journey {
  const from = startOfDay(now).getTime() - (days - 1) * DAY;
  const withViewing = new Set(
    db.appointments.filter((a) => a.status !== "cancelled").map((a) => a.leadId),
  );
  const inquiries = db.leads.filter((l) => Date.parse(l.createdAt) >= from);
  const answered = inquiries.filter((l) => l.firstResponseAt);
  const qualified = answered.filter(
    (l) => PAST_QUALIFICATION.has(l.status) || withViewing.has(l.id),
  );
  return {
    inquiries: inquiries.length,
    answered: answered.length,
    qualified: qualified.length,
    viewing: qualified.filter((l) => withViewing.has(l.id)).length,
  };
}

export interface Task {
  id: string;
  leadId: string;
  title: string;
  detail: string;
  urgency: "now" | "today";
}

/** What a manager should act on, most urgent first. */
export function attentionList(db: Database, now: Date): Task[] {
  const name = (id: string) => db.leads.find((l) => l.id === id)?.name ?? "Unknown lead";
  const open = db.leads.filter((l) => l.status !== "won" && l.status !== "lost");

  const unanswered: Task[] = open
    .filter((l) => !l.firstResponseAt)
    .map((l) => ({
      id: `reply-${l.id}`,
      leadId: l.id,
      title: `Reply to ${l.name}`,
      detail: `New ${l.source} inquiry, not answered yet`,
      urgency: "now",
    }));
  const pending: Task[] = db.appointments
    .filter((a) => a.status === "pending" && new Date(a.startsAt) > now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((a) => ({
      id: `confirm-${a.id}`,
      leadId: a.leadId,
      title: `Confirm viewing with ${name(a.leadId)}`,
      detail: "Waiting for confirmation",
      urgency: "today",
    }));
  const due: Task[] = open
    .filter((l) => l.firstResponseAt && isFollowUpDue(l, now))
    .sort((a, b) => (a.nextFollowUpAt ?? "").localeCompare(b.nextFollowUpAt ?? ""))
    .map((l) => ({
      id: `follow-${l.id}`,
      leadId: l.id,
      title: `Follow up with ${l.name}`,
      detail: "Follow-up is due",
      urgency: "today",
    }));
  return [...unanswered, ...pending, ...due];
}

/** Events worth interrupting someone for. */
export function notifications(db: Database) {
  return db.activities
    .filter(
      (a) =>
        a.kind === "inquiry" ||
        a.kind === "appointment" ||
        a.summary.startsWith("Assessed as") ||
        a.summary.startsWith("Accepted"),
    )
    .reverse()
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);
}
