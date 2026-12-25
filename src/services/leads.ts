import { STATUS_LABEL } from "@/domain/labels";
import type { Database, LeadStatus } from "@/domain/types";
import type { Context } from "./context";
import {
  addMessage,
  findAgent,
  findLead,
  findProperty,
  followUpDate,
  logActivity,
  updateLead,
} from "./records";

export function changeStatus(
  db: Database,
  leadId: string,
  status: LeadStatus,
  ctx: Context,
): Database {
  const lead = findLead(db, leadId);
  if (lead.status === status) return db;
  const closed = status === "won" || status === "lost";
  const next = updateLead(db, leadId, { status, ...(closed ? { nextFollowUpAt: null } : {}) }, ctx);
  return logActivity(
    next,
    leadId,
    "status",
    `Status changed from ${STATUS_LABEL[lead.status]} to ${STATUS_LABEL[status]}`,
    ctx,
  );
}

export function assignOwner(
  db: Database,
  leadId: string,
  ownerId: string | null,
  ctx: Context,
): Database {
  if (findLead(db, leadId).ownerId === ownerId) return db;
  const agent = findAgent(db, ownerId);
  const next = updateLead(db, leadId, { ownerId }, ctx);
  return logActivity(
    next,
    leadId,
    "assignment",
    agent ? `Assigned to ${agent.name}` : "Owner removed",
    ctx,
  );
}

export function addNote(db: Database, leadId: string, body: string, ctx: Context): Database {
  const text = body.trim();
  if (!text) return db;
  findLead(db, leadId);
  const note = {
    id: ctx.id("note"),
    leadId,
    body: text,
    author: ctx.user,
    at: ctx.now.toISOString(),
  };
  const next = updateLead({ ...db, notes: [...db.notes, note] }, leadId, {}, ctx);
  return logActivity(next, leadId, "note", "Note added", ctx);
}

export function followUpMessage(db: Database, leadId: string): string {
  const lead = findLead(db, leadId);
  const property = findProperty(db, lead.propertyId);
  const agent = findAgent(db, lead.ownerId);
  const first = lead.name.split(" ")[0];
  const sender = agent?.name ?? db.settings.assistantSignature;
  return `Hi ${first}, following up on ${property.title} in ${property.neighborhood}. Would you like to arrange a viewing, or see similar homes? ${sender}, ${db.settings.businessName}`;
}

export function sendFollowUp(db: Database, leadId: string, ctx: Context): Database {
  const lead = findLead(db, leadId);
  let next = addMessage(db, leadId, "agent", followUpMessage(db, leadId), ctx);
  next = updateLead(
    next,
    leadId,
    {
      status: lead.status === "new" ? "contacted" : lead.status,
      firstResponseAt: lead.firstResponseAt ?? ctx.now.toISOString(),
      nextFollowUpAt: followUpDate(db, ctx),
    },
    ctx,
  );
  return logActivity(next, leadId, "follow-up", "Follow-up message sent (simulated)", ctx);
}
