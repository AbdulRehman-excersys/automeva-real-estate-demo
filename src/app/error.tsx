"use client";

import { Button } from "@/components/ui/button";
import { EmptyState, Panel } from "@/components/ui/panel";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Panel>
      <EmptyState
        title="This screen could not load"
        action={<Button onClick={reset}>Try again</Button>}
      >
        If it keeps happening, use Reset demo in the top bar to restore the sample data.
      </EmptyState>
    </Panel>
  );
}
