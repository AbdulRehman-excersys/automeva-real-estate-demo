import { assessQualification } from "./qualification";
import type { Database } from "./types";

export interface StoryStep {
  id: string;
  title: string;
  href: string;
  /** What the presenter can say while showing this step. */
  hint: string;
  done: boolean;
}

const HINTS: Record<string, string> = {
  inquiry: "A buyer asks about a listing on the website and agrees to receive text messages.",
  listed: "The inquiry is already a lead. Nobody had to type it in.",
  reply: "The assistant answers straight away and says it is a virtual assistant.",
  details: "Choose Jordan's replies and watch each answer get captured.",
  qualified: "Qualification follows clear rules, and every verdict shows its reasons.",
  invite: "Only qualified buyers are invited, so agents spend time where it counts.",
  book: "The buyer signs the agreement first, then the agent picks a free slot.",
  status: "Status, owner and follow-up updated without extra data entry.",
  timeline: "Every step is on record for whoever picks up the lead next.",
  dashboard: "The manager sees the new viewing in the overview.",
};

export function storylineSteps(db: Database): StoryStep[] {
  const sim = db.simulation;
  const lead = db.leads.find((l) => l.id === sim?.leadId);
  const property = db.properties.find((p) => p.id === lead?.propertyId);
  const assessment =
    lead && property ? assessQualification(lead.qualification, property) : undefined;
  const invited = db.runs.some(
    (r) => r.automationId === "viewing-invitation" && r.leadId === lead?.id,
  );
  const booked = db.appointments.some((a) => a.leadId === lead?.id && a.status !== "cancelled");
  const record = lead ? `/leads/${lead.id}` : "/leads";

  const step = (id: string, title: string, href: string, done: boolean): StoryStep => ({
    id,
    title,
    href,
    hint: HINTS[id] ?? "",
    done,
  });
  return [
    step("inquiry", "A buyer sends an inquiry", "/conversations", Boolean(lead)),
    step("listed", "It appears in Leads", "/leads", Boolean(lead)),
    step("reply", "The assistant replies", "/conversations", Boolean(lead?.firstResponseAt)),
    step(
      "details",
      "Buyer shares budget, area and timeline",
      "/conversations",
      Boolean(assessment?.complete),
    ),
    step(
      "qualified",
      "Lead is marked qualified",
      "/conversations",
      Boolean(assessment?.complete && assessment.qualified),
    ),
    step("invite", "A viewing invitation is sent", "/conversations", invited),
    step("book", "Schedule the viewing", "/conversations", booked),
    step("status", "Lead status updates", record, booked && lead?.status !== "contacted"),
    step("timeline", "Review the activity timeline", record, booked),
    step("dashboard", "See it on the overview", "/", booked),
  ];
}
