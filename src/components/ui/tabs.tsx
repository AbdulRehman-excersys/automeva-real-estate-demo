"use client";

import * as Primitive from "@radix-ui/react-tabs";

export const Tabs = Primitive.Root;
export const TabPanel = Primitive.Content;

export function TabList({
  tabs,
  label,
}: {
  tabs: { value: string; label: string }[];
  label: string;
}) {
  return (
    <Primitive.List aria-label={label} className="border-line flex gap-4 border-b px-4">
      {tabs.map((t) => (
        <Primitive.Trigger
          key={t.value}
          value={t.value}
          className="text-muted data-[state=active]:border-brand data-[state=active]:text-ink -mb-px border-b-2 border-transparent py-3 text-sm font-semibold"
        >
          {t.label}
        </Primitive.Trigger>
      ))}
    </Primitive.List>
  );
}
