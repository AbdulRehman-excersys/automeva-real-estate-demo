import type { Property, Qualification } from "./types";

export const MIN_BUDGET_RATIO = 0.9;
export const MAX_TIMELINE_MONTHS = 6;

export interface Criterion {
  key: Exclude<keyof Qualification, "financing">;
  label: string;
  state: "met" | "not-met" | "unknown";
  explanation: string;
}

export interface Assessment {
  criteria: Criterion[];
  complete: boolean;
  qualified: boolean;
}

export function assessQualification(q: Qualification, property: Property): Assessment {
  const budgetOk = q.budget !== undefined && q.budget >= property.price * MIN_BUDGET_RATIO;
  const timelineOk = q.timelineMonths !== undefined && q.timelineMonths <= MAX_TIMELINE_MONTHS;
  const state = (value: unknown, ok: boolean): Criterion["state"] =>
    value === undefined ? "unknown" : ok ? "met" : "not-met";

  const criteria: Criterion[] = [
    {
      key: "intent",
      label: "Buying or renting",
      state: state(q.intent, true),
      explanation: "The assistant needs to know which listings are relevant.",
    },
    {
      key: "budget",
      label: "Budget fit",
      state: state(q.budget, budgetOk),
      explanation: `Budget must reach ${MIN_BUDGET_RATIO * 100}% of the asking price.`,
    },
    {
      key: "location",
      label: "Preferred area",
      state: state(q.location, true),
      explanation: "A stated area lets the agent suggest alternatives.",
    },
    {
      key: "timelineMonths",
      label: "Timeline",
      state: state(q.timelineMonths, timelineOk),
      explanation: `Plans to move within ${MAX_TIMELINE_MONTHS} months.`,
    },
  ];

  return {
    criteria,
    complete: criteria.every((c) => c.state !== "unknown"),
    qualified: criteria.every((c) => c.state === "met"),
  };
}
