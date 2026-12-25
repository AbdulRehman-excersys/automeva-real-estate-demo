import { DEAL_STAGES, type Database, type DealStage, type Lead, type Property } from "./types";

/** Illustrative only. Real commissions are negotiated per agreement. */
export const SAMPLE_COMMISSION_RATE = 0.025;

export const DEAL_LABELS: Record<Property["listing"], Record<DealStage, string>> = {
  sale: {
    offer: "Offer made",
    contract: "Under contract",
    deposit: "Earnest money received",
    closing: "Sale closed",
    paid: "Commission received",
  },
  rent: {
    offer: "Application received",
    contract: "Lease signed",
    deposit: "Security deposit received",
    closing: "Moved in",
    paid: "Leasing fee received",
  },
};

export const nextDealStage = (stage?: DealStage): DealStage | undefined =>
  DEAL_STAGES[stage ? DEAL_STAGES.indexOf(stage) + 1 : 0];

/** Sales earn the sample rate; rentals are assumed to earn one month's rent. */
export const agencyFee = (property: Property): number =>
  property.listing === "sale"
    ? Math.round(property.price * SAMPLE_COMMISSION_RATE)
    : property.price;

export const needsAgreement = (lead: Lead, property: Property): boolean =>
  property.listing === "sale" && !lead.agreementSignedAt;

export function commissionSummary(db: Database) {
  const summary = { openDeals: 0, expected: 0, received: 0 };
  for (const lead of db.leads) {
    const property = db.properties.find((p) => p.id === lead.propertyId);
    if (!lead.deal || !property || lead.status === "lost") continue;
    if (lead.deal.stage === "paid") summary.received += agencyFee(property);
    else {
      summary.openDeals += 1;
      summary.expected += agencyFee(property);
    }
  }
  return summary;
}
