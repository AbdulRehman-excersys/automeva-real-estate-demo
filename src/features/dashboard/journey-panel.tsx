"use client";

import { CalendarCheck, ChevronRight, Inbox, MessagesSquare, UserCheck } from "lucide-react";
import Link from "next/link";
import { Panel } from "@/components/ui/panel";
import type { Journey } from "@/domain/insights";
import { useCountUp } from "@/hooks/use-count-up";

interface Stage {
  label: string;
  value: number;
  note: string;
  href: string;
  icon: typeof Inbox;
}

/** The product's story in one line: how far this period's inquiries got. */
export function JourneyPanel({
  data,
  days,
  medianReply,
}: {
  data: Journey;
  days: number;
  medianReply: number | null;
}) {
  const share = (value: number, of: number) => (of ? Math.round((value / of) * 100) : 0);
  const stages: Stage[] = [
    {
      label: "Inquiries",
      value: data.inquiries,
      note: `Received in ${days} days`,
      href: "/leads",
      icon: Inbox,
    },
    {
      label: "Answered",
      value: data.answered,
      note: medianReply === null ? "No replies yet" : `Median reply ${Math.round(medianReply)} min`,
      href: "/conversations",
      icon: MessagesSquare,
    },
    {
      label: "Qualified",
      value: data.qualified,
      note: `${share(data.qualified, data.answered)}% of answered`,
      href: "/leads?status=qualified",
      icon: UserCheck,
    },
    {
      label: "Viewings",
      value: data.viewing,
      note: `${share(data.viewing, data.qualified)}% of qualified`,
      href: "/appointments",
      icon: CalendarCheck,
    },
  ];

  return (
    <Panel aria-label="Lead journey" className="mb-4 overflow-hidden">
      <ol className="bg-line grid grid-cols-2 gap-px md:grid-cols-4">
        {stages.map((stage, i) => (
          <JourneyStage
            key={stage.label}
            stage={stage}
            width={share(stage.value, data.inquiries)}
            delay={i * 80}
            last={i === stages.length - 1}
          />
        ))}
      </ol>
    </Panel>
  );
}

function JourneyStage({
  stage,
  width,
  delay,
  last,
}: {
  stage: Stage;
  width: number;
  delay: number;
  last: boolean;
}) {
  const value = useCountUp(stage.value);
  const Icon = stage.icon;
  return (
    <li className="bg-surface relative">
      <Link href={stage.href} className="group hover:bg-canvas block p-4 transition-colors">
        <span className="text-ink-soft flex items-center gap-2 text-[13px] font-bold">
          <Icon aria-hidden className="text-brand size-4" />
          {stage.label}
        </span>
        <span className="mt-1 block text-[32px] leading-tight font-extrabold tabular-nums">
          {value}
        </span>
        <span className="text-muted block text-xs">{stage.note}</span>
        <span aria-hidden className="bg-sunken mt-3 block h-1.5 overflow-hidden rounded-full">
          <span
            className="animate-grow bg-brand block h-full origin-left rounded-full transition-[width] duration-700"
            style={{ width: `${width}%`, animationDelay: `${delay}ms` }}
          />
        </span>
      </Link>
      {!last && (
        <ChevronRight
          aria-hidden
          className="border-line bg-surface text-muted pointer-events-none absolute top-1/2 -right-2.5 z-10 size-5 -translate-y-1/2 rounded-full border max-md:hidden"
        />
      )}
    </li>
  );
}
