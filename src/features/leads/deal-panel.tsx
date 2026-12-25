"use client";

import { CircleCheck, CircleDashed } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { agencyFee, DEAL_LABELS, defaultRate, nextDealStage } from "@/domain/deals";
import { DEAL_STAGES, type Database, type Lead, type Property } from "@/domain/types";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import type { Context } from "@/services/context";
import { advanceDeal, saveOffer } from "@/services/deals";
import { useDemoStore } from "@/store/demo-store";

export function DealPanel({ lead, property }: { lead: Lead; property: Property }) {
  const apply = useDemoStore((s) => s.apply);
  const settings = useDemoStore((s) => s.db.settings);
  const deal = lead.deal;
  const sale = property.listing === "sale";
  const [amount, setAmount] = useState(String(deal?.amount ?? property.price));
  const [rate, setRate] = useState(String(deal?.rate ?? defaultRate(property, settings)));
  const [deposit, setDeposit] = useState("");

  if (lead.status === "lost") return null;
  const reached = deal ? DEAL_STAGES.indexOf(deal.stage) : -1;
  const next = deal ? nextDealStage(deal.stage) : undefined;
  const labels = DEAL_LABELS[property.listing];
  const suggestedDeposit = sale ? Math.round((deal?.amount ?? 0) / 100) : (deal?.amount ?? 0);
  const depositValue = deposit || String(suggestedDeposit);
  const changed = !deal || Number(amount) !== deal.amount || Number(rate) !== deal.rate;

  const run = (command: (db: Database, ctx: Context) => Database, message: string) => {
    try {
      apply(command);
      toast.success(message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The deal could not be updated.");
    }
  };

  return (
    <Panel className="animate-rise">
      <PanelHeader
        title="Deal and payments"
        description={
          sale
            ? "Tracking only. A title or escrow company typically holds buyer deposits."
            : "Tracking only. No money moves through this app."
        }
      />
      <div className="space-y-3 p-4">
        {deal && (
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
                <span className={cn(i === reached && "font-bold")}>
                  {labels[stage]}
                  {stage === "deposit" && deal.deposit ? `: ${formatMoney(deal.deposit)}` : ""}
                </span>
              </li>
            ))}
          </ol>
        )}

        {deal?.stage !== "paid" && (
          <form
            className={cn("space-y-3", deal && "border-line border-t pt-3")}
            onSubmit={(e) => {
              e.preventDefault();
              run(
                (db, ctx) =>
                  saveOffer(db, lead.id, { amount: Number(amount), rate: Number(rate) }, ctx),
                deal ? "Figures updated" : "Offer recorded",
              );
            }}
          >
            <Field label={sale ? "Offer amount ($)" : "Monthly rent ($)"}>
              <Input
                type="number"
                min="1"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>
            <Field label={sale ? "Commission (%)" : "Leasing fee (% of one month)"}>
              <Input
                type="number"
                min="0"
                max="100"
                step="any"
                inputMode="decimal"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
              />
            </Field>
            <p aria-live="polite">
              <span className="text-muted block text-xs">
                {sale ? "Agency commission" : "Leasing fee"}
              </span>
              <span className="text-lg font-extrabold tabular-nums">
                {formatMoney(agencyFee(Number(amount) || 0, Number(rate) || 0))}
              </span>
            </p>
            {changed && (
              <Button type="submit" variant={deal ? "secondary" : "primary"} className="w-full">
                {deal ? "Save changes" : sale ? "Record offer" : "Record application"}
              </Button>
            )}
          </form>
        )}

        {deal?.stage === "paid" && (
          <p>
            <span className="text-muted block text-xs">
              {formatMoney(deal.amount)} at {deal.rate}%
            </span>
            <span className="text-lg font-extrabold tabular-nums">
              {formatMoney(agencyFee(deal.amount, deal.rate))}
            </span>
          </p>
        )}

        {next === "deposit" && (
          <Field label="Deposit received ($)">
            <Input
              type="number"
              min="1"
              inputMode="decimal"
              value={depositValue}
              onChange={(e) => setDeposit(e.target.value)}
            />
          </Field>
        )}
        {next && !changed && (
          <Button
            variant="primary"
            className="w-full"
            onClick={() =>
              run((db, ctx) => advanceDeal(db, lead.id, ctx, Number(depositValue)), "Deal updated")
            }
          >
            Mark: {labels[next]}
          </Button>
        )}
      </div>
    </Panel>
  );
}
