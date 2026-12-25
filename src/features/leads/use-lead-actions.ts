import { toast } from "sonner";
import { STATUS_LABEL } from "@/domain/labels";
import type { LeadStatus } from "@/domain/types";
import { addNote, assignOwner, changeStatus, sendFollowUp } from "@/services/leads";
import { useDemoStore } from "@/store/demo-store";

/** Lead commands paired with their feedback, shared by the table and the detail page. */
export function useLeadActions(leadId: string) {
  const apply = useDemoStore((s) => s.apply);
  return {
    setStatus(status: LeadStatus) {
      apply((db, ctx) => changeStatus(db, leadId, status, ctx));
      toast.success(`Status set to ${STATUS_LABEL[status]}`);
    },
    setOwner(ownerId: string | null) {
      const db = apply((current, ctx) => assignOwner(current, leadId, ownerId, ctx));
      const agent = db.agents.find((a) => a.id === ownerId);
      toast.success(agent ? `Assigned to ${agent.name}` : "Owner removed");
    },
    followUp() {
      apply((db, ctx) => sendFollowUp(db, leadId, ctx));
      toast.success("Follow-up sent", { description: "Simulated. No real message left this app." });
    },
    note(body: string) {
      apply((db, ctx) => addNote(db, leadId, body, ctx));
      toast.success("Note added");
    },
  };
}
