import { ChevronDown } from "lucide-react";
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full min-w-0 rounded-control border border-line-strong bg-surface text-sm text-ink placeholder:text-muted aria-invalid:border-danger disabled:opacity-60";

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }) {
  return <input className={cn(control, "h-9 px-3", className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { ref?: Ref<HTMLTextAreaElement> }) {
  return <textarea className={cn(control, "min-h-20 px-3 py-2", className)} {...props} />;
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { ref?: Ref<HTMLSelectElement> }) {
  return (
    <span className={cn("relative inline-block min-w-0", className)}>
      <select className={cn(control, "h-9 appearance-none pr-8 pl-3")} {...props}>
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="text-muted pointer-events-none absolute top-2.5 right-2.5 size-4"
      />
    </span>
  );
}

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[13px] font-semibold">{label}</span>
      {children}
      {hint && !error && <span className="text-muted text-xs">{hint}</span>}
      {error && (
        <span role="alert" className="text-danger text-xs font-semibold">
          {error}
        </span>
      )}
    </label>
  );
}
