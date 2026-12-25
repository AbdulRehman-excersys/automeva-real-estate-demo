import { slotsFor } from "@/domain/scheduling";
import { needsAgreement } from "@/domain/deals";
import { OUTCOMES } from "@/domain/labels";
import type { AppointmentStatus, Database, ViewingOutcome } from "@/domain/types";
import { formatDateTime, toDateInput } from "@/lib/format";
import type { Context } from "./context";
import {
  addMessage,
  findAgent,
  findLead,
  findProperty,
  followUpDate,
  isEnabled,
  logActivity,
  recordRun,
  updateLead,
} from "./records";

export interface BookingInput {
  leadId: string;
  propertyId: string;
  agentId: string;
  startsAt: string;
  notes: string;
}

export function bookViewing(db: Database, input: BookingInput, ctx: Context): Database {
  const lead = findLead(db, input.leadId);
  const property = findProperty(db, input.propertyId);
  const agent = findAgent(db, input.agentId);
  if (!agent) throw new Error("Choose an agent.");
  if (needsAgreement(lead, property, db.settings)) {
    throw new Error("The written buyer agreement must be signed before a viewing.");
  }
  const slot = slotsFor(
    toDateInput(new Date(input.startsAt)),
    agent.id,
    db.appointments,
    ctx.now,
  ).find((s) => s.startsAt === input.startsAt);
  if (!slot?.available) throw new Error("That time is no longer available. Choose another.");

  const id = ctx.id("apt");
  let next: Database = {
    ...db,
    appointments: [...db.appointments, { ...input, id, status: "confirmed" }],
    simulation:
      db.simulation?.leadId === lead.id ? { ...db.simulation, step: "done" } : db.simulation,
  };
  const when = formatDateTime(input.startsAt);
  const keepStatus = lead.status === "negotiating" || lead.status === "won";
  next = updateLead(
    next,
    lead.id,
    {
      status: keepStatus ? lead.status : "viewing",
      ownerId: agent.id,
      nextFollowUpAt: input.startsAt,
    },
    ctx,
  );
  next = logActivity(
    next,
    lead.id,
    "appointment",
    `Viewing booked: ${property.title}, ${when} with ${agent.name}`,
    ctx,
  );

  if (!isEnabled(next, "booking-confirmation")) {
    return recordRun(
      next,
      "booking-confirmation",
      lead.id,
      "Workflow is off; no confirmation sent",
      ctx,
      "skipped",
    );
  }
  next = addMessage(
    next,
    lead.id,
    "assistant",
    `Your viewing of ${property.title}, ${property.address}, is confirmed for ${when}. ${agent.name} will meet you there.`,
    ctx,
  );
  next = recordRun(next, "booking-confirmation", lead.id, `Confirmation sent to ${lead.name}`, ctx);
  next = logActivity(
    next,
    lead.id,
    "automation",
    "Reminder set for the day before the viewing (simulated)",
    ctx,
    "Automation",
  );
  return logActivity(
    next,
    lead.id,
    "automation",
    "Viewing confirmation sent (simulated)",
    ctx,
    "Automation",
  );
}

const VERB: Record<AppointmentStatus, string> = {
  pending: "set to pending",
  confirmed: "confirmed",
  completed: "marked completed",
  cancelled: "cancelled",
};

export function setAppointmentStatus(
  db: Database,
  appointmentId: string,
  status: AppointmentStatus,
  ctx: Context,
): Database {
  const appointment = db.appointments.find((a) => a.id === appointmentId);
  if (!appointment) return db;
  let next: Database = {
    ...db,
    appointments: db.appointments.map((a) => (a.id === appointmentId ? { ...a, status } : a)),
  };
  next = updateLead(next, appointment.leadId, {}, ctx);
  return logActivity(
    next,
    appointment.leadId,
    "appointment",
    `Viewing ${VERB[status]}: ${formatDateTime(appointment.startsAt)}`,
    ctx,
  );
}

/** Closes a viewing with the buyer's reaction and moves the lead on accordingly. */
export function recordViewingOutcome(
  db: Database,
  appointmentId: string,
  outcome: ViewingOutcome,
  ctx: Context,
): Database {
  const appointment = db.appointments.find((a) => a.id === appointmentId);
  if (!appointment || appointment.outcome || appointment.status === "cancelled") return db;
  const lead = findLead(db, appointment.leadId);
  const closed = lead.status === "won" || lead.status === "lost";
  let next: Database = {
    ...db,
    appointments: db.appointments.map((a) =>
      a.id === appointmentId ? { ...a, status: "completed", outcome } : a,
    ),
  };
  next = updateLead(
    next,
    lead.id,
    closed
      ? {}
      : {
          status: lead.status === "negotiating" ? lead.status : OUTCOMES[outcome].status,
          nextFollowUpAt: followUpDate(db, ctx),
        },
    ctx,
  );
  return logActivity(
    next,
    lead.id,
    "appointment",
    `Viewing feedback: ${OUTCOMES[outcome].label.toLowerCase()}`,
    ctx,
  );
}
