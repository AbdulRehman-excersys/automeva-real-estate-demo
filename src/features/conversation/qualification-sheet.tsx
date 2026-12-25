import { CircleCheck, CircleDashed, CircleX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { replyOptions } from "@/data/script";
import { assessQualification, type Criterion } from "@/domain/qualification";
import type { Lead, Message, Property, Qualification } from "@/domain/types";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";

function display(key: Criterion["key"], q: Qualification, property: Property): string {
  switch (key) {
    case "intent":
      return q.intent === "buy" ? "Buying" : "Renting";
    case "budget":
      return `Up to ${formatMoney(q.budget ?? 0)}${property.listing === "rent" ? " a month" : ""}`;
    case "location":
      return q.location ?? "";
    case "timelineMonths":
      return `Within ${q.timelineMonths} month${q.timelineMonths === 1 ? "" : "s"}`;
  }
}

/** The buyer's own words that produced a scripted answer. */
function evidence(key: Criterion["key"], messages: Message[]): string | undefined {
  const scripted = (["intent", "budget", "location", "timeline"] as const)
    .flatMap(replyOptions)
    .filter((o) => o.captures?.[key] !== undefined)
    .map((o) => o.text);
  return messages.find((m) => m.from === "lead" && scripted.includes(m.body))?.body;
}

const ICON: Record<Criterion["state"], React.ReactNode> = {
  met: <CircleCheck className="text-success size-4.5" aria-label="Meets criteria" />,
  "not-met": <CircleX className="text-warning size-4.5" aria-label="Does not meet criteria" />,
  unknown: <CircleDashed className="text-line-strong size-4.5" aria-label="Not yet known" />,
};

export function QualificationSheet({
  lead,
  property,
  messages,
}: {
  lead: Lead;
  property: Property;
  messages: Message[];
}) {
  const { criteria, complete, qualified } = assessQualification(lead.qualification, property);
  const met = criteria.filter((c) => c.state === "met").length;
  return (
    <Panel aria-label="Lead qualification" className="overflow-hidden">
      <header className="border-line border-b px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-bold">Qualification</h2>
          {complete ? (
            <Badge tone={qualified ? "success" : "warning"}>
              {qualified ? "Qualified" : "Not yet qualified"}
            </Badge>
          ) : (
            <Badge>In progress</Badge>
          )}
        </div>
        <div
          role="progressbar"
          aria-label="Criteria met"
          aria-valuemin={0}
          aria-valuemax={criteria.length}
          aria-valuenow={met}
          className="mt-2 flex gap-1"
        >
          {criteria.map((c) => (
            <span
              key={c.key}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                c.state === "met"
                  ? "bg-success"
                  : c.state === "not-met"
                    ? "bg-warning"
                    : "bg-sunken"
              }`}
            />
          ))}
        </div>
      </header>
      <ul className="divide-line divide-y">
        {criteria.map((c) => {
          const quote = evidence(c.key, messages);
          return (
            <li
              key={`${c.key}-${c.state}`}
              className={cn("flex gap-3 px-4 py-2.5", quote && "animate-flash")}
            >
              <span className="pt-0.5">{ICON[c.state]}</span>
              <div className="min-w-0">
                <p className="text-muted text-xs">{c.label}</p>
                <p className="font-bold">
                  {c.state === "unknown" ? (
                    <span className="text-muted font-normal">Not asked yet</span>
                  ) : (
                    display(c.key, lead.qualification, property)
                  )}
                </p>
                {quote && (
                  <p className="border-brand/40 text-ink-soft animate-enter mt-1 border-l-2 pl-2 text-xs">
                    “{quote}”
                  </p>
                )}
                {c.state === "not-met" && <p className="text-warning text-xs">{c.explanation}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
