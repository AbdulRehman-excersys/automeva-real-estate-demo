import type { Metadata } from "next";
import { LeadDetail } from "@/features/leads/lead-detail";

export const metadata: Metadata = { title: "Lead" };

export default async function Page({ params }: { params: Promise<{ leadId: string }> }) {
  const { leadId } = await params;
  return <LeadDetail leadId={leadId} />;
}
