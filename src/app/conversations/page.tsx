import type { Metadata } from "next";
import { Suspense } from "react";
import { ConversationView } from "@/features/conversation/conversation-view";

export const metadata: Metadata = { title: "Conversations" };

export default function Page() {
  return (
    <Suspense>
      <ConversationView />
    </Suspense>
  );
}
