"use client";

import { APPOINTMENT_LABEL, LISTING_LABEL, STATUS_LABEL } from "@/domain/labels";
import type { AppointmentStatus, LeadStatus, ListingStatus } from "@/domain/types";
import { useChangeCount } from "@/hooks/use-changed";
import { cn } from "@/lib/cn";

const tones = {
  neutral: "bg-sunken text-ink-soft",
  brand: "bg-brand-soft text-brand-deep",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};
export type Tone = keyof typeof tones;

export function Badge({
  tone = "neutral",
  animate,
  children,
}: {
  tone?: Tone;
  animate?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        tones[tone],
        animate && "animate-pop",
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

const STATUS_TONE: Record<LeadStatus, Tone> = {
  new: "brand",
  contacted: "neutral",
  nurturing: "warning",
  qualified: "success",
  viewing: "brand",
  negotiating: "warning",
  won: "success",
  lost: "danger",
};
const APPOINTMENT_TONE: Record<AppointmentStatus, Tone> = {
  pending: "warning",
  confirmed: "success",
  completed: "neutral",
  cancelled: "danger",
};
const LISTING_TONE: Record<ListingStatus, Tone> = {
  available: "success",
  "under-offer": "warning",
  sold: "neutral",
  leased: "neutral",
};

/** Pops when the status changes, so an update is seen where it happens. */
export function StatusBadge({ status }: { status: LeadStatus }) {
  const changes = useChangeCount(status);
  return (
    <Badge key={changes} animate={changes > 0} tone={STATUS_TONE[status]}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}
export const AppointmentBadge = ({ status }: { status: AppointmentStatus }) => (
  <Badge tone={APPOINTMENT_TONE[status]}>{APPOINTMENT_LABEL[status]}</Badge>
);
export const ListingBadge = ({ status }: { status: ListingStatus }) => (
  <Badge tone={LISTING_TONE[status]}>{LISTING_LABEL[status]}</Badge>
);
