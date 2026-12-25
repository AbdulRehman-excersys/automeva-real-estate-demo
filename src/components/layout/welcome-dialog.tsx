"use client";

import { CalendarCheck, Inbox, MessagesSquare, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { usePrefsStore } from "@/store/prefs-store";

const STAGES = [
  { icon: Inbox, title: "Capture", text: "An inquiry becomes a lead" },
  { icon: MessagesSquare, title: "Answer", text: "The assistant replies and asks" },
  { icon: UserCheck, title: "Qualify", text: "Clear rules, visible reasons" },
  { icon: CalendarCheck, title: "Book", text: "A viewing lands in the diary" },
];

export function WelcomeDialog() {
  const router = useRouter();
  const seen = usePrefsStore((s) => s.welcomeSeen);
  const set = usePrefsStore((s) => s.set);
  const dismiss = (guided: boolean) => {
    set({ welcomeSeen: true, guided });
    if (guided) router.push("/");
  };

  return (
    <Dialog
      open={!seen}
      onOpenChange={(open) => !open && dismiss(false)}
      title="Welcome to AI LeadFlow"
      description="From first property inquiry to a booked viewing, in one workspace."
      footer={
        <>
          <Button onClick={() => dismiss(false)}>Explore on my own</Button>
          <Button variant="primary" onClick={() => dismiss(true)}>
            Start guided demo
          </Button>
        </>
      }
    >
      <ol className="grid grid-cols-2 gap-3">
        {STAGES.map(({ icon: Icon, title, text }, i) => (
          <li
            key={title}
            style={{ animationDelay: `${120 + i * 90}ms` }}
            className="animate-rise rounded-panel border-line border p-3"
          >
            <Icon aria-hidden className="text-brand mb-2 size-5" />
            <p className="font-bold">{title}</p>
            <p className="text-muted text-[13px]">{text}</p>
          </li>
        ))}
      </ol>
      <p className="text-muted mt-4 text-[13px]">
        This is a demonstration with a fictional agency and sample data. The assistant follows a
        script, and no messages are sent.
      </p>
    </Dialog>
  );
}
