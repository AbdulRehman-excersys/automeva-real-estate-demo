"use client";

import { MoreHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Menu, MenuChoices, MenuItem } from "@/components/ui/menu";
import { STATUS_LABEL } from "@/domain/labels";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/domain/types";
import { useDemoStore } from "@/store/demo-store";
import { useUiStore } from "@/store/ui-store";
import { useLeadActions } from "./use-lead-actions";

export function LeadRowMenu({ lead, onFollowUp }: { lead: Lead; onFollowUp: () => void }) {
  const router = useRouter();
  const agents = useDemoStore((s) => s.db.agents);
  const openBooking = useUiStore((s) => s.openBooking);
  const actions = useLeadActions(lead.id);
  const closed = lead.status === "won" || lead.status === "lost";

  return (
    <Menu
      trigger={
        <Button variant="ghost" size="icon" aria-label={`Actions for ${lead.name}`}>
          <MoreHorizontal />
        </Button>
      }
    >
      <MenuItem onSelect={() => router.push(`/leads/${lead.id}`)}>Open lead</MenuItem>
      <MenuChoices
        label="Change status"
        value={lead.status}
        options={LEAD_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))}
        onChange={(value) => actions.setStatus(value as LeadStatus)}
      />
      <MenuChoices
        label="Assign owner"
        value={lead.ownerId ?? "none"}
        options={[
          { value: "none", label: "Unassigned" },
          ...agents.filter((a) => a.active).map((a) => ({ value: a.id, label: a.name })),
        ]}
        onChange={(value) => actions.setOwner(value === "none" ? null : value)}
      />
      {!closed && <MenuItem onSelect={onFollowUp}>Send follow-up</MenuItem>}
      {!closed && (
        <MenuItem onSelect={() => openBooking({ leadId: lead.id })}>Schedule viewing</MenuItem>
      )}
    </Menu>
  );
}
