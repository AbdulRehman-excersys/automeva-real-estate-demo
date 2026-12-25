"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip } from "@/components/ui/tooltip";
import { isFollowUpDue } from "@/domain/metrics";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/cn";
import { useDemoStore } from "@/store/demo-store";
import { NAV_GROUPS, sectionFor } from "./nav";

export function Sidebar({
  collapsed = false,
  onToggle,
  onNavigate,
}: {
  collapsed?: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}) {
  const section = sectionFor(usePathname());
  const now = useNow();
  const db = useDemoStore((s) => s.db);
  const due = db.leads.filter((l) => isFollowUpDue(l, now)).length;

  return (
    <div className="bg-ink flex h-full flex-col overflow-hidden text-white">
      <Link
        href="/"
        onClick={onNavigate}
        className={cn("flex h-14 shrink-0 items-center gap-2.5 px-3.5", collapsed && "px-3")}
      >
        <span className="grid size-9 shrink-0 place-items-center">
          <Image
            src="/brand/leadflow-mark.svg"
            alt={collapsed ? "Automeva AI LeadFlow, overview" : ""}
            width={36}
            height={36}
          />
        </span>
        {!collapsed && (
          <span className="animate-fade-in leading-tight whitespace-nowrap">
            <span className="block text-base font-extrabold tracking-tight">Automeva</span>
            <span className="block text-xs text-white/70">AI LeadFlow</span>
          </span>
        )}
      </Link>

      <nav aria-label="Main" className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p
              className={cn(
                "mb-1 px-2.5 text-xs font-semibold text-white/50",
                collapsed && "sr-only",
              )}
            >
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = section?.href === href;
                const count = href === "/leads" ? due : 0;
                const link = (
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    aria-label={collapsed ? label : undefined}
                    className={cn(
                      "rounded-control relative flex h-9 items-center gap-2.5 px-2.5 font-semibold whitespace-nowrap text-white/70 transition-colors hover:bg-white/8 hover:text-white",
                      active && "bg-ink-raised text-white",
                      collapsed && "justify-center",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "bg-signal absolute top-2 bottom-2 left-0 w-0.5 rounded-full opacity-0 transition-opacity",
                        active && "opacity-100",
                      )}
                    />
                    <Icon className="size-4 shrink-0" />
                    {!collapsed && label}
                    {!collapsed && count > 0 && (
                      <span
                        className="ml-auto rounded-full bg-white/12 px-1.5 text-xs tabular-nums"
                        title="Follow-ups due"
                      >
                        {count}
                        <span className="sr-only"> follow-ups due</span>
                      </span>
                    )}
                  </Link>
                );
                return (
                  <li key={href}>
                    {collapsed ? (
                      <Tooltip label={label} side="right">
                        {link}
                      </Tooltip>
                    ) : (
                      link
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-2">
        {!collapsed && (
          <p className="px-2 pt-1 pb-2 text-xs text-white/60">
            {db.settings.businessName}
            <br />
            Fictional agency, sample data
          </p>
        )}
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "rounded-control flex h-9 w-full items-center gap-2.5 px-2.5 font-semibold text-white/70 hover:bg-white/8 hover:text-white",
              collapsed && "justify-center",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
            {!collapsed && "Collapse"}
          </button>
        )}
      </div>
    </div>
  );
}
