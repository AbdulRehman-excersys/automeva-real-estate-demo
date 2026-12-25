"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { addBusinessDays } from "@/domain/calendar";
import { needsAgreement } from "@/domain/deals";
import { slotsFor } from "@/domain/scheduling";
import { cn } from "@/lib/cn";
import { formatDateTime, formatPrice, formatTime, toDateInput } from "@/lib/format";
import { bookViewing } from "@/services/appointments";
import { signAgreement } from "@/services/deals";
import { useDemoStore } from "@/store/demo-store";
import { useUiStore, type BookingPrefill } from "@/store/ui-store";
import { BookingConfirmation } from "./booking-confirmation";
import { bookingSchema, type BookingValues } from "./booking-schema";

export function BookingDialog() {
  const booking = useUiStore((s) => s.booking);
  const close = useUiStore((s) => s.closeBooking);
  return (
    <Dialog
      open={booking !== null}
      onOpenChange={(open) => !open && close()}
      title="Schedule a viewing"
      description="Times shown are free in the agent's calendar."
    >
      {booking && <BookingForm prefill={booking} onDone={close} />}
    </Dialog>
  );
}

const nextWeekday = () => toDateInput(addBusinessDays(new Date(), 1));

export function BookingForm({ prefill, onDone }: { prefill: BookingPrefill; onDone: () => void }) {
  const db = useDemoStore((s) => s.db);
  const apply = useDemoStore((s) => s.apply);

  const agents = db.agents.filter((a) => a.active);
  const properties = db.properties.filter(
    (p) => p.status === "available" || p.status === "under-offer",
  );
  const leads = db.leads
    .filter((l) => l.status !== "won" && l.status !== "lost")
    .sort((a, b) => a.name.localeCompare(b.name));

  const defaultsFor = (leadId: string) => {
    const lead = db.leads.find((l) => l.id === leadId);
    return {
      propertyId:
        properties.find((p) => p.id === (prefill.propertyId ?? lead?.propertyId))?.id ?? "",
      agentId: agents.find((a) => a.id === lead?.ownerId)?.id ?? agents[0]?.id ?? "",
    };
  };

  const {
    register,
    handleSubmit,
    setValue,
    resetField,
    setError,
    control,
    formState: { errors },
  } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      leadId: prefill.leadId ?? "",
      ...defaultsFor(prefill.leadId ?? ""),
      date: nextWeekday(),
      startsAt: "",
      notes: "",
    },
  });
  const [leadId, propertyId, agentId, date, startsAt] = useWatch({
    control,
    name: ["leadId", "propertyId", "agentId", "date", "startsAt"],
  });
  const lead = db.leads.find((l) => l.id === leadId);
  const property = db.properties.find((p) => p.id === propertyId);
  const unsigned = Boolean(lead && property && needsAgreement(lead, property, db.settings));
  const [booked, setBooked] = useState<BookingValues | null>(null);
  const slots = slotsFor(date, agentId, db.appointments, new Date());
  const clearSlot = () => resetField("startsAt");

  const submit = handleSubmit((values) => {
    try {
      const next = apply((current, ctx) => bookViewing(current, values, ctx));
      if (next.settings.notifyBooked) {
        const lead = next.leads.find((l) => l.id === values.leadId);
        toast.success("Viewing confirmed", {
          description: `${lead?.name}, ${formatDateTime(values.startsAt)}`,
        });
      }
      const created = next.appointments.at(-1);
      if (created) useUiStore.getState().highlight(created.id);
      setBooked(values);
    } catch (error) {
      setError("startsAt", {
        message: error instanceof Error ? error.message : "The viewing could not be booked.",
      });
    }
  });

  if (booked) return <BookingConfirmation values={booked} onDone={onDone} />;

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <Field label="Lead" error={errors.leadId?.message}>
        <Select
          {...register("leadId", {
            onChange: (e) => {
              const next = defaultsFor(e.target.value);
              setValue("propertyId", next.propertyId);
              setValue("agentId", next.agentId);
              clearSlot();
            },
          })}
          aria-invalid={Boolean(errors.leadId)}
        >
          <option value="">Select a lead</option>
          {leads.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Property" error={errors.propertyId?.message}>
        <Select {...register("propertyId")} aria-invalid={Boolean(errors.propertyId)}>
          <option value="">Select a property</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}, {formatPrice(p.price, p.listing)}
            </option>
          ))}
        </Select>
      </Field>
      {db.settings.requireAgreement && lead && property?.listing === "sale" && (
        <div
          className={cn(
            "rounded-panel border p-3",
            unsigned ? "border-warning" : "border-line bg-sunken",
          )}
        >
          <p className="font-bold">
            {unsigned ? "Buyer agreement not signed" : "Buyer agreement signed"}
          </p>
          {unsigned && (
            <>
              <p className="text-muted mb-2 text-[13px]">
                A written agreement is needed before showing a home to a buyer.
              </p>
              <Button onClick={() => apply((d, ctx) => signAgreement(d, lead.id, ctx))}>
                Send and sign (simulated)
              </Button>
            </>
          )}
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Agent" error={errors.agentId?.message}>
          <Select {...register("agentId", { onChange: clearSlot })}>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Date" error={errors.date?.message}>
          <Input
            type="date"
            min={toDateInput(new Date())}
            {...register("date", { onChange: clearSlot })}
          />
        </Field>
      </div>

      <fieldset>
        <legend className="mb-1 text-[13px] font-semibold">Time</legend>
        {slots.some((s) => s.available) ? (
          <div className="grid grid-cols-4 gap-1.5">
            {slots.map((slot) => (
              <label
                key={slot.startsAt}
                className={cn(
                  "rounded-control border-line-strong has-focus-visible:outline-brand relative cursor-pointer border py-1.5 text-center text-[13px] font-semibold tabular-nums has-focus-visible:outline-2",
                  startsAt === slot.startsAt && "border-brand bg-brand text-white",
                  !slot.available &&
                    "border-line bg-sunken text-muted cursor-not-allowed line-through",
                )}
              >
                <input
                  type="radio"
                  value={slot.startsAt}
                  disabled={!slot.available}
                  className="absolute opacity-0"
                  {...register("startsAt")}
                />
                {formatTime(slot.startsAt)}
              </label>
            ))}
          </div>
        ) : (
          <p className="text-muted">No free times on this date. Choose another day or agent.</p>
        )}
        {errors.startsAt && (
          <p role="alert" className="text-danger mt-1 text-xs font-semibold">
            {errors.startsAt.message}
          </p>
        )}
      </fieldset>

      <Field label="Notes for the agent (optional)" error={errors.notes?.message}>
        <Textarea {...register("notes")} />
      </Field>
      <div className="flex justify-end gap-2 pt-1">
        <Button onClick={onDone}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={unsigned}>
          Confirm viewing
        </Button>
      </div>
    </form>
  );
}
