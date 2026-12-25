export const LEAD_STATUSES = [
  "new",
  "contacted",
  "nurturing",
  "qualified",
  "viewing",
  "negotiating",
  "won",
  "lost",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_SOURCES = [
  "Website",
  "Zillow",
  "Realtor.com",
  "Facebook Ads",
  "Google Ads",
  "Referral",
  "WhatsApp",
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export type Intent = "buy" | "rent";

/** ISO 8601 timestamp. */
export type Timestamp = string;

export interface Agent {
  id: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  active: boolean;
}

export type ListingStatus = "available" | "under-offer" | "sold" | "leased";

export interface Property {
  id: string;
  title: string;
  address: string;
  neighborhood: string;
  city: string;
  price: number;
  listing: "sale" | "rent";
  type: "House" | "Condo" | "Townhome" | "Apartment" | "Loft";
  status: ListingStatus;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  image: string;
}

export type ViewingOutcome = "offer" | "deciding" | "not-a-fit";

export interface Qualification {
  /** Recorded for the agent; not one of the qualification rules. */
  financing?: "pre-approved";
  intent?: Intent;
  /** Maximum budget in USD; monthly for renters. */
  budget?: number;
  location?: string;
  timelineMonths?: number;
}

export const DEAL_STAGES = ["offer", "contract", "deposit", "closing", "paid"] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

export interface Lead {
  /** When the person agreed to receive text messages. Absent if never recorded. */
  smsConsentAt?: Timestamp;
  /** When the written buyer agreement was signed. Not used for renters. */
  agreementSignedAt?: Timestamp;
  /** Present once an offer or rental application is being tracked. */
  deal?: {
    stage: DealStage;
    /** Offer price, or the monthly rent for a rental. */
    amount: number;
    /** Agency percentage of that amount. */
    rate: number;
    deposit?: number;
    updatedAt: Timestamp;
  };
  id: string;
  name: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: LeadSource;
  propertyId: string;
  ownerId: string | null;
  qualification: Qualification;
  createdAt: Timestamp;
  firstResponseAt: Timestamp | null;
  lastActivityAt: Timestamp;
  nextFollowUpAt: Timestamp | null;
}

export type ActivityKind =
  | "inquiry"
  | "message"
  | "status"
  | "assignment"
  | "note"
  | "follow-up"
  | "appointment"
  | "automation";

export interface Activity {
  id: string;
  leadId: string;
  kind: ActivityKind;
  summary: string;
  actor: string;
  at: Timestamp;
}

export interface Note {
  id: string;
  leadId: string;
  body: string;
  author: string;
  at: Timestamp;
}

export interface Message {
  id: string;
  leadId: string;
  from: "lead" | "assistant" | "agent";
  body: string;
  at: Timestamp;
}

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Appointment {
  id: string;
  leadId: string;
  propertyId: string;
  agentId: string;
  startsAt: Timestamp;
  status: AppointmentStatus;
  notes: string;
  outcome?: ViewingOutcome;
}

export type AutomationId =
  | "inquiry-response"
  | "lead-qualification"
  | "crm-update"
  | "viewing-invitation"
  | "booking-confirmation"
  | "follow-up-reminder";

export interface Automation {
  id: AutomationId;
  name: string;
  trigger: string;
  actions: string[];
  enabled: boolean;
}

export interface AutomationRun {
  id: string;
  automationId: AutomationId;
  leadId: string | null;
  at: Timestamp;
  outcome: "success" | "skipped";
  detail: string;
}

export interface Settings {
  businessName: string;
  assistantName: string;
  assistantSignature: string;
  followUpDays: number;
  /** Default agency percentage on a sale. Each deal can differ. */
  commissionRate: number;
  /** Block sale viewings until a written buyer agreement is recorded. */
  requireAgreement: boolean;
  notifyQualified: boolean;
  notifyBooked: boolean;
}

export type QualificationStep = "intent" | "budget" | "location" | "timeline" | "invite" | "done";

/** Progress of the scripted storyline conversation. */
export interface Simulation {
  leadId: string;
  step: QualificationStep;
}

export interface Database {
  agents: Agent[];
  properties: Property[];
  leads: Lead[];
  activities: Activity[];
  notes: Note[];
  messages: Message[];
  appointments: Appointment[];
  automations: Automation[];
  runs: AutomationRun[];
  settings: Settings;
  simulation: Simulation | null;
}
