import type { Database, Property, Qualification, QualificationStep } from "@/domain/types";
import { formatMoney } from "@/lib/format";

export const DEMO_LEAD = {
  id: "lead-demo",
  name: "Jordan Ellis",
  email: "jordan.ellis@example.com",
  phone: "(512) 555-0142",
  propertyId: "prop-juniper",
  inquiry:
    "Hi, I saw the listing for Juniper Court on your website. Is it still available? I'd like to know more.",
};

export interface ReplyOption {
  text: string;
  captures?: Qualification;
  accepts?: boolean;
}

const ORDER: QualificationStep[] = ["intent", "budget", "location", "timeline", "invite", "done"];

export const stepAfter = (step: QualificationStep): QualificationStep =>
  ORDER[ORDER.indexOf(step) + 1] ?? "done";

/** The first option of each step follows the storyline. */
const REPLIES: Record<QualificationStep, ReplyOption[]> = {
  intent: [
    { text: "We're looking to buy. It would be our first home.", captures: { intent: "buy" } },
  ],
  budget: [
    {
      text: "We're pre-approved up to $700,000.",
      captures: { budget: 700_000, financing: "pre-approved" },
    },
    { text: "Around $500,000 at most.", captures: { budget: 500_000 } },
  ],
  location: [
    {
      text: "Mueller is our first choice, or somewhere close by in East Austin.",
      captures: { location: "Mueller / East Austin" },
    },
  ],
  timeline: [
    {
      text: "Our lease ends soon, so we'd like to move within 3 months.",
      captures: { timelineMonths: 3 },
    },
    { text: "No rush. Probably in about a year.", captures: { timelineMonths: 12 } },
  ],
  invite: [
    { text: "Yes, we'd love to see it. A weekday afternoon works best.", accepts: true },
    { text: "Not just yet, thank you.", accepts: false },
  ],
  done: [],
};

export const replyOptions = (step: QualificationStep): ReplyOption[] => REPLIES[step];

export function questionFor(step: QualificationStep, db: Database, property: Property): string {
  const { assistantName, businessName } = db.settings;
  switch (step) {
    case "intent":
      return `Hello Jordan, I'm ${assistantName}, the virtual assistant at ${businessName}. Yes, ${property.title} is available at ${formatMoney(property.price)}. Are you looking to buy or to rent?`;
    case "budget":
      return "Thank you. What budget are you working with?";
    case "location":
      return "That helps. Which neighborhoods are you considering?";
    case "timeline":
      return "And when would you like to move?";
    case "invite":
      return `Thank you, Jordan. ${property.title} fits what you described. Would you like to arrange a viewing?`;
    case "done":
      return "";
  }
}
