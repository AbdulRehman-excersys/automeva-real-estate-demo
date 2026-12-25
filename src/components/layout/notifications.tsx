"use client";

import * as Popover from "@radix-ui/react-popover";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { notifications } from "@/domain/insights";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/cn";
import { formatRelative } from "@/lib/format";
import { useDemoStore } from "@/store/demo-store";
import { usePrefsStore } from "@/store/prefs-store";

/** Before the list is first opened, only the last two hours count as unread. */
const UNSEEN_WINDOW = 2 * 3_600_000;

export function Notifications() {
  const [open, setOpen] = useState(false);
  /** Read marker as it was when the list was opened, so new items stay marked. */
  const [openedSince, setOpenedSince] = useState("");
  const db = useDemoStore((s) => s.db);
  const seenAt = usePrefsStore((s) => s.seenAt);
  const now = useNow(15_000);
  const items = notifications(db);
  const since = seenAt ?? new Date(now.getTime() - UNSEEN_WINDOW).toISOString();
  const unread = items.filter((a) => a.at > since).length;

  return (
    <Popover.Root
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (value) {
          setOpenedSince(since);
          usePrefsStore.getState().set({ seenAt: new Date().toISOString() });
        }
      }}
    >
      <Popover.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell />
          {unread > 0 && (
            <span
              key={unread}
              aria-hidden
              className="animate-pop bg-brand absolute top-1 right-1 grid size-4 place-items-center rounded-full text-[10px] font-bold text-white"
            >
              {unread}
            </span>
          )}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          aria-label="Notifications"
          sideOffset={6}
          className="rounded-panel border-line bg-surface shadow-float data-[state=closed]:animate-fade-out data-[state=open]:animate-enter z-50 w-80 max-w-[calc(100vw-1rem)] border"
        >
          <h2 className="border-line border-b px-4 py-2.5 font-bold">Notifications</h2>
          <ul className="divide-line max-h-96 divide-y overflow-y-auto">
            {items.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/leads/${a.leadId}`}
                  onClick={() => setOpen(false)}
                  className="hover:bg-canvas flex gap-2.5 px-4 py-2.5"
                >
                  <span
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      a.at > openedSince ? "bg-brand" : "bg-line",
                    )}
                  />
                  <span className="min-w-0">
                    <span className="block font-bold">
                      {db.leads.find((l) => l.id === a.leadId)?.name}
                    </span>
                    <span className="text-ink-soft block text-[13px]">{a.summary}</span>
                    <span className="text-muted block text-xs">{formatRelative(a.at, now)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
