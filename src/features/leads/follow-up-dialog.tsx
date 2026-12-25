"use client";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { followUpMessage } from "@/services/leads";
import { useDemoStore } from "@/store/demo-store";
import { useLeadActions } from "./use-lead-actions";

export function FollowUpDialog({ leadId, onClose }: { leadId: string; onClose: () => void }) {
  const db = useDemoStore((s) => s.db);
  const actions = useLeadActions(leadId);
  const lead = db.leads.find((l) => l.id === leadId);
  if (!lead) return null;
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={`Follow up with ${lead.name}`}
      description="Simulated: nothing is sent outside this demo."
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            onClick={() => {
              actions.followUp();
              onClose();
            }}
          >
            Send follow-up
          </Button>
        </>
      }
    >
      {!lead.smsConsentAt && (
        <p role="note" className="rounded-panel border-warning mb-3 border p-3 font-semibold">
          No text consent recorded. Use email or a phone call, not an automated text.
        </p>
      )}
      <p className="rounded-panel bg-sunken p-3">{followUpMessage(db, leadId)}</p>
      <p className="text-muted mt-3 text-[13px]">
        The next follow-up is scheduled {db.settings.followUpDays} days from now.
      </p>
    </Dialog>
  );
}
