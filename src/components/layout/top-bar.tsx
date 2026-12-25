"use client";

import { ChevronRight, Menu as MenuIcon, Play, RotateCcw, Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Menu, MenuItem } from "@/components/ui/menu";
import { Tooltip } from "@/components/ui/tooltip";
import { SIGNED_IN_USER } from "@/data/catalog";
import { useDemoStore } from "@/store/demo-store";
import { usePrefsStore } from "@/store/prefs-store";
import { CommandPalette } from "./command-palette";
import { sectionFor } from "./nav";
import { Notifications } from "./notifications";

export function TopBar({ onOpenNav, onReset }: { onOpenNav: () => void; onReset: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const section = sectionFor(pathname);
  const leadName = useDemoStore((s) => s.db.leads.find((l) => pathname === `/leads/${l.id}`)?.name);
  const guided = usePrefsStore((s) => s.guided);
  const setPrefs = usePrefsStore((s) => s.set);

  return (
    <header className="border-line bg-surface sticky top-0 z-20 flex h-14 items-center gap-1.5 border-b px-3 sm:gap-2 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open navigation"
        onClick={onOpenNav}
      >
        <MenuIcon />
      </Button>
      <nav aria-label="Breadcrumb" className="mr-auto min-w-0 max-sm:hidden">
        <ol className="flex items-center gap-1.5">
          <li>
            {leadName ? (
              <Link href="/leads" className="text-muted hover:text-ink">
                {section?.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-bold">
                {section?.label}
              </span>
            )}
          </li>
          {leadName && (
            <li className="flex min-w-0 items-center gap-1.5">
              <ChevronRight aria-hidden className="text-muted size-3.5" />
              <span aria-current="page" className="truncate font-bold">
                {leadName}
              </span>
            </li>
          )}
        </ol>
      </nav>
      <span className="bg-warning-soft text-warning rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap max-md:hidden max-sm:mr-auto">
        Demo: sample data
      </span>
      <span className="max-sm:mr-auto">
        <CommandPalette />
      </span>
      <Tooltip label={guided ? "Hide the guide bar" : "Show the guide bar"}>
        <Button aria-pressed={guided} onClick={() => setPrefs({ guided: !guided })}>
          <Play />
          <span className="max-lg:sr-only">Guided demo</span>
        </Button>
      </Tooltip>
      <Notifications />
      <Menu
        trigger={
          <button
            type="button"
            aria-label={`OH, account menu for ${SIGNED_IN_USER.name}`}
            className="rounded-full"
          >
            <Avatar name={SIGNED_IN_USER.name} className="bg-ink text-white" />
          </button>
        }
      >
        <p className="px-2.5 py-2">
          <span className="block font-bold">{SIGNED_IN_USER.name}</span>
          <span className="text-muted block text-xs">{SIGNED_IN_USER.title}, sample user</span>
        </p>
        <MenuItem onSelect={() => setPrefs({ welcomeSeen: false })}>
          Show welcome screen <Sparkles className="text-muted size-4" />
        </MenuItem>
        <MenuItem onSelect={() => router.push("/settings")}>
          Settings <Settings className="text-muted size-4" />
        </MenuItem>
        <MenuItem onSelect={onReset}>
          Reset demo <RotateCcw className="text-muted size-4" />
        </MenuItem>
      </Menu>
    </header>
  );
}
