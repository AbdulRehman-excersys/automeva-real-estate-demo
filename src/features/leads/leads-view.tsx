"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { EmptyState, PageHeader, Panel } from "@/components/ui/panel";
import { STATUS_LABEL } from "@/domain/labels";
import { DEFAULT_QUERY, queryLeads, type LeadQuery, type SortKey } from "@/domain/lead-query";
import { isFollowUpDue } from "@/domain/metrics";
import { LEAD_SOURCES, LEAD_STATUSES, type Lead } from "@/domain/types";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/cn";
import { formatDue, formatRelative, formatShortDate } from "@/lib/format";
import { startInquiry } from "@/services/conversation";
import { useDemoStore } from "@/store/demo-store";
import { FollowUpDialog } from "./follow-up-dialog";
import { LeadRowMenu } from "./lead-row-menu";

const PAGE_SIZE = 10;

export function LeadsView() {
  const params = useSearchParams();
  const router = useRouter();
  const db = useDemoStore((s) => s.db);
  const apply = useDemoStore((s) => s.apply);
  const now = useNow();
  const [query, setQuery] = useState<LeadQuery>(() => ({
    ...DEFAULT_QUERY,
    status: LEAD_STATUSES.find((s) => s === params.get("status")) ?? "all",
    dueOnly: params.get("due") === "1",
  }));
  const [page, setPage] = useState(0);
  const [followUpId, setFollowUpId] = useState<string | null>(null);

  const update = (patch: Partial<LeadQuery>) => {
    setQuery((q) => ({ ...q, ...patch }));
    setPage(0);
  };
  const rows = queryLeads(db, query, now);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const filtered =
    JSON.stringify({ ...query, sort: 0, direction: 0 }) !==
    JSON.stringify({ ...DEFAULT_QUERY, sort: 0, direction: 0 });

  const property = (lead: Lead) => db.properties.find((p) => p.id === lead.propertyId);
  const owner = (lead: Lead) => db.agents.find((a) => a.id === lead.ownerId)?.name;
  const followUp = (lead: Lead) =>
    lead.nextFollowUpAt ? (
      <span className={cn(isFollowUpDue(lead, now) && "text-warning font-bold")}>
        {formatDue(lead.nextFollowUpAt, now)}
      </span>
    ) : (
      <span className="text-muted">None</span>
    );

  const header = (label: string, key?: SortKey, className?: string) => (
    <th
      scope="col"
      aria-sort={
        key && query.sort === key
          ? query.direction === "asc"
            ? "ascending"
            : "descending"
          : undefined
      }
      className={cn(
        "text-muted px-3 py-2.5 text-left text-[13px] font-semibold whitespace-nowrap",
        className,
      )}
    >
      {key ? (
        <button
          type="button"
          className="hover:text-ink inline-flex items-center gap-1"
          onClick={() =>
            update({
              sort: key,
              direction: query.sort === key && query.direction === "asc" ? "desc" : "asc",
            })
          }
        >
          {label}
          {query.sort !== key ? (
            <ChevronsUpDown className="size-3.5 opacity-60" />
          ) : query.direction === "asc" ? (
            <ArrowUp className="text-ink size-3.5" />
          ) : (
            <ArrowDown className="text-ink size-3.5" />
          )}
        </button>
      ) : (
        label
      )}
    </th>
  );

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every inquiry, who owns it and what happens next."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              if (!db.simulation) apply(startInquiry);
              router.push("/conversations");
            }}
          >
            <Plus />
            {db.simulation ? "Open demo inquiry" : "Simulate new inquiry"}
          </Button>
        }
      />
      <Panel>
        <div className="border-line flex flex-wrap items-center gap-2 border-b p-3">
          <div className="relative w-full sm:w-64">
            <Search aria-hidden className="text-muted absolute top-2.5 left-3 size-4" />
            <Input
              type="search"
              aria-label="Search leads"
              placeholder="Name, email, phone or property"
              className="pl-9"
              value={query.search}
              onChange={(e) => update({ search: e.target.value })}
            />
          </div>
          <Select
            aria-label="Filter by status"
            value={query.status}
            onChange={(e) => update({ status: e.target.value as LeadQuery["status"] })}
          >
            <option value="all">All statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filter by source"
            value={query.source}
            onChange={(e) => update({ source: e.target.value as LeadQuery["source"] })}
          >
            <option value="all">All sources</option>
            {LEAD_SOURCES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
          <Select
            aria-label="Filter by owner"
            value={query.ownerId}
            onChange={(e) => update({ ownerId: e.target.value })}
          >
            <option value="all">All owners</option>
            <option value="unassigned">Unassigned</option>
            {db.agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
          <Button
            aria-pressed={query.dueOnly}
            className={cn(query.dueOnly && "border-brand bg-brand-soft text-brand-deep")}
            onClick={() => update({ dueOnly: !query.dueOnly })}
          >
            Follow-up due
          </Button>
          {filtered && (
            <Button variant="ghost" onClick={() => update(DEFAULT_QUERY)}>
              Clear filters
            </Button>
          )}
          <Select
            aria-label="Sort leads"
            className="lg:hidden"
            value={query.sort}
            onChange={(e) => update({ sort: e.target.value as SortKey })}
          >
            <option value="lastActivityAt">Sort: last activity</option>
            <option value="createdAt">Sort: created</option>
            <option value="nextFollowUpAt">Sort: follow-up</option>
            <option value="name">Sort: name</option>
            <option value="status">Sort: status</option>
          </Select>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title="No leads match these filters"
            action={<Button onClick={() => update(DEFAULT_QUERY)}>Clear filters</Button>}
          >
            Try a different name, or remove a filter.
          </EmptyState>
        ) : (
          <>
            <div className="relative hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[860px] border-collapse">
                <thead className="border-line bg-canvas border-b">
                  <tr>
                    {header("Lead", "name", "pl-4")}
                    {header("Status", "status")}
                    {header("Property interest")}
                    {header("Source")}
                    {header("Owner")}
                    {header("Last activity", "lastActivityAt")}
                    {header("Next follow-up", "nextFollowUpAt")}
                    {header("Created", "createdAt", "max-2xl:hidden")}
                    <th scope="col" className="w-12">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((lead) => (
                    <tr
                      key={lead.id}
                      onClick={() => router.push(`/leads/${lead.id}`)}
                      className={cn(
                        "border-line hover:bg-canvas cursor-pointer border-b transition-colors last:border-0",
                        now.getTime() - Date.parse(lead.lastActivityAt) < 8000 && "animate-flash",
                      )}
                    >
                      <td className="px-3 py-2.5 pl-4">
                        <Link
                          href={`/leads/${lead.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="hover:text-brand font-bold"
                        >
                          {lead.name}
                        </Link>
                        <span className="text-muted block text-xs">{lead.email}</span>
                      </td>
                      <td className="px-3">
                        <StatusBadge status={lead.status} />
                      </td>
                      <td className="px-3">
                        <span className="block max-w-44 truncate">{property(lead)?.title}</span>
                        <span className="text-muted block text-xs">
                          {property(lead)?.neighborhood}
                        </span>
                      </td>
                      <td className="px-3 whitespace-nowrap">{lead.source}</td>
                      <td className="px-3">
                        {owner(lead) ?? <span className="text-muted">Unassigned</span>}
                      </td>
                      <td className="px-3 whitespace-nowrap">
                        {formatRelative(lead.lastActivityAt, now)}
                      </td>
                      <td className="px-3 whitespace-nowrap">{followUp(lead)}</td>
                      <td className="px-3 whitespace-nowrap max-2xl:hidden">
                        {formatShortDate(lead.createdAt)}
                      </td>
                      {/* Menu events bubble through the portal; keep them off the row. */}
                      <td className="pr-2" onClick={(e) => e.stopPropagation()}>
                        <LeadRowMenu lead={lead} onFollowUp={() => setFollowUpId(lead.id)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-line divide-y lg:hidden">
              {visible.map((lead) => (
                <li key={lead.id} className="flex gap-3 p-3">
                  <Avatar name={lead.name} />
                  <Link href={`/leads/${lead.id}`} className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{lead.name}</span>
                      <StatusBadge status={lead.status} />
                    </span>
                    <span className="text-ink-soft block truncate text-[13px]">
                      {property(lead)?.title}, {lead.source}
                    </span>
                    <span className="text-muted block text-xs">
                      {owner(lead) ?? "Unassigned"}. Follow-up: {followUp(lead)}
                    </span>
                    <span className="text-muted block text-xs">
                      Active {formatRelative(lead.lastActivityAt, now)}, created{" "}
                      {formatShortDate(lead.createdAt)}
                    </span>
                  </Link>
                  <LeadRowMenu lead={lead} onFollowUp={() => setFollowUpId(lead.id)} />
                </li>
              ))}
            </ul>

            <nav
              aria-label="Pagination"
              className="border-line flex items-center justify-between gap-2 border-t px-4 py-2.5"
            >
              <p className="text-muted text-[13px] tabular-nums">
                {current * PAGE_SIZE + 1} to {current * PAGE_SIZE + visible.length} of {rows.length}{" "}
                leads
              </p>
              <div className="flex gap-2">
                <Button size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
                  Previous
                </Button>
                <Button
                  size="sm"
                  disabled={current >= pages - 1}
                  onClick={() => setPage(current + 1)}
                >
                  Next
                </Button>
              </div>
            </nav>
          </>
        )}
      </Panel>
      {followUpId && <FollowUpDialog leadId={followUpId} onClose={() => setFollowUpId(null)} />}
    </>
  );
}
