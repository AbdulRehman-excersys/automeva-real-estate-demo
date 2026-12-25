"use client";

import { Check, ChevronDown, LoaderCircle, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel } from "@/components/ui/panel";
import { Switch } from "@/components/ui/switch";
import { byNewest } from "@/features/leads/activity-timeline";
import type { Automation } from "@/domain/types";
import { cn } from "@/lib/cn";
import { formatRelative } from "@/lib/format";
import { testRun } from "@/services/automations";
import { useDemoStore } from "@/store/demo-store";

const STEP_MS = 600;

export function AutomationsView() {
  const automations = useDemoStore((s) => s.db.automations);
  return (
    <>
      <PageHeader
        title="Automations"
        description="The steps that run on their own. These are simulations inside this demo; no email, SMS or CRM service is connected."
      />
      <div className="space-y-3">
        {automations.map((a) => (
          <Workflow key={a.id} automation={a} />
        ))}
      </div>
    </>
  );
}

function Workflow({ automation }: { automation: Automation }) {
  const allRuns = useDemoStore((s) => s.db.runs);
  const apply = useDemoStore((s) => s.apply);
  const toggle = useDemoStore((s) => s.toggle);
  const [open, setOpen] = useState(false);
  /** Index of the action being simulated, or null when idle. */
  const [progress, setProgress] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const runs = byNewest(allRuns.filter((r) => r.automationId === automation.id));
  const historyId = `history-${automation.id}`;

  useEffect(() => {
    if (progress === null) return;
    const timer = window.setTimeout(() => {
      if (progress < automation.actions.length - 1) return setProgress(progress + 1);
      apply((db, ctx) => testRun(db, automation.id, ctx));
      setProgress(null);
      setFinished(true);
      toast.success("Test run finished", { description: automation.name });
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [progress, automation, apply]);

  return (
    <Panel>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3 p-4">
        <Switch
          label={`Turn ${automation.name} ${automation.enabled ? "off" : "on"}`}
          checked={automation.enabled}
          onCheckedChange={(on) => {
            toggle(automation.id, on);
            setProgress(null);
            setFinished(false);
            toast.success(`${automation.name} turned ${on ? "on" : "off"}`);
          }}
        />
        <div className="min-w-0 flex-1 basis-64">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-bold">{automation.name}</h2>
            <Badge tone={automation.enabled ? "success" : "neutral"}>
              {automation.enabled ? "On" : "Off"}
            </Badge>
          </div>
          <ol
            className="mt-2 flex flex-wrap items-center gap-y-1.5 text-[13px]"
            aria-label="Trigger and actions"
          >
            <li className="rounded-control bg-ink px-2 py-1 font-semibold text-white">
              {automation.trigger}
            </li>
            {automation.actions.map((action, i) => {
              const running = progress === i;
              const done = finished || (progress !== null && i < progress);
              return (
                <li key={action} className="flex items-center">
                  <span aria-hidden className="bg-line-strong h-px w-4" />
                  <span
                    className={cn(
                      "rounded-control border-line-strong flex items-center gap-1 border px-2 py-1",
                      running && "border-brand bg-brand-soft",
                      done && "border-success bg-success-soft",
                    )}
                  >
                    {running && (
                      <LoaderCircle aria-label="Running" className="size-3.5 animate-spin" />
                    )}
                    {done && <Check aria-label="Done" className="text-success size-3.5" />}
                    {action}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-muted text-[13px]">
            Last run:{" "}
            <span className="text-ink font-semibold">
              {runs[0] ? formatRelative(runs[0].at) : "Never"}
            </span>
          </p>
          <Button
            size="sm"
            disabled={!automation.enabled || progress !== null}
            title={automation.enabled ? undefined : "Turn the workflow on to run it"}
            onClick={() => {
              setFinished(false);
              setProgress(0);
            }}
          >
            <Play /> Test run
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-expanded={open}
            aria-controls={historyId}
            onClick={() => setOpen(!open)}
          >
            History ({runs.length})
            <ChevronDown className={cn("transition-transform", open && "rotate-180")} />
          </Button>
        </div>
      </div>
      {progress !== null && (
        <div
          role="progressbar"
          aria-label={`Running ${automation.name}`}
          aria-valuemin={0}
          aria-valuemax={automation.actions.length}
          aria-valuenow={progress + 1}
          className="bg-sunken h-1"
        >
          <div
            className="bg-brand h-full transition-[width] duration-500"
            style={{ width: `${((progress + 1) / automation.actions.length) * 100}%` }}
          />
        </div>
      )}
      {finished && runs[0] && (
        <p
          role="status"
          className="animate-enter border-line bg-success-soft text-success border-t px-4 py-2 font-semibold"
        >
          {runs[0].detail}. Added to the lead&apos;s timeline; nothing was sent.
        </p>
      )}
      {open && (
        <ul
          id={historyId}
          className="divide-line border-line bg-canvas max-h-64 divide-y overflow-y-auto border-t"
        >
          {runs.length === 0 && (
            <li className="text-muted px-4 py-3">This workflow has not run yet.</li>
          )}
          {runs.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2">
              <Badge tone={r.outcome === "success" ? "success" : "warning"}>
                {r.outcome === "success" ? "Succeeded" : "Skipped"}
              </Badge>
              {r.leadId ? (
                <Link href={`/leads/${r.leadId}`} className="hover:text-brand flex-1">
                  {r.detail}
                </Link>
              ) : (
                <span className="flex-1">{r.detail}</span>
              )}
              <span className="text-muted text-xs">{formatRelative(r.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
