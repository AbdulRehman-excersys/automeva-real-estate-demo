import {
  DEAL_STAGES,
  type Database,
  type DealStage,
  type Lead,
  type Property,
  type Settings,
} from "./types";

/** A rental fee defaults to one month's rent. */
export const RENT_FEE_RATE = 100;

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

export const defaultRate = (property: Property, settings: Settings): number =>
  property.listing === "sale" ? settings.commissionRate : RENT_FEE_RATE;

export const agencyFee = (amount: number, rate: number): number =>
  Math.round((amount * rate) / 100);

export const needsAgreement = (lead: Lead, property: Property, settings: Settings): boolean =>
  settings.requireAgreement && property.listing === "sale" && !lead.agreementSignedAt;

export function commissionSummary(db: Database) {
  const summary = { openDeals: 0, expected: 0, received: 0 };
  for (const { deal, status } of db.leads) {
    if (!deal || status === "lost") continue;
    const fee = agencyFee(deal.amount, deal.rate);
    if (deal.stage === "paid") summary.received += fee;
    else {
      summary.openDeals += 1;
      summary.expected += fee;
    }
  }
  return summary;
}
