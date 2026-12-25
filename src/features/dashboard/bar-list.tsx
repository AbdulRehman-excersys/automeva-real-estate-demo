import Link from "next/link";

/** Labelled horizontal bars. Readable without colour or a pointer. */
export function BarList({ items }: { items: { label: string; value: number; href?: string }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const row = (
          <>
            <span className="w-28 shrink-0 truncate">{item.label}</span>
            <span aria-hidden className="h-2 flex-1">
              <span
                className="bg-brand animate-grow block h-full origin-left rounded-r-sm transition-[width] duration-500"
                style={{ width: `${(item.value / max) * 100}%` }}
              />
            </span>
            <span className="w-7 text-right font-bold tabular-nums">{item.value}</span>
          </>
        );
        return (
          <li key={item.label}>
            {item.href ? (
              <Link
                href={item.href}
                className="rounded-control hover:bg-sunken flex items-center gap-3 px-1 py-1"
              >
                {row}
              </Link>
            ) : (
              <div className="flex items-center gap-3 px-1 py-1">{row}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
