"use client";

import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { storylineSteps } from "@/domain/storyline";
import { cn } from "@/lib/cn";
import { startInquiry } from "@/services/conversation";
import { useDemoStore } from "@/store/demo-store";
import { usePrefsStore } from "@/store/prefs-store";
import { useUiStore } from "@/store/ui-store";

/** Steps the presenter only looks at. They complete as soon as the data exists. */
const REVIEW = [
  { id: "status", label: "Open the lead record" },
  { id: "dashboard", label: "Show the overview" },
];

/**
 * A talking point and the single next action, docked under the screen being
 * shown so the presenter never has to cover it.
 */
export function GuideBar({ onReset }: { onReset: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const db = useDemoStore((s) => s.db);
  const apply = useDemoStore((s) => s.apply);
  const openBooking = useUiStore((s) => s.openBooking);
  const setPrefs = usePrefsStore((s) => s.set);
  const steps = storylineSteps(db);
  const pending = steps.findIndex((s) => !s.done);

  // Once the viewing is booked, walk through the results one screen at a time.
  const review =
    pending === -1 ? REVIEW.find((r) => steps.find((s) => s.id === r.id)?.href !== pathname) : null;
  const onOverview = pending === -1 && pathname === "/";
  const index =
    pending !== -1
      ? pending
      : onOverview
        ? steps.length - 1
        : steps.findIndex((s) => s.id === "status");
  const step = steps[index]!;
  const finished = onOverview;

  let action: { label: string; run: () => void } | null = null;
  if (!db.simulation) {
    action = {
      label: "Simulate new inquiry",
      run: () => {
        apply(startInquiry);
        router.push("/conversations?lead=lead-demo");
      },
    };
  } else if (finished) {
    action = null;
  } else if (step.id === "book" && pathname === "/conversations") {
    action = {
      label: "Schedule viewing",
      run: () => openBooking({ leadId: db.simulation?.leadId }),
    };
  } else if (review) {
    action = {
      label: review.label,
      run: () => router.push(steps.find((s) => s.id === review.id)?.href ?? "/"),
    };
  } else if (pathname !== step.href) {
    action = { label: "Take me there", run: () => router.push(step.href) };
  }

  return (
    <aside
      aria-label="Demo guide"
      className="animate-rise bg-ink shadow-float fixed right-0 bottom-0 left-0 z-30 border-t border-white/10 text-white lg:left-(--sidebar)"
    >
      <div className="flex gap-0.5" aria-hidden>
        {steps.map((s) => (
          <span
            key={s.id}
            className={cn(
              "h-1 flex-1 bg-white/15 transition-colors duration-500",
              s.done && "bg-signal",
            )}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:flex-nowrap sm:px-6">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/12 font-bold tabular-nums max-sm:hidden">
          {finished ? <Check className="size-4" /> : index + 1}
        </span>
        <div className="min-w-0 flex-1" aria-live="polite">
          <p className="font-bold sm:truncate">
            {finished ? "Story complete" : step.title}
            <span className="ml-2 text-xs font-semibold text-white/60">
              Step {index + 1} of {steps.length}
            </span>
          </p>
          <p className="text-[13px] text-white/75 max-sm:hidden">{step.hint}</p>
        </div>
        {action && (
          <Button
            variant="primary"
            className="max-sm:order-last max-sm:w-full"
            onClick={action.run}
          >
            {action.label} <ArrowRight />
          </Button>
        )}
        {finished && (
          <Button className="max-sm:order-last max-sm:w-full" onClick={onReset}>
            <RotateCcw /> Run again
          </Button>
        )}
        <button
          type="button"
          aria-label="Hide the guide bar"
          onClick={() => setPrefs({ guided: false })}
          className="rounded-control p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>
    </aside>
  );
}
