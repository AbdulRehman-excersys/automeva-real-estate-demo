import type {
  ActivityKind,
  Agent,
  AutomationId,
  Database,
  Lead,
  Message,
  Property,
} from "@/domain/types";
import type { Context } from "./context";

export function findLead(db: Database, leadId: string): Lead {
  const lead = db.leads.find((l) => l.id === leadId);
  if (!lead) throw new Error(`Unknown lead: ${leadId}`);
  return lead;
}

export function findProperty(db: Database, propertyId: string): Property {
  const property = db.properties.find((p) => p.id === propertyId);
  if (!property) throw new Error(`Unknown property: ${propertyId}`);
  return property;
}

export function findAgent(db: Database, agentId: string | null): Agent | undefined {
  return db.agents.find((a) => a.id === agentId);
}

export function isEnabled(db: Database, id: AutomationId): boolean {
  return db.automations.some((a) => a.id === id && a.enabled);
}

export function updateLead(
  db: Database,
  leadId: string,
  patch: Partial<Lead>,
  ctx: Context,
): Database {
  return {
    ...db,
    leads: db.leads.map((l) =>
      l.id === leadId ? { ...l, ...patch, lastActivityAt: ctx.now.toISOString() } : l,
    ),
  };
}

export function logActivity(
  db: Database,
  leadId: string,
  kind: ActivityKind,
  summary: string,
  ctx: Context,
  actor = ctx.user,
): Database {
  const entry = { id: ctx.id("act"), leadId, kind, summary, actor, at: ctx.now.toISOString() };
  return { ...db, activities: [...db.activities, entry] };
}

export function addMessage(
  db: Database,
  leadId: string,
  from: Message["from"],
  body: string,
  ctx: Context,
): Database {
  const message = { id: ctx.id("msg"), leadId, from, body, at: ctx.now.toISOString() };
  return { ...db, messages: [...db.messages, message] };
}

export function recordRun(
  db: Database,
  automationId: AutomationId,
  leadId: string | null,
  detail: string,
  ctx: Context,
  outcome: "success" | "skipped" = "success",
): Database {
  const run = {
    id: ctx.id("run"),
    automationId,
    leadId,
    detail,
    outcome,
    at: ctx.now.toISOString(),
  };
  return { ...db, runs: [...db.runs, run] };
}

export function followUpDate(db: Database, ctx: Context): string {
  const date = new Date(ctx.now);
  date.setDate(date.getDate() + db.settings.followUpDays);
  date.setHours(10, 0, 0, 0);
  return date.toISOString();
}
