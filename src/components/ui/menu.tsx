"use client";

import * as Primitive from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

const surface =
  "z-50 min-w-48 rounded-panel border border-line bg-surface p-1 shadow-float data-[state=open]:animate-enter data-[state=closed]:animate-fade-out";
const item =
  "flex items-center justify-between gap-4 rounded-control px-2.5 py-1.5 text-sm outline-none data-highlighted:bg-sunken";

export function Menu({ trigger, children }: { trigger: ReactNode; children: ReactNode }) {
  return (
    <Primitive.Root>
      <Primitive.Trigger asChild>{trigger}</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content align="end" sideOffset={4} className={surface}>
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}

export function MenuItem({ onSelect, children }: { onSelect: () => void; children: ReactNode }) {
  return (
    <Primitive.Item onSelect={onSelect} className={item}>
      {children}
    </Primitive.Item>
  );
}

export function MenuChoices({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <Primitive.Sub>
      <Primitive.SubTrigger className={item}>
        {label}
        <ChevronRight className="text-muted size-4" />
      </Primitive.SubTrigger>
      <Primitive.Portal>
        <Primitive.SubContent className={surface} collisionPadding={8}>
          <Primitive.RadioGroup value={value} onValueChange={onChange}>
            {options.map((o) => (
              <Primitive.RadioItem key={o.value} value={o.value} className={item}>
                {o.label}
                <Primitive.ItemIndicator>
                  <Check className="text-brand size-4" />
                </Primitive.ItemIndicator>
              </Primitive.RadioItem>
            ))}
          </Primitive.RadioGroup>
        </Primitive.SubContent>
      </Primitive.Portal>
    </Primitive.Sub>
  );
}
