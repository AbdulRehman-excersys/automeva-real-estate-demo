"use client";

import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AppointmentBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState, PageHeader, Panel } from "@/components/ui/panel";
import { PropertyImage } from "@/components/ui/property-image";
import { Segmented } from "@/components/ui/segmented";
import { APPOINTMENT_LABEL } from "@/domain/labels";
import { startOfDay } from "@/domain/metrics";
import type { Appointment, AppointmentStatus } from "@/domain/types";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/cn";
import { formatDate, formatTime } from "@/lib/format";
import { setAppointmentStatus } from "@/services/appointments";
import { useDemoStore } from "@/store/demo-store";
import { useUiStore } from "@/store/ui-store";
import { ViewingFeedback } from "./viewing-feedback";

type View = "upcoming" | "past" | "cancelled";

export function AppointmentsView() {
  const db = useDemoStore((s) => s.db);
  const apply = useDemoStore((s) => s.apply);
  const openBooking = useUiStore((s) => s.openBooking);
  const highlightId = useUiStore((s) => s.highlightId);
  const [cancelling, setCancelling] = useState(false);
  const now = useNow();
  const [view, setView] = useState<View>("upcoming");
  const [openId, setOpenId] = useState<string | null>(null);

  const today = startOfDay(now);
  const viewOf = (a: Appointment): View =>
    a.status === "cancelled"
      ? "cancelled"
      : a.status === "completed" || new Date(a.startsAt) < today
        ? "past"
        : "upcoming";
  const rows = db.appointments
    .filter((a) => viewOf(a) === view)
    .sort((a, b) => (view === "upcoming" ? 1 : -1) * a.startsAt.localeCompare(b.startsAt));
  const days = new Map<string, Appointment[]>();
  for (const a of rows) {
    const key = new Date(a.startsAt).toDateString();
    days.set(key, [...(days.get(key) ?? []), a]);
  }

  const lead = (a: Appointment) => db.leads.find((l) => l.id === a.leadId);
  const property = (a: Appointment) => db.properties.find((p) => p.id === a.propertyId);
  const agent = (a: Appointment) => db.agents.find((x) => x.id === a.agentId);
  const selected = db.appointments.find((a) => a.id === openId);

  const change = (id: string, status: AppointmentStatus) => {
    apply((current, ctx) => setAppointmentStatus(current, id, status, ctx));
    toast.success(`Viewing: ${APPOINTMENT_LABEL[status].toLowerCase()}`);
  };

  return (
    <>
      <PageHeader
        title="Viewings"
        description="Book, confirm and close out property viewings."
        actions={
          <Button variant="primary" onClick={() => openBooking()}>
            <CalendarPlus /> Schedule viewing
          </Button>
        }
      />
      <div className="mb-3">
        <Segmented
          label="Which viewings"
          value={view}
          onChange={setView}
          options={[
            { value: "upcoming", label: "Upcoming" },
            { value: "past", label: "Past" },
            { value: "cancelled", label: "Cancelled" },
          ]}
        />
      </div>
      {rows.length === 0 ? (
        <Panel>
          <EmptyState
            title={`No ${view} viewings`}
            action={<Button onClick={() => openBooking()}>Schedule viewing</Button>}
          />
        </Panel>
      ) : (
        <div className="space-y-4">
          {[...days].map(([day, items]) => (
            <Panel key={day}>
              <h2 className="border-line bg-canvas border-b px-4 py-2 text-[13px] font-bold">
                {new Date(day).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </h2>
              <ul className="divide-line divide-y">
                {items.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(a.id)}
                      className={cn(
                        "hover:bg-canvas grid w-full grid-cols-[72px_1fr] items-center gap-x-4 gap-y-1 px-4 py-3 text-left md:grid-cols-[80px_1fr_1fr_160px_180px]",
                        a.id === highlightId && "animate-flash",
                      )}
                    >
                      <span className="font-extrabold tabular-nums max-md:row-span-4 max-md:self-start">
                        {formatTime(a.startsAt)}
                      </span>
                      <span className="font-bold">{lead(a)?.name}</span>
                      <span className="text-ink-soft">{property(a)?.title}</span>
                      <span className="text-muted">{agent(a)?.name}</span>
                      <span>
                        <AppointmentBadge status={a.status} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (open) return;
          setOpenId(null);
          setCancelling(false);
        }}
        title="Viewing details"
        placement="right"
        footer={
          selected && (selected.status === "pending" || selected.status === "confirmed") ? (
            <>
              <Button
                onClick={() => {
                  if (!cancelling) return setCancelling(true);
                  change(selected.id, "cancelled");
                  setCancelling(false);
                }}
                className={cn(cancelling && "border-danger text-danger")}
              >
                {cancelling ? "Click again to cancel" : "Cancel viewing"}
              </Button>
              {selected.status === "pending" ? (
                <Button variant="primary" onClick={() => change(selected.id, "confirmed")}>
                  Confirm viewing
                </Button>
              ) : (
                <Button variant="primary" onClick={() => change(selected.id, "completed")}>
                  Mark completed
                </Button>
              )}
            </>
          ) : undefined
        }
      >
        {selected && (
          <div className="space-y-4">
            <PropertyImage
              src={property(selected)?.image ?? ""}
              alt={`Photo of ${property(selected)?.title}`}
              className="rounded-panel h-40"
            />
            <AppointmentBadge status={selected.status} />
            <dl className="space-y-3">
              {(
                [
                  ["When", `${formatDate(selected.startsAt)} at ${formatTime(selected.startsAt)}`],
                  ["Property", `${property(selected)?.title}, ${property(selected)?.address}`],
                  ["Lead", `${lead(selected)?.name}, ${lead(selected)?.phone}`],
                  ["Agent", agent(selected)?.name],
                  ["Notes", selected.notes || "None"],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted text-xs">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <ViewingFeedback appointment={selected} />
            <Link
              href={`/leads/${selected.leadId}`}
              className="text-brand font-bold hover:underline"
            >
              Open lead record
            </Link>
          </div>
        )}
      </Dialog>
    </>
  );
}
