import type { Lead, Property } from "./types";

/** Other available listings within the buyer's stated budget, preferred areas first. */
export function matchingHomes(lead: Lead, properties: Property[], limit = 3): Property[] {
  const { intent, budget, location } = lead.qualification;
  if (!intent || !budget) return [];
  const listing = intent === "buy" ? "sale" : "rent";
  const preferred = (p: Property) => Number(Boolean(location?.includes(p.neighborhood)));
  return properties
    .filter(
      (p) =>
        p.id !== lead.propertyId &&
        p.status === "available" &&
        p.listing === listing &&
        p.price <= budget,
    )
    .sort((a, b) => preferred(b) - preferred(a) || b.price - a.price)
    .slice(0, limit);
}
