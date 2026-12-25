import { DEAL_LABELS, needsAgreement, nextDealStage } from "@/domain/deals";
import type { Database } from "@/domain/types";
import { formatMoney } from "@/lib/format";
import type { Context } from "./context";
import { findLead, findProperty, logActivity, updateLead } from "./records";

export function signAgreement(db: Database, leadId: string, ctx: Context): Database {
  if (findLead(db, leadId).agreementSignedAt) return db;
  const next = updateLead(db, leadId, { agreementSignedAt: ctx.now.toISOString() }, ctx);
  return logActivity(next, leadId, "status", "Written buyer agreement signed (simulated)", ctx);
}

/** Records an offer, or changes the figures on one that is not yet paid out. */
export function saveOffer(
  db: Database,
  leadId: string,
  terms: { amount: number; rate: number },
  ctx: Context,
): Database {
  const lead = findLead(db, leadId);
  const property = findProperty(db, lead.propertyId);
  if (!(terms.amount > 0)) throw new Error("Enter the offer amount.");
  if (!(terms.rate >= 0 && terms.rate <= 100)) throw new Error("Enter a percentage up to 100.");
  if (lead.status === "lost" || lead.deal?.stage === "paid") return db;
  if (needsAgreement(lead, property, db.settings)) {
    throw new Error("Get the buyer agreement signed first.");
  }
  const next = updateLead(
    db,
    leadId,
    {
      deal: {
        ...lead.deal,
        ...terms,
        stage: lead.deal?.stage ?? "offer",
        updatedAt: ctx.now.toISOString(),
      },
      status: lead.status === "won" ? "won" : "negotiating",
    },
    ctx,
  );
  const what = property.listing === "sale" ? "Offer" : "Application";
  return logActivity(
    next,
    leadId,
    "status",
    `${what} ${lead.deal ? "updated" : "recorded"}: ${formatMoney(terms.amount)} at ${terms.rate}%`,
    ctx,
  );
}

/** Moves a recorded deal one stage on. Money is only tracked here, never collected. */
export function advanceDeal(
  db: Database,
  leadId: string,
  ctx: Context,
  deposit?: number,
): Database {
  const lead = findLead(db, leadId);
  const property = findProperty(db, lead.propertyId);
  const stage = nextDealStage(lead.deal?.stage);
  if (!lead.deal || !stage || lead.status === "lost") return db;
  if (stage === "deposit" && !(deposit !== undefined && deposit > 0)) {
    throw new Error("Enter the deposit amount.");
  }
  if (needsAgreement(lead, property, db.settings))
    throw new Error("Get the buyer agreement signed first.");
  const taken = db.leads.some(
    (l) => l.id !== lead.id && l.propertyId === property.id && l.deal && l.deal.stage !== "offer",
  );
  if (stage === "contract" && taken) throw new Error("This home is already under contract.");

  const closedNow = stage === "closing" || stage === "paid";
  let next = updateLead(
    db,
    leadId,
    {
      deal: {
        ...lead.deal,
        stage,
        ...(stage === "deposit" ? { deposit } : {}),
        updatedAt: ctx.now.toISOString(),
      },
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
