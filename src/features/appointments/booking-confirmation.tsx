"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PropertyImage } from "@/components/ui/property-image";
import { formatDateTime } from "@/lib/format";
import { useDemoStore } from "@/store/demo-store";
import type { BookingValues } from "./booking-schema";

/** The finish of the storyline: what was booked and what happened as a result. */
export function BookingConfirmation({
  values,
  onDone,
}: {
  values: BookingValues;
  onDone: () => void;
}) {
  const router = useRouter();
  const db = useDemoStore((s) => s.db);
  const lead = db.leads.find((l) => l.id === values.leadId);
  const property = db.properties.find((p) => p.id === values.propertyId);
  const agent = db.agents.find((a) => a.id === values.agentId);
  const confirmationOn = db.automations.some((a) => a.id === "booking-confirmation" && a.enabled);
  const results = [
    "Lead record and owner updated",
    "Added to the activity timeline",
    ...(db.settings.requireAgreement && property?.listing === "sale"
      ? ["Signed buyer agreement on file"]
      : []),
    confirmationOn ? "Confirmation message sent (simulated)" : "Confirmation workflow is off",
  ];

  return (
    <div className="text-center" role="status">
      <span className="animate-pop bg-success mx-auto grid size-14 place-items-center rounded-full text-white">
        <Check className="size-7" strokeWidth={3} />
      </span>
      <h3 className="mt-3 text-lg font-extrabold">Viewing confirmed</h3>
      <p className="text-muted">
        {lead?.name} with {agent?.name}
      </p>
      <div className="animate-rise rounded-panel border-line mt-4 flex items-center gap-3 border p-3 text-left">
        {property && (
          <PropertyImage
            src={property.image}
            alt=""
            className="rounded-control h-16 w-24 shrink-0"
          />
        )}
        <div className="min-w-0">
          <p className="font-extrabold">{formatDateTime(values.startsAt)}</p>
          <p className="text-muted truncate">
            {property?.title}, {property?.neighborhood}
          </p>
        </div>
      </div>
      <ul className="mt-3 space-y-1 text-left">
        {results.map((text, i) => (
          <li
            key={text}
            className="animate-rise flex items-center gap-2"
            style={{ animationDelay: `${250 + i * 160}ms` }}
          >
            <Check aria-hidden className="text-success size-4" />
            {text}
          </li>
        ))}
      </ul>
      <div className="mt-5 flex justify-end gap-2">
        <Button onClick={onDone}>Done</Button>
        <Button
          variant="primary"
          onClick={() => {
            onDone();
            router.push(`/leads/${values.leadId}`);
          }}
        >
          View lead record
        </Button>
      </div>
    </div>
  );
}
