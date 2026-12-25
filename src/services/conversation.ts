import { assessQualification } from "@/domain/qualification";
import { formatMoney } from "@/lib/format";
import { stepAfter, replyOptions, questionFor, DEMO_LEAD } from "@/data/script";
import type { Database, Lead } from "@/domain/types";
import type { Context } from "./context";
import {
  addMessage,
  findLead,
  findProperty,
  followUpDate,
  isEnabled,
  logActivity,
  recordRun,
  updateLead,
} from "./records";

const ASSISTANT = "AI assistant";

/** A new website inquiry arrives and, if the workflow is on, the assistant answers it. */
export function startInquiry(db: Database, ctx: Context): Database {
  if (db.simulation) return db;
  const id = DEMO_LEAD.id;
  const property = findProperty(db, DEMO_LEAD.propertyId);
  const at = ctx.now.toISOString();
  const lead: Lead = {
    id,
    name: DEMO_LEAD.name,
    email: DEMO_LEAD.email,
    phone: DEMO_LEAD.phone,
    status: "new",
    source: "Website",
    propertyId: property.id,
    ownerId: null,
    qualification: {},
    createdAt: at,
    smsConsentAt: at,
    firstResponseAt: null,
    lastActivityAt: at,
    nextFollowUpAt: at,
  };
  let next: Database = { ...db, leads: [lead, ...db.leads] };
  next = logActivity(next, id, "inquiry", `Inquiry about ${property.title}`, ctx, lead.name);
  next = logActivity(
    next,
    id,
    "inquiry",
    "Agreed to text messages on the website form",
    ctx,
    lead.name,
  );
  next = addMessage(next, id, "lead", DEMO_LEAD.inquiry, ctx);
  next = { ...next, simulation: { leadId: id, step: "intent" } };

  if (!isEnabled(next, "inquiry-response")) {
    return recordRun(
      next,
      "inquiry-response",
      id,
      "Workflow is off; no reply sent",
      ctx,
      "skipped",
    );
  }
  return greet(next, ctx);
}

/** Sends the opening reply. Also used when an agent starts the assistant by hand. */
export function greet(db: Database, ctx: Context): Database {
  const sim = db.simulation;
  if (!sim) return db;
  const lead = findLead(db, sim.leadId);
  if (lead.firstResponseAt) return db;
  const property = findProperty(db, lead.propertyId);
  let next = addMessage(db, lead.id, "assistant", questionFor("intent", db, property), ctx);
  next = updateLead(
    next,
    lead.id,
    { status: "contacted", firstResponseAt: ctx.now.toISOString() },
    ctx,
  );
  next = logActivity(next, lead.id, "message", "First reply sent (simulated)", ctx, ASSISTANT);
  return recordRun(next, "inquiry-response", lead.id, `Replied to ${lead.name}`, ctx);
}

/** Applies the buyer's reply, then asks the next question or closes the conversation. */
export function reply(db: Database, optionIndex: number, ctx: Context): Database {
  const sim = db.simulation;
  if (!sim || sim.step === "done") return db;
  const lead = findLead(db, sim.leadId);
  if (!lead.firstResponseAt) return db;
  const option = replyOptions(sim.step)[optionIndex];
  if (!option) return db;

  const property = findProperty(db, lead.propertyId);
  const qualification = { ...lead.qualification, ...option.captures };
  const step = stepAfter(sim.step);
  let next = addMessage(db, lead.id, "lead", option.text, ctx);
  next = updateLead(next, lead.id, { qualification }, ctx);
  next = { ...next, simulation: { ...sim, step } };

  if (sim.step === "invite") {
    const accepted = option.accepts === true;
    const body = accepted
      ? "Great. An agent will pick a time with you and you will receive a confirmation."
      : "No problem. I will check back in a few days with a couple of options.";
    next = addMessage(next, lead.id, "assistant", body, ctx);
    return logActivity(
      next,
      lead.id,
      "message",
      accepted ? "Accepted the viewing invitation" : "Declined a viewing for now",
      ctx,
      lead.name,
    );
  }

  if (step !== "invite") {
    return addMessage(next, lead.id, "assistant", questionFor(step, next, property), ctx);
  }
  return conclude(next, lead.id, ctx);
}

function conclude(db: Database, leadId: string, ctx: Context): Database {
  const lead = findLead(db, leadId);
  const property = findProperty(db, lead.propertyId);
  const { qualified } = assessQualification(lead.qualification, property);

  if (!isEnabled(db, "lead-qualification")) {
    const next = addMessage(
      db,
      leadId,
      "assistant",
      "Thank you. An agent will review your details and be in touch.",
      ctx,
    );
    return recordRun(
      { ...next, simulation: { leadId, step: "done" } },
      "lead-qualification",
      leadId,
      "Workflow is off; lead left for manual review",
      ctx,
      "skipped",
    );
  }

  const verdict = qualified ? "Qualified" : "Not yet qualified";
  let next = recordRun(db, "lead-qualification", leadId, `${lead.name}: ${verdict}`, ctx);
  next = logActivity(next, leadId, "automation", `Assessed as ${verdict}`, ctx, ASSISTANT);

  if (isEnabled(next, "crm-update")) {
    const owner = next.agents.find((a) => a.active);
    next = updateLead(
      next,
      leadId,
      {
        status: qualified ? "qualified" : "nurturing",
        ownerId: lead.ownerId ?? owner?.id ?? null,
        nextFollowUpAt: followUpDate(next, ctx),
      },
      ctx,
    );
    next = recordRun(next, "crm-update", leadId, `Updated record for ${lead.name}`, ctx);
    next = logActivity(
      next,
      leadId,
      "status",
      `CRM updated: ${qualified ? "Qualified" : "Nurturing"}${owner ? `, assigned to ${owner.name}` : ""}`,
      ctx,
      "Automation",
    );
  }

  if (qualified && isEnabled(next, "viewing-invitation")) {
    next = addMessage(next, leadId, "assistant", questionFor("invite", next, property), ctx);
    return recordRun(next, "viewing-invitation", leadId, `Invited ${lead.name} to view`, ctx);
  }

  const closing = qualified
    ? "Thank you, that is everything I need. An agent will be in touch about a viewing."
    : `Thank you. ${property.title} is listed at ${formatMoney(property.price)}, so I will send some options that suit your plans better.`;
  next = addMessage(next, leadId, "assistant", closing, ctx);
  return { ...next, simulation: { leadId, step: "done" } };
}
