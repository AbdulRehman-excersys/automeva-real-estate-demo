"use client";

import * as Primitive from "@radix-ui/react-switch";

export function Switch({
  checked,
  onCheckedChange,
  label,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <Primitive.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      aria-label={label}
      className="bg-line-strong data-[state=checked]:bg-brand relative h-5 w-9 shrink-0 rounded-full transition-colors"
    >
      <Primitive.Thumb className="block size-4 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[18px]" />
    </Primitive.Root>
  );
}
