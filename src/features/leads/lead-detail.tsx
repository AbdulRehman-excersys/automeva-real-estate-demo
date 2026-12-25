"use client";

import { ArrowLeft, CalendarPlus, Mail, MessagesSquare, Phone, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { AppointmentBadge, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { EmptyState, Panel, PanelHeader } from "@/components/ui/panel";
import { PropertyImage } from "@/components/ui/property-image";
import { TabList, TabPanel, Tabs } from "@/components/ui/tabs";
import { ViewingFeedback } from "@/features/appointments/viewing-feedback";
import { MessageList } from "@/features/conversation/message-list";
import { QualificationSheet } from "@/features/conversation/qualification-sheet";
import { STATUS_LABEL } from "@/domain/labels";
import { LEAD_STATUSES, type LeadStatus } from "@/domain/types";
import { formatDate, formatDateTime, formatDue, formatMoney, formatPrice } from "@/lib/format";
import { useDemoStore } from "@/store/demo-store";
import { useUiStore } from "@/store/ui-store";
import { ActivityTimeline, byNewest } from "./activity-timeline";
import { MatchingHomes } from "./matching-homes";
import { DealPanel } from "./deal-panel";
import { FollowUpDialog } from "./follow-up-dialog";
import { NoteForm } from "./note-form";
import { StageRail } from "./stage-rail";
import { useLeadActions } from "./use-lead-actions";

export function LeadDetail({ leadId }: { leadId: string }) {
  const db = useDemoStore((s) => s.db);
  const openBooking = useUiStore((s) => s.openBooking);
  const actions = useLeadActions(leadId);
  const [following, setFollowing] = useState(false);

  const lead = db.leads.find((l) => l.id === leadId);
  const property = db.properties.find((p) => p.id === lead?.propertyId);
  if (!lead || !property) {
    return (
      <Panel>
        <EmptyState
          title="Lead not found"
          action={<ButtonLink href="/leads">Back to leads</ButtonLink>}
        >
          It may have been removed by a demo reset.
        </EmptyState>
      </Panel>
    );
  }

  const messages = db.messages.filter((m) => m.leadId === leadId);
  const notes = byNewest(db.notes.filter((n) => n.leadId === leadId));
  const appointments = db.appointments
    .filter((a) => a.leadId === leadId)
    .sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  const closed = lead.status === "won" || lead.status === "lost";
  const q = lead.qualification;

  const facts: [string, React.ReactNode][] = [
    [
      "Email",
      <a
        key="e"
        href={`mailto:${lead.email}`}
        className="text-brand block truncate hover:underline"
      >
        <Mail className="mr-1 inline size-3.5" />
        {lead.email}
      </a>,
    ],
    [
      "Phone",
      <a
        key="p"
        href={`tel:${lead.phone.replace(/\D/g, "")}`}
        className="text-brand hover:underline"
      >
        <Phone className="mr-1 inline size-3.5" />
        {lead.phone}
      </a>,
    ],
    ["Source", lead.source],
    ["Preference", q.intent ? (q.intent === "buy" ? "Buying" : "Renting") : "Not known yet"],
    [
      "Budget",
      q.budget
        ? `Up to ${formatMoney(q.budget)}${q.intent === "rent" ? " a month" : ""}`
        : "Not known yet",
    ],
    ["Financing", q.financing ? "Pre-approved (buyer said)" : "Not known yet"],
    ["Texting", lead.smsConsentAt ? `Agreed, ${formatDate(lead.smsConsentAt)}` : "No consent"],
    ...(property.listing === "sale" && db.settings.requireAgreement
      ? ([
          [
            "Agreement",
            lead.agreementSignedAt ? `Signed, ${formatDate(lead.agreementSignedAt)}` : "Not signed",
          ],
        ] as [string, React.ReactNode][])
      : []),
    ["Created", formatDate(lead.createdAt)],
  ];

  return (
    <>
      <Link
        href="/leads"
        className="text-muted hover:text-ink mb-3 inline-flex items-center gap-1 text-[13px] font-semibold"
      >
        <ArrowLeft className="size-3.5" /> All leads
      </Link>

      <Panel className="mb-4 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Avatar name={lead.name} className="size-11 text-sm" />
          <div className="mr-auto">
            <h1 className="text-[22px] font-bold tracking-tight">{lead.name}</h1>
            <div className="text-muted flex flex-wrap items-center gap-2">
              <StatusBadge status={lead.status} />
              <span>Interested in {property.title}</span>
            </div>
          </div>
          <ButtonLink href={`/conversations?lead=${lead.id}`}>
            <MessagesSquare /> Open conversation
          </ButtonLink>
          {!closed && (
            <>
              <Button onClick={() => setFollowing(true)}>
                <Send /> Send follow-up
              </Button>
              <Button variant="primary" onClick={() => openBooking({ leadId })}>
                <CalendarPlus /> Schedule viewing
              </Button>
            </>
          )}
        </div>
        <div className="border-line mt-4 flex flex-wrap items-end gap-x-6 gap-y-3 border-t pt-4">
          <div className="min-w-full flex-1 lg:min-w-[30rem]">
            <StageRail status={lead.status} />
          </div>
          <label className="flex items-center gap-2 text-[13px] font-semibold">
            Status
            <Select
              value={lead.status}
              onChange={(e) => actions.setStatus(e.target.value as LeadStatus)}
            >
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex items-center gap-2 text-[13px] font-semibold">
            Owner
            <Select
              value={lead.ownerId ?? ""}
              onChange={(e) => actions.setOwner(e.target.value || null)}
            >
              <option value="">Unassigned</option>
              {db.agents
                .filter((a) => a.active || a.id === lead.ownerId)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </Select>
          </label>
        </div>
      </Panel>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[320px_minmax(0,1fr)_340px]">
        <div className="space-y-4 lg:col-start-2 2xl:col-start-1 2xl:row-start-1">
          <Panel>
            <PanelHeader title="Profile" />
            <dl className="space-y-2.5 p-4">
              {facts.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[84px_1fr] gap-2">
                  <dt className="text-muted">{label}</dt>
                  <dd className="min-w-0 font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          <Panel className="overflow-hidden">
            <PropertyImage
              src={property.image}
              alt={`Photo of ${property.title}`}
              className="h-36"
            />
            <div className="p-4">
              <Link href={`/properties?open=${property.id}`} className="hover:text-brand font-bold">
                {property.title}
              </Link>
              <p className="text-muted">
                {property.address}, {property.neighborhood}
              </p>
              <p className="mt-1 font-bold tabular-nums">
                {formatPrice(property.price, property.listing)}
              </p>
            </div>
          </Panel>
        </div>

        <Panel className="lg:col-start-1 lg:row-span-2 lg:row-start-1 2xl:col-start-2 2xl:row-span-1">
          <Tabs defaultValue="activity">
            <TabList
              label="Lead history"
              tabs={[
                { value: "activity", label: "Activity" },
                { value: "conversation", label: "Conversation" },
                { value: "notes", label: `Notes (${notes.length})` },
              ]}
            />
            <TabPanel value="activity" className="p-4">
              <ActivityTimeline items={db.activities.filter((a) => a.leadId === leadId)} />
            </TabPanel>
            <TabPanel value="conversation">
              {messages.length ? (
                <MessageList
                  messages={messages}
                  leadName={lead.name}
                  assistantName={db.settings.assistantName}
                  className="max-h-[520px]"
                />
              ) : (
                <EmptyState title="No messages yet">
                  Send a follow-up to start the conversation.
                </EmptyState>
              )}
            </TabPanel>
            <TabPanel value="notes" className="space-y-4 p-4">
              <NoteForm onSave={actions.note} />
              {notes.length === 0 && (
                <p className="text-muted">
                  No notes yet. Record anything the next agent should know.
                </p>
              )}
              <ul className="space-y-3">
                {notes.map((n) => (
                  <li key={n.id} className="border-line border-t pt-3">
                    <p className="whitespace-pre-wrap">{n.body}</p>
                    <p className="text-muted text-xs">
                      {n.author}, {formatDateTime(n.at)}
                    </p>
                  </li>
                ))}
              </ul>
            </TabPanel>
          </Tabs>
        </Panel>

        <div className="space-y-4 lg:col-start-2 2xl:col-start-3 2xl:row-start-1">
          <DealPanel key={lead.id} lead={lead} property={property} />
          <QualificationSheet lead={lead} property={property} messages={messages} />
          <MatchingHomes lead={lead} />
          <Panel>
            <PanelHeader title="Follow-up and viewings" />
            <div className="space-y-3 p-4">
              <p>
                <span className="text-muted block text-xs">Next follow-up</span>
                <span className="font-bold">
                  {lead.nextFollowUpAt
                    ? `${formatDue(lead.nextFollowUpAt)}, ${formatDateTime(lead.nextFollowUpAt)}`
                    : "None scheduled"}
                </span>
              </p>
              {appointments.length === 0 && <p className="text-muted">No viewings booked.</p>}
              {appointments.map((a) => (
                <div key={a.id} className="border-line border-t pt-3">
                  <p className="font-bold">{formatDateTime(a.startsAt)}</p>
                  <p className="text-muted">
                    {db.properties.find((p) => p.id === a.propertyId)?.title} with{" "}
                    {db.agents.find((x) => x.id === a.agentId)?.name}
                  </p>
                  {a.notes && <p className="text-[13px]">{a.notes}</p>}
                  <div className="mt-1">
                    <AppointmentBadge status={a.status} />
                  </div>
                  <div className="mt-2">
                    <ViewingFeedback appointment={a} />
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
      {following && <FollowUpDialog leadId={leadId} onClose={() => setFollowing(false)} />}
    </>
  );
}
