"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { OUTCOMES } from "@/domain/labels";
import type { Appointment, ViewingOutcome } from "@/domain/types";
import { recordViewingOutcome } from "@/services/appointments";
import { useDemoStore } from "@/store/demo-store";

/** Asks how a confirmed viewing went, or shows the recorded answer. */
export function ViewingFeedback({ appointment }: { appointment: Appointment }) {
  const apply = useDemoStore((s) => s.apply);
  if (appointment.outcome) {
    return (
      <p className="animate-rise text-[13px] font-semibold">
        Feedback: {OUTCOMES[appointment.outcome].label}
      </p>
    );
  }
  if (appointment.status !== "confirmed" && appointment.status !== "completed") return null;
  return (
    <div>
      <p className="text-muted mb-1.5 text-xs">After the viewing, how did it go?</p>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(OUTCOMES) as ViewingOutcome[]).map((outcome) => (
          <Button
            key={outcome}
            onClick={() => {
              apply((db, ctx) => recordViewingOutcome(db, appointment.id, outcome, ctx));
              toast.success("Feedback saved and lead updated");
            }}
          >
            {OUTCOMES[outcome].label}
          </Button>
        ))}
      </div>
    </div>
  );
}
