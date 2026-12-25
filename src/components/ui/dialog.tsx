"use client";

import * as Primitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const placements = {
  center:
    "top-1/2 left-1/2 max-h-[92dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-panel data-[state=open]:animate-dialog-in data-[state=closed]:animate-dialog-out",
  right:
    "inset-y-0 right-0 w-full max-w-md data-[state=open]:animate-drawer-in data-[state=closed]:animate-drawer-out",
  left: "inset-y-0 left-0 w-64 bg-ink! [--drawer-from:-100%] data-[state=open]:animate-drawer-in data-[state=closed]:animate-drawer-out",
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  placement = "center",
  hideHeader,
  footer,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  placement?: keyof typeof placements;
  hideHeader?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Primitive.Root open={open} onOpenChange={onOpenChange}>
      <Primitive.Portal>
        <Primitive.Overlay className="bg-ink/40 fixed inset-0 z-40" />
        <Primitive.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn("bg-surface shadow-float fixed z-50 flex flex-col", placements[placement])}
        >
          <header
            className={cn(
              "border-line flex items-start justify-between gap-3 border-b px-5 py-4",
              hideHeader && "sr-only",
            )}
          >
            <div>
              <Primitive.Title className="text-base font-bold">{title}</Primitive.Title>
              {description && (
                <Primitive.Description className="text-muted text-[13px]">
                  {description}
                </Primitive.Description>
              )}
            </div>
            {!hideHeader && (
              <Primitive.Close
                aria-label="Close"
                className="rounded-control text-muted hover:bg-sunken hover:text-ink p-1"
              >
                <X className="size-4" />
              </Primitive.Close>
            )}
          </header>
          <div className={cn("min-h-0 flex-1 overflow-y-auto", !hideHeader && "p-5")}>
            {children}
          </div>
          {footer && (
            <footer className="border-line flex justify-end gap-2 border-t px-5 py-3">
              {footer}
            </footer>
          )}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
