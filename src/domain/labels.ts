import type { AppointmentStatus, LeadStatus, ListingStatus } from "./types";

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  nurturing: "Nurturing",
  qualified: "Qualified",
  viewing: "Viewing booked",
  negotiating: "Negotiating",
  won: "Won",
  lost: "Lost",
};

export const APPOINTMENT_LABEL: Record<AppointmentStatus, string> = {
  pending: "Awaiting confirmation",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const LISTING_LABEL: Record<ListingStatus, string> = {
  available: "Available",
  "under-offer": "Under offer",
  sold: "Sold",
  leased: "Leased",
};

export const OUTCOMES = {
  offer: { label: "Wants to make an offer", status: "negotiating" },
  deciding: { label: "Still deciding", status: "viewing" },
  "not-a-fit": { label: "Not the right home", status: "nurturing" },
} as const;
