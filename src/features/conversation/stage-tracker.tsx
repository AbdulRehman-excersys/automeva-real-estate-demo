import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export function StageTracker({ stages }: { stages: { label: string; done: boolean }[] }) {
  const current = stages.findIndex((s) => !s.done);
  return (
    <ol
      aria-label="Conversation progress"
      className="border-line bg-canvas flex border-b px-3 py-2"
    >
      {stages.map((stage, i) => (
        <li
          key={stage.label}
          aria-current={i === current ? "step" : undefined}
          className="flex flex-1 items-center gap-1.5 last:flex-none"
        >
          <span
            className={cn(
              "border-line-strong grid size-5 shrink-0 place-items-center rounded-full border text-[11px] font-bold transition-colors duration-300",
              i === current && "border-brand text-brand",
              stage.done && "animate-pop border-success bg-success text-white",
            )}
          >
            {stage.done ? <Check aria-label="Done" className="size-3" strokeWidth={3} /> : i + 1}
          </span>
          <span
            className={cn(
              "text-xs font-bold whitespace-nowrap",
              !stage.done && i !== current && "text-muted font-semibold",
              i !== current && "max-sm:sr-only",
            )}
          >
            {stage.label}
          </span>
          {i < stages.length - 1 && (
            <span
              aria-hidden
              className={cn("bg-line-strong mr-1.5 h-px flex-1", stage.done && "bg-success")}
            />
          )}
        </li>
      ))}
    </ol>
  );
}
