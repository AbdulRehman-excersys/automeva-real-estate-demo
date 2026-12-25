import { isFollowUpDue } from "@/domain/metrics";
import type { AutomationId, Database, Lead } from "@/domain/types";
import type { Context } from "./context";
import { findProperty, logActivity, recordRun } from "./records";

/** The lead a test run would act on. */
export function sampleLeadFor(db: Database, id: AutomationId, now: Date): Lead | undefined {
  const match: Record<AutomationId, (l: Lead) => boolean> = {
    "inquiry-response": (l) => l.status === "new",
    "lead-qualification": (l) => l.status === "contacted",
    "crm-update": (l) => l.status === "qualified",
    "viewing-invitation": (l) => l.status === "qualified",
    "booking-confirmation": (l) => l.status === "viewing",
    "follow-up-reminder": (l) => isFollowUpDue(l, now),
  };
  return db.leads.find(match[id]) ?? db.leads[0];
}

/**
 * A test run records what the workflow would do. It never changes a lead's
 * status or sends a message, so it is safe to run repeatedly during a demo.
 */
export function testRun(db: Database, id: AutomationId, ctx: Context): Database {
  const automation = db.automations.find((a) => a.id === id);
  const lead = sampleLeadFor(db, id, ctx.now);
  if (!automation?.enabled || !lead) return db;
  const property = findProperty(db, lead.propertyId);
  const next = recordRun(db, id, lead.id, `Test run for ${lead.name} (${property.title})`, ctx);
  return logActivity(next, lead.id, "automation", `Test run: ${automation.name}`, ctx);
}
