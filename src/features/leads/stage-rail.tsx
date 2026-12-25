import { STATUS_LABEL } from "@/domain/labels";
import type { LeadStatus } from "@/domain/types";
import { cn } from "@/lib/cn";

const STAGES: LeadStatus[] = ["new", "contacted", "qualified", "viewing", "negotiating", "won"];

export function StageRail({ status }: { status: LeadStatus }) {
  // Nurturing sits between contacted and qualified; lost leaves the pipeline.
  const reached = status === "nurturing" ? 1 : STAGES.indexOf(status);
  return (
    <ol aria-label="Pipeline stage" className="grid grid-cols-6 gap-1">
      {STAGES.map((stage, i) => (
        <li key={stage} aria-current={i === reached ? "step" : undefined}>
          <span
            aria-hidden
            className={cn("bg-line block h-1.5 rounded-full", i <= reached && "bg-brand")}
          />
          <span
            className={cn(
              "text-muted mt-1 block truncate text-xs",
              i === reached ? "text-ink font-bold" : "max-lg:sr-only",
            )}
          >
            {STATUS_LABEL[stage]}
          </span>
        </li>
      ))}
    </ol>
  );
}
