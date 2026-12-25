import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Panel } from "@/components/ui/panel";

export default function NotFound() {
  return (
    <Panel>
      <EmptyState title="Page not found" action={<ButtonLink href="/">Go to overview</ButtonLink>}>
        The address may be wrong, or the record was removed by a demo reset.
      </EmptyState>
    </Panel>
  );
}
