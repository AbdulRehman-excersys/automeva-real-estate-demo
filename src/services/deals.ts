import { DEAL_LABELS, needsAgreement, nextDealStage } from "@/domain/deals";
import type { Database } from "@/domain/types";
import type { Context } from "./context";
import { findLead, findProperty, logActivity, updateLead } from "./records";

export function signAgreement(db: Database, leadId: string, ctx: Context): Database {
  if (findLead(db, leadId).agreementSignedAt) return db;
  const next = updateLead(db, leadId, { agreementSignedAt: ctx.now.toISOString() }, ctx);
  return logActivity(next, leadId, "status", "Written buyer agreement signed (simulated)", ctx);
}

/** Moves a deal one stage on. Money is only tracked here, never collected. */
export function advanceDeal(db: Database, leadId: string, ctx: Context): Database {
  const lead = findLead(db, leadId);
  const property = findProperty(db, lead.propertyId);
  const stage = nextDealStage(lead.deal?.stage);
  if (!stage || lead.status === "lost") return db;
  if (needsAgreement(lead, property)) throw new Error("Get the buyer agreement signed first.");
  const taken = db.leads.some(
    (l) => l.id !== lead.id && l.propertyId === property.id && l.deal && l.deal.stage !== "offer",
  );
  if (stage === "contract" && taken) throw new Error("This home is already under contract.");

  const closedNow = stage === "closing" || stage === "paid";
  let next = updateLead(
    db,
    leadId,
    {
      deal: { stage, updatedAt: ctx.now.toISOString() },
      status: closedNow ? "won" : "negotiating",
      nextFollowUpAt: closedNow ? null : lead.nextFollowUpAt,
    },
    ctx,
  );
  const listingStatus = closedNow
    ? property.listing === "sale"
      ? ("sold" as const)
      : ("leased" as const)
    : stage === "offer"
      ? property.status
      : ("under-offer" as const);
  next = {
    ...next,
    properties: next.properties.map((p) =>
      p.id === property.id ? { ...p, status: listingStatus } : p,
    ),
  };
  return logActivity(next, leadId, "status", DEAL_LABELS[property.listing][stage], ctx);
}
