import type { Appointment } from "./types";

export const SLOT_HOURS = [9, 10, 11, 13, 14, 15, 16, 17] as const;

export interface Slot {
  startsAt: string;
  available: boolean;
}

/** `date` is a local calendar day in `yyyy-mm-dd` form. */
export function slotsFor(
  date: string,
  agentId: string,
  appointments: Appointment[],
  now: Date,
): Slot[] {
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return [];
  const taken = new Set(
    appointments
      .filter((a) => a.agentId === agentId && a.status !== "cancelled")
      .map((a) => new Date(a.startsAt).getTime()),
  );
  return SLOT_HOURS.map((hour) => {
    const start = new Date(y, m - 1, d, hour);
    return {
      startsAt: start.toISOString(),
      available: start > now && !taken.has(start.getTime()),
    };
  });
}
