import {
  ArrowRightLeft,
  Bell,
  CalendarCheck,
  Inbox,
  MessageSquare,
  StickyNote,
  UserRound,
  Workflow,
} from "lucide-react";
import type { Activity, ActivityKind } from "@/domain/types";
import { formatDateTime } from "@/lib/format";

const ICON: Record<ActivityKind, typeof Inbox> = {
  inquiry: Inbox,
  message: MessageSquare,
  status: ArrowRightLeft,
  assignment: UserRound,
  note: StickyNote,
  "follow-up": Bell,
  appointment: CalendarCheck,
  automation: Workflow,
};

export const byNewest = <T extends { at: string }>(items: T[]) =>
  // Entries written by one action share a timestamp; the later one is shown first.
  [...items].reverse().sort((a, b) => b.at.localeCompare(a.at));

export function ActivityTimeline({ items }: { items: Activity[] }) {
  return (
    <ol>
      {byNewest(items).map((item) => {
        const Icon = ICON[item.kind];
        return (
          <li key={item.id} className="group relative flex gap-3 pb-4 last:pb-0">
            <span
              aria-hidden
              className="bg-line absolute top-7 bottom-0 left-3.5 w-px group-last:hidden"
            />
            <span className="border-line bg-surface grid size-7 shrink-0 place-items-center rounded-full border">
              <Icon aria-hidden className="text-ink-soft size-3.5" />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="font-semibold">{item.summary}</p>
              <p className="text-muted text-xs">
                {item.actor}, {formatDateTime(item.at)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
