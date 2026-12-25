"use client";

import Link from "next/link";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { PropertyImage } from "@/components/ui/property-image";
import { matchingHomes } from "@/domain/matching";
import type { Lead } from "@/domain/types";
import { formatPrice } from "@/lib/format";
import { useDemoStore } from "@/store/demo-store";

export function MatchingHomes({ lead }: { lead: Lead }) {
  const properties = useDemoStore((s) => s.db.properties);
  const matches = matchingHomes(lead, properties);
  if (matches.length === 0 || lead.status === "won" || lead.status === "lost") return null;
  return (
    <Panel className="animate-rise">
      <PanelHeader title="Other homes within budget" />
      <ul className="space-y-1 p-2">
        {matches.map((p) => (
          <li key={p.id}>
            <Link
              href={`/properties?open=${p.id}`}
              className="hover:bg-canvas rounded-control flex items-center gap-3 p-2"
            >
              <PropertyImage src={p.image} alt="" className="rounded-control h-12 w-16 shrink-0" />
              <span className="min-w-0">
                <span className="block truncate font-bold">{p.title}</span>
                <span className="text-muted block truncate text-[13px]">
                  {p.neighborhood}, {formatPrice(p.price, p.listing)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
