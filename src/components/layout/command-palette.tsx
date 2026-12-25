"use client";

import * as Primitive from "@radix-ui/react-dialog";
import { Building2, CalendarPlus, CornerDownLeft, Play, Search, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ComponentType } from "react";
import { cn } from "@/lib/cn";
import { startInquiry } from "@/services/conversation";
import { useDemoStore } from "@/store/demo-store";
import { usePrefsStore } from "@/store/prefs-store";
import { useUiStore } from "@/store/ui-store";
import { NAV } from "./nav";

interface Command {
  id: string;
  label: string;
  group: "Actions" | "Go to" | "Leads" | "Properties";
  icon: ComponentType<{ className?: string }>;
  run: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const db = useDemoStore((s) => s.db);
  const apply = useDemoStore((s) => s.apply);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const needle = term.trim().toLowerCase();
  const matches = (text: string) => text.toLowerCase().includes(needle);
  const go = (href: string) => () => router.push(href);

  const commands: Command[] = [
    {
      id: "guided",
      label: "Start the guided demo",
      group: "Actions" as const,
      icon: Play,
      run: () => usePrefsStore.getState().set({ guided: true }),
    },
    {
      id: "inquiry",
      label: db.simulation ? "Open the demo inquiry" : "Simulate new inquiry",
      group: "Actions" as const,
      icon: Play,
      run: () => {
        apply(startInquiry);
        router.push("/conversations?lead=lead-demo");
      },
    },
    {
      id: "book",
      label: "Schedule a viewing",
      group: "Actions" as const,
      icon: CalendarPlus,
      run: () => useUiStore.getState().openBooking(),
    },
    ...NAV.map((n) => ({
      id: n.href,
      label: n.label,
      group: "Go to" as const,
      icon: n.icon,
      run: go(n.href),
    })),
  ].filter((c) => matches(c.label));

  if (needle) {
    commands.push(
      ...db.leads
        .filter((l) => matches(`${l.name} ${l.email} ${l.phone}`))
        .slice(0, 5)
        .map((l) => ({
          id: l.id,
          label: l.name,
          group: "Leads" as const,
          icon: UserRound,
          run: go(`/leads/${l.id}`),
        })),
      ...db.properties
        .filter((p) => matches(`${p.title} ${p.neighborhood} ${p.address}`))
        .slice(0, 4)
        .map((p) => ({
          id: p.id,
          label: p.title,
          group: "Properties" as const,
          icon: Building2,
          run: go(`/properties?open=${p.id}`),
        })),
    );
  }

  const change = (value: boolean) => {
    setOpen(value);
    setTerm("");
    setActive(0);
  };
  const choose = (command: Command) => {
    change(false);
    command.run();
  };

  return (
    <Primitive.Root open={open} onOpenChange={change}>
      <Primitive.Trigger className="rounded-control border-line bg-canvas text-muted hover:border-line-strong hover:text-ink flex h-9 items-center gap-2 border px-2.5 transition-colors md:w-64">
        <Search className="size-4" />
        <span className="max-md:sr-only">Search or jump to</span>
        <kbd className="border-line bg-surface ml-auto rounded border px-1.5 font-sans text-xs max-md:hidden">
          Ctrl K
        </kbd>
      </Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Overlay className="bg-ink/40 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in fixed inset-0 z-40" />
        <Primitive.Content
          aria-describedby={undefined}
          className="rounded-panel bg-surface shadow-float data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden"
        >
          <Primitive.Title className="sr-only">Search and commands</Primitive.Title>
          <input
            role="combobox"
            aria-label="Search leads, properties and commands"
            aria-expanded
            aria-controls="command-list"
            aria-activedescendant={commands[active] ? `cmd-${commands[active].id}` : undefined}
            placeholder="Search leads, properties or commands"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((i) => Math.min(i + 1, commands.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => Math.max(i - 1, 0));
              }
              if (e.key === "Enter" && commands[active]) choose(commands[active]);
            }}
            className="border-line placeholder:text-muted w-full border-b px-4 py-3.5 text-base outline-none"
          />
          <ul id="command-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-1.5">
            {commands.map((c, i) => (
              <li key={c.id} role="presentation">
                {c.group !== commands[i - 1]?.group && (
                  <p className="text-muted px-2.5 pt-2 pb-1 text-xs font-semibold">{c.group}</p>
                )}
                <div
                  id={`cmd-${c.id}`}
                  role="option"
                  aria-selected={i === active}
                  ref={
                    i === active ? (el) => el?.scrollIntoView?.({ block: "nearest" }) : undefined
                  }
                  onClick={() => choose(c)}
                  onMouseMove={() => setActive(i)}
                  className={cn(
                    "rounded-control flex cursor-pointer items-center gap-2.5 px-2.5 py-2 font-semibold",
                    i === active && "bg-brand-soft text-brand-deep",
                  )}
                >
                  <c.icon className="size-4" />
                  <span className="truncate">{c.label}</span>
                  {i === active && <CornerDownLeft aria-hidden className="ml-auto size-3.5" />}
                </div>
              </li>
            ))}
            {commands.length === 0 && (
              <li className="text-muted px-2.5 py-6 text-center">
                Nothing matches “{term.trim()}”.
              </li>
            )}
          </ul>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
