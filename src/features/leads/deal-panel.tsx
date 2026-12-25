"use client";

import { CircleCheck, CircleDashed } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { agencyFee, DEAL_LABELS, needsAgreement, nextDealStage } from "@/domain/deals";
import { DEAL_STAGES, type Lead, type Property } from "@/domain/types";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { advanceDeal, signAgreement } from "@/services/deals";
import { useDemoStore } from "@/store/demo-store";

export function DealPanel({ lead, property }: { lead: Lead; property: Property }) {
  const apply = useDemoStore((s) => s.apply);
  if (!lead.deal && lead.status !== "negotiating") return null;
  const reached = lead.deal ? DEAL_STAGES.indexOf(lead.deal.stage) : -1;
  const next = nextDealStage(lead.deal?.stage);
  const labels = DEAL_LABELS[property.listing];
  const unsigned = needsAgreement(lead, property);

  const advance = () => {
    try {
      apply((db, ctx) => advanceDeal(db, lead.id, ctx));
      toast.success("Deal updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The deal could not be updated.");
    }
  };

  return (
    <Panel className="animate-rise">
      <PanelHeader
        title="Deal and payments"
        description={
          property.listing === "sale"
            ? "Tracking only. A title or escrow company typically holds buyer deposits."
            : "Tracking only. No money moves through this app."
        }
      />
      <div className="p-4">
        <ol className="space-y-2">
          {DEAL_STAGES.map((stage, i) => (
            <li
              key={stage}
              className={cn("flex items-center gap-2", i > reached && "text-muted")}
              aria-current={i === reached ? "step" : undefined}
            >
              {i <= reached ? (
                <CircleCheck aria-label="Done" className="text-success animate-pop size-4.5" />
              ) : (
                <CircleDashed aria-label="Not yet" className="text-line-strong size-4.5" />
              )}
              <span className={cn(i === reached && "font-bold")}>{labels[stage]}</span>
            </li>
          ))}
        </ol>
        <p className="border-line mt-3 border-t pt-3">
          <span className="text-muted block text-xs">
            {property.listing === "sale"
              ? "Agency commission at a sample 2.5%"
              : "Leasing fee, sample of one month's rent"}
          </span>
          <span className="text-lg font-extrabold tabular-nums">
            {formatMoney(agencyFee(property))}
          </span>
        </p>
        {unsigned ? (
          <Button
            className="mt-3 w-full"
            onClick={() => apply((db, ctx) => signAgreement(db, lead.id, ctx))}
          >
            Record signed buyer agreement
          </Button>
        ) : (
          next &&
          lead.status !== "lost" && (
            <Button variant="primary" className="mt-3 w-full" onClick={advance}>
              Mark: {labels[next]}
            </Button>
          )
        )}
      </div>
    </Panel>
  );
}
