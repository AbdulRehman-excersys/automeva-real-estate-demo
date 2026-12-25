"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { AppointmentBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, PageHeader, Panel, PanelHeader } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import { JourneyPanel } from "./journey-panel";
import { byNewest } from "@/features/leads/activity-timeline";
import { commissionSummary } from "@/domain/deals";
import { STATUS_LABEL } from "@/domain/labels";
import { attentionList, journey } from "@/domain/insights";
import { dashboardMetrics } from "@/domain/metrics";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/cn";
import { formatDateTime, formatMoney, formatRelative } from "@/lib/format";
import { useDemoStore } from "@/store/demo-store";
import { BarList } from "./bar-list";
import { ResponseChart } from "./response-chart";

const RANGES = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
];

export function DashboardView() {
  const db = useDemoStore((s) => s.db);
  const now = useNow();
  const [days, setDays] = useState(30);
  const m = dashboardMetrics(db, days, now);

  const tasks = attentionList(db, now);
  const money = commissionSummary(db);

  const upcoming = db.appointments
    .filter(
      (a) => a.status !== "cancelled" && a.status !== "completed" && new Date(a.startsAt) > now,
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .slice(0, 4);
  const recent = byNewest(db.activities).slice(0, 7);
  const leadName = (id: string) => db.leads.find((l) => l.id === id)?.name;
  const enabled = db.automations.filter((a) => a.enabled).length;

  return (
    <>
      <PageHeader
        title="Overview"
        description={`${db.settings.businessName}, ${now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}`}
        actions={<Segmented label="Date range" value={days} options={RANGES} onChange={setDays} />}
      />

      <JourneyPanel
        data={journey(db, days, now)}
        days={days}
        medianReply={m.medianResponseMinutes}
      />

      <Panel className="mb-4">
        <dl className="flex flex-wrap items-center gap-x-10 gap-y-2 px-4 py-3">
          {(
            [
              ["Open deals", String(money.openDeals)],
              ["Expected commission", formatMoney(money.expected)],
              ["Received to date", formatMoney(money.received)],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted text-xs">{label}</dt>
              <dd className="text-lg font-extrabold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-muted px-4 pb-3 text-xs">Sample figures at sample rates</p>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <PanelHeader
            title="Needs your attention"
            description={`${tasks.length} open items`}
            action={
              <ButtonLink size="sm" variant="ghost" href="/leads?due=1">
                Follow-ups
              </ButtonLink>
            }
          />
          {tasks.length === 0 ? (
            <EmptyState title="All caught up">Nothing is waiting on your team.</EmptyState>
          ) : (
            <ul className="divide-line divide-y">
              {tasks.slice(0, 4).map((t, i) => (
                <li key={t.id} className="animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
                  <Link
                    href={`/leads/${t.leadId}`}
                    className="group hover:bg-canvas flex items-center gap-3 px-4 py-2.5"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "h-8 w-1 rounded-full",
                        t.urgency === "now" ? "bg-brand" : "bg-line-strong",
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{t.title}</span>
                      <span className="text-muted block truncate text-[13px]">{t.detail}</span>
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="text-muted size-4 transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel className="lg:col-span-2">
          <PanelHeader title="Response activity" description="Inquiries received and answered" />
          <div className="p-4">
            <ResponseChart data={m.daily} />
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Lead sources" description="Where inquiries came from" />
          <div className="p-4">
            {m.sources.length ? (
              <BarList items={m.sources.map((s) => ({ label: s.source, value: s.count }))} />
            ) : (
              <p className="text-muted">No leads in this period.</p>
            )}
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Pipeline" description="Current stage of leads in this period" />
          <div className="p-4">
            <BarList
              items={m.pipeline.map((p) => ({
                label: STATUS_LABEL[p.status],
                value: p.count,
                href: `/leads?status=${p.status}`,
              }))}
            />
          </div>
        </Panel>
        <Panel>
          <PanelHeader
            title="Upcoming viewings"
            action={
              <ButtonLink size="sm" variant="ghost" href="/appointments">
                View all
              </ButtonLink>
            }
          />
          {upcoming.length === 0 ? (
            <EmptyState title="Nothing scheduled">Book a viewing from any lead.</EmptyState>
          ) : (
            <ul className="divide-line divide-y">
              {upcoming.map((a) => (
                <li key={a.id}>
                  <Link href={`/leads/${a.leadId}`} className="hover:bg-canvas block px-4 py-3">
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">{leadName(a.leadId)}</span>
                      <AppointmentBadge status={a.status} />
                    </span>
                    <span className="text-muted block text-[13px]">
                      {formatDateTime(a.startsAt)},{" "}
                      {db.properties.find((p) => p.id === a.propertyId)?.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <PanelHeader title="Recent activity" />
          <ul className="divide-line divide-y">
            {recent.map((a) => (
              <li key={a.id}>
                <Link href={`/leads/${a.leadId}`} className="hover:bg-canvas block px-4 py-2.5">
                  <span className="flex justify-between gap-2">
                    <span className="truncate font-bold">{leadName(a.leadId)}</span>
                    <span className="text-muted shrink-0 text-xs">{formatRelative(a.at, now)}</span>
                  </span>
                  <span className="text-muted block truncate text-[13px]">{a.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel className="lg:col-span-3">
          <PanelHeader
            title="AI automation"
            description={`${enabled} of ${db.automations.length} workflows on. Simulated, with no external services connected.`}
            action={
              <ButtonLink size="sm" href="/automations">
                Manage workflows
              </ButtonLink>
            }
          />
          <ul className="grid gap-x-6 gap-y-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {db.automations.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-2">
                <span className="truncate">{a.name}</span>
                <Badge tone={a.enabled ? "success" : "neutral"}>{a.enabled ? "On" : "Off"}</Badge>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
