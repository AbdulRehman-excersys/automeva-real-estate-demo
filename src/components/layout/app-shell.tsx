"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Toaster, toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BookingDialog } from "@/features/appointments/booking-dialog";
import { cn } from "@/lib/cn";
import { useDemoStore } from "@/store/demo-store";
import { usePrefsStore } from "@/store/prefs-store";
import { useUiStore } from "@/store/ui-store";
import { GuideBar } from "./guide-bar";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";
import { WelcomeDialog } from "./welcome-dialog";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hydrated = useDemoStore((s) => s.hydrated);
  const reset = useDemoStore((s) => s.reset);
  const collapsed = usePrefsStore((s) => s.sidebarCollapsed);
  const guided = usePrefsStore((s) => s.guided);
  const setPrefs = usePrefsStore((s) => s.set);
  const [navOpen, setNavOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    void Promise.all([usePrefsStore.persist.rehydrate(), useDemoStore.persist.rehydrate()]).then(
      () => useDemoStore.setState({ hydrated: true }),
    );
  }, []);

  const performReset = () => {
    reset();
    useUiStore.getState().closeBooking();
    setPrefs({ seenAt: null });
    setConfirmReset(false);
    router.push("/");
    toast.success("Demo reset", { description: "Sample data is back to its starting point." });
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div
        style={{ "--sidebar": collapsed ? "4rem" : "15rem" } as CSSProperties}
        className="min-h-dvh transition-[padding] duration-200 lg:pl-(--sidebar)"
      >
        <a
          href="#content"
          className="rounded-control bg-surface sr-only z-60 px-3 py-2 font-bold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Skip to content
        </a>
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-(--sidebar) transition-[width] duration-200 lg:block">
          <Sidebar
            collapsed={collapsed}
            onToggle={() => setPrefs({ sidebarCollapsed: !collapsed })}
          />
        </aside>
        <Dialog
          open={navOpen}
          onOpenChange={setNavOpen}
          title="Navigation"
          placement="left"
          hideHeader
        >
          <Sidebar onNavigate={() => setNavOpen(false)} />
        </Dialog>

        <TopBar onOpenNav={() => setNavOpen(true)} onReset={() => setConfirmReset(true)} />
        <main
          id="content"
          className={cn(
            "mx-auto max-w-[1440px] px-3 py-4 sm:px-6",
            hydrated && guided && "pb-32 sm:pb-28",
          )}
        >
          {hydrated ? children : <LoadingWorkspace />}
        </main>

        {hydrated && (
          <>
            {guided && <GuideBar onReset={() => setConfirmReset(true)} />}
            <BookingDialog />
            <WelcomeDialog />
          </>
        )}
        <Dialog
          open={confirmReset}
          onOpenChange={setConfirmReset}
          title="Reset the demo?"
          footer={
            <>
              <Button onClick={() => setConfirmReset(false)}>Keep my changes</Button>
              <Button variant="danger" onClick={performReset}>
                Reset demo
              </Button>
            </>
          }
        >
          <p>
            Every change made in this browser, including booked viewings, notes and settings, is
            replaced with fresh sample data.
          </p>
        </Dialog>
        <Toaster
          position="bottom-right"
          offset={{ bottom: guided ? 96 : 16, right: 16 }}
          mobileOffset={{ bottom: guided ? 128 : 16 }}
          closeButton
          toastOptions={{ style: { fontFamily: "inherit" } }}
        />
      </div>
    </TooltipProvider>
  );
}

function LoadingWorkspace() {
  return (
    <div role="status" aria-label="Loading workspace" className="animate-pulse space-y-4">
      <div className="bg-line h-7 w-48 rounded" />
      <div className="rounded-panel bg-line/70 h-32" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-panel bg-line/70 h-72" />
        <div className="rounded-panel bg-line/70 h-72 lg:col-span-2" />
      </div>
    </div>
  );
}
