import { cn } from "@/lib/cn";

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "bg-sunken text-ink-soft inline-grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold",
        className,
      )}
    >
      {initials}
    </span>
  );
}
