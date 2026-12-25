"use client";

import { CalendarPlus, Pause, Play, Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { EmptyState, Panel } from "@/components/ui/panel";
import { replyOptions } from "@/data/script";
import { assessQualification } from "@/domain/qualification";
import type { Database } from "@/domain/types";
import { cn } from "@/lib/cn";
import { formatRelative } from "@/lib/format";
import { greet, reply, startInquiry } from "@/services/conversation";
import { FollowUpDialog } from "@/features/leads/follow-up-dialog";
import { useDemoStore } from "@/store/demo-store";
import { usePrefsStore } from "@/store/prefs-store";
import { useUiStore } from "@/store/ui-store";
import { MessageList } from "./message-list";
import { StageTracker } from "./stage-tracker";
import { QualificationSheet } from "./qualification-sheet";
import { useReveal } from "./use-reveal";

/** Threads ordered by most recent message. */
function threads(db: Database) {
  const latest = new Map(db.messages.map((m) => [m.leadId, m]));
  return db.leads
    .flatMap((lead) => {
      const last = latest.get(lead.id);
      return last ? [{ lead, last }] : [];
    })
    .sort((a, b) => b.last.at.localeCompare(a.last.at));
}

export function ConversationView() {
  const requested = useSearchParams().get("lead");
  const db = useDemoStore((s) => s.db);
  const apply = useDemoStore((s) => s.apply);
  const openBooking = useUiStore((s) => s.openBooking);
  const guided = usePrefsStore((s) => s.guided);
  const [picked, setPicked] = useState<string | null>(requested);
  const [autoPlay, setAutoPlay] = useState(false);
  const [following, setFollowing] = useState(false);

  const list = threads(db);
  const selectedId = picked ?? db.simulation?.leadId ?? list[0]?.lead.id ?? "";
  const lead = db.leads.find((l) => l.id === selectedId) ?? list[0]?.lead;
  const property = db.properties.find((p) => p.id === lead?.propertyId);
  const messages = db.messages.filter((m) => m.leadId === lead?.id);
  // Read on each render; only the first render of a thread uses it.
  // eslint-disable-next-line react-hooks/purity
  const fresh = Boolean(lead && Date.now() - Date.parse(lead.createdAt) < 5000);
  const { visible, typing, busy } = useReveal(lead?.id ?? "", messages, fresh);

  const sim = db.simulation && db.simulation.leadId === lead?.id ? db.simulation : null;
  const started = Boolean(lead?.firstResponseAt);
  const options = sim && started ? replyOptions(sim.step) : [];
  const booked = db.appointments.some((a) => a.leadId === lead?.id && a.status !== "cancelled");
  const assessment = lead && property ? assessQualification(lead.qualification, property) : null;
  const stages = [
    { label: "Inquiry", done: Boolean(lead) },
    { label: "Details", done: Boolean(assessment?.complete) },
    { label: "Qualified", done: Boolean(assessment?.complete && assessment.qualified) },
    { label: "Invited", done: sim?.step === "done" && Boolean(assessment?.qualified) },
    { label: "Booked", done: booked },
  ];

  const answer = (index: number) => {
    const next = apply((current, ctx) => reply(current, index, ctx));
    const after = next.leads.find((l) => l.id === sim?.leadId);
    if (sim?.step === "timeline" && after && property && next.settings.notifyQualified) {
      if (assessQualification(after.qualification, property).qualified) {
        toast.success("Lead qualified", { description: `${after.name} meets all four criteria.` });
      }
    }
  };

  const canAutoPlay = options.length > 0 && !busy;
  useEffect(() => {
    if (!autoPlay || !canAutoPlay) return;
    const timer = window.setTimeout(() => answer(0), 1400);
    return () => window.clearTimeout(timer);
    // `answer` is recreated each render; the step is what should retrigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, canAutoPlay, sim?.step]);

  const newInquiry = () => {
    const next = apply(startInquiry);
    setPicked(next.simulation?.leadId ?? null);
  };

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="text-xl font-bold tracking-tight">Conversations</h1>
        <p className="text-muted mr-auto text-[13px] max-sm:hidden">
          Simulated: a fixed script stands in for the AI model, and nothing is sent.
        </p>
        <span className="sm:hidden">
          <Badge tone="warning">Simulated</Badge>
        </span>
        {!db.simulation && (
          <Button variant="primary" onClick={newInquiry}>
            <Plus /> Simulate new inquiry
          </Button>
        )}
      </div>
      <Select
        aria-label="Choose conversation"
        className="mb-3 w-full lg:hidden"
        value={lead?.id ?? ""}
        onChange={(e) => {
          setPicked(e.target.value);
          setAutoPlay(false);
        }}
      >
        {list.map(({ lead: l }) => (
          <option key={l.id} value={l.id}>
            {l.name}
          </option>
        ))}
      </Select>

      <div
        style={{ "--chat-offset": guided ? "13rem" : "7.5rem" } as React.CSSProperties}
        className="grid items-start gap-4 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_320px]"
      >
        <Panel
          aria-label="Conversation list"
          className="hidden max-h-[calc(100dvh-var(--chat-offset))] overflow-y-auto lg:row-span-2 lg:block xl:row-span-1"
        >
          <ul>
            {list.map(({ lead: l, last }) => (
              <li key={l.id} className="border-line border-b last:border-0">
                <button
                  type="button"
                  aria-current={l.id === lead?.id}
                  onClick={() => {
                    setPicked(l.id);
                    setAutoPlay(false);
                  }}
                  className={cn(
                    "hover:bg-canvas w-full px-3 py-2.5 text-left",
                    l.id === lead?.id && "bg-brand-soft hover:bg-brand-soft",
                  )}
                >
                  <span className="flex justify-between gap-2">
                    <span className="truncate font-bold">{l.name}</span>
                    <span className="text-muted shrink-0 text-xs">{formatRelative(last.at)}</span>
                  </span>
                  <span className="text-muted block truncate text-[13px]">{last.body}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        {lead && property ? (
          <>
            <Panel className="flex flex-col lg:h-[calc(100dvh-var(--chat-offset))] lg:min-h-[480px]">
              <header className="border-line flex flex-wrap items-center gap-2.5 border-b px-4 py-2.5">
                <Avatar name={lead.name} />
                <div className="mr-auto min-w-0">
                  <Link href={`/leads/${lead.id}`} className="hover:text-brand font-bold">
                    {lead.name}
                  </Link>
                  <p className="text-muted truncate text-xs">
                    {property.title}, via {lead.source}
                  </p>
                </div>
                {sim && <Badge tone="brand">Demo scenario</Badge>}
                <StatusBadge status={lead.status} />
              </header>

              {sim && <StageTracker stages={stages} />}

              <MessageList
                messages={visible}
                leadName={lead.name}
                assistantName={db.settings.assistantName}
                typing={typing}
                className="max-lg:max-h-[38dvh] max-lg:min-h-40 lg:min-h-0 lg:flex-1"
              />

              <footer className="border-line border-t p-3">
                {sim && !started ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-muted">
                      Automatic replies are off, so this inquiry is waiting.
                    </p>
                    <Button variant="primary" onClick={() => apply(greet)}>
                      Send assistant reply
                    </Button>
                  </div>
                ) : options.length > 0 ? (
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="text-muted text-[13px] font-semibold">
                        Choose how the buyer replies
                      </p>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-pressed={autoPlay}
                        onClick={() => setAutoPlay(!autoPlay)}
                      >
                        {autoPlay ? <Pause /> : <Play />}
                        {autoPlay ? "Pause" : "Auto-play"}
                      </Button>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {options.map((o, i) => (
                        <button
                          key={o.text}
                          type="button"
                          disabled={busy}
                          onClick={() => answer(i)}
                          className="rounded-control border-line-strong hover:border-brand hover:bg-brand-soft border px-3 py-2 text-left disabled:opacity-50"
                        >
                          {o.text}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-muted">
                      {sim
                        ? booked
                          ? "Viewing booked. The record and timeline are updated."
                          : "The scripted conversation is complete."
                        : "Past conversation."}
                    </p>
                    <div className="flex gap-2">
                      <ButtonLink href={`/leads/${lead.id}`}>View lead record</ButtonLink>
                      {!booked &&
                        lead.status !== "won" &&
                        lead.status !== "lost" &&
                        (sim ? (
                          <Button
                            variant="primary"
                            disabled={busy}
                            onClick={() => openBooking({ leadId: lead.id })}
                          >
                            <CalendarPlus /> Schedule viewing
                          </Button>
                        ) : (
                          <Button variant="primary" onClick={() => setFollowing(true)}>
                            Send follow-up
                          </Button>
                        ))}
                    </div>
                  </div>
                )}
              </footer>
            </Panel>
            <div className="lg:col-start-2 xl:col-start-3">
              <QualificationSheet lead={lead} property={property} messages={visible} />
            </div>
          </>
        ) : (
          <Panel className="xl:col-span-2">
            <EmptyState
              title="No conversations yet"
              action={
                <Button variant="primary" onClick={newInquiry}>
                  Simulate new inquiry
                </Button>
              }
            >
              New inquiries appear here.
            </EmptyState>
          </Panel>
        )}
      </div>
      {following && lead && <FollowUpDialog leadId={lead.id} onClose={() => setFollowing(false)} />}
    </>
  );
}
