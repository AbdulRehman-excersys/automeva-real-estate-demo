"use client";

import { Bath, BedDouble, CalendarPlus, Ruler } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ListingBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState, PageHeader, Panel } from "@/components/ui/panel";
import { PropertyImage } from "@/components/ui/property-image";
import { Segmented } from "@/components/ui/segmented";
import type { Property } from "@/domain/types";
import { formatPrice } from "@/lib/format";
import { useDemoStore } from "@/store/demo-store";
import { useUiStore } from "@/store/ui-store";

const isViewable = (p: Property) => p.status === "available" || p.status === "under-offer";
const availability = (p: Property) =>
  p.status === "available"
    ? "Open for viewings"
    : p.status === "under-offer"
      ? "Backup viewings only"
      : "Closed to viewings";

export function PropertiesView() {
  const db = useDemoStore((s) => s.db);
  const openBooking = useUiStore((s) => s.openBooking);
  const router = useRouter();
  const openId = useSearchParams().get("open");
  const [listing, setListing] = useState<"all" | "sale" | "rent">("all");

  const inquiries = (id: string) => db.leads.filter((l) => l.propertyId === id);
  const rows = db.properties.filter((p) => listing === "all" || p.listing === listing);
  const selected = db.properties.find((p) => p.id === openId);
  const open = (id?: string) =>
    router.replace(id ? `/properties?open=${id}` : "/properties", { scroll: false });

  const specs = (p: Property) => (
    <p className="text-ink-soft flex flex-wrap gap-3 text-[13px] [&_svg]:mr-1 [&_svg]:inline [&_svg]:size-3.5">
      <span>
        <BedDouble aria-hidden />
        {p.bedrooms} bed
      </span>
      <span>
        <Bath aria-hidden />
        {p.bathrooms} bath
      </span>
      <span>
        <Ruler aria-hidden />
        {p.areaSqft.toLocaleString("en-US")} sq ft
      </span>
    </p>
  );

  return (
    <>
      <PageHeader
        title="Properties"
        description="Sample listings with stock photography."
        actions={
          <Segmented
            label="Listing type"
            value={listing}
            onChange={setListing}
            options={[
              { value: "all", label: "All" },
              { value: "sale", label: "For sale" },
              { value: "rent", label: "For rent" },
            ]}
          />
        }
      />
      {rows.length === 0 ? (
        <Panel>
          <EmptyState title="No listings of this type" />
        </Panel>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {rows.map((p) => (
            <li key={p.id}>
              <Panel className="hover:border-brand h-full overflow-hidden transition-colors">
                <button
                  type="button"
                  onClick={() => open(p.id)}
                  className="flex h-full w-full flex-col text-left"
                >
                  <PropertyImage
                    src={p.image}
                    alt={`Photo of ${p.title}`}
                    className="aspect-[3/2] w-full"
                  />
                  <span className="flex flex-1 flex-col gap-1.5 p-3.5">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-lg font-extrabold tabular-nums">
                        {formatPrice(p.price, p.listing)}
                      </span>
                      <ListingBadge status={p.status} />
                    </span>
                    <span className="font-bold">{p.title}</span>
                    <span className="text-muted text-[13px]">
                      {p.neighborhood}, {p.city}. {p.type}
                    </span>
                    <span className="border-line mt-auto flex justify-between gap-2 border-t pt-2 text-[13px]">
                      <span>
                        <b className="tabular-nums">{inquiries(p.id).length}</b> inquiries
                      </span>
                      <span className="text-muted">{availability(p)}</span>
                    </span>
                  </span>
                </button>
              </Panel>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(value) => !value && open()}
        placement="right"
        title={selected?.title ?? "Property"}
        description={selected && `${selected.address}, ${selected.city}`}
        footer={
          selected && isViewable(selected) ? (
            <Button variant="primary" onClick={() => openBooking({ propertyId: selected.id })}>
              <CalendarPlus /> Schedule viewing
            </Button>
          ) : undefined
        }
      >
        {selected && (
          <div className="space-y-4">
            <PropertyImage
              src={selected.image}
              alt={`Photo of ${selected.title}`}
              className="rounded-panel aspect-[3/2]"
            />
            <div className="flex items-center justify-between">
              <p className="text-xl font-extrabold tabular-nums">
                {formatPrice(selected.price, selected.listing)}
              </p>
              <ListingBadge status={selected.status} />
            </div>
            {specs(selected)}
            <p className="text-muted">{availability(selected)}</p>
            <div>
              <h3 className="mb-1 font-bold">Inquiries ({inquiries(selected.id).length})</h3>
              <ul className="divide-line divide-y">
                {inquiries(selected.id).map((l) => (
                  <li key={l.id}>
                    <Link
                      href={`/leads/${l.id}`}
                      className="hover:text-brand flex justify-between gap-2 py-2"
                    >
                      <span className="font-semibold">{l.name}</span>
                      <StatusBadge status={l.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
