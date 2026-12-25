import { createSeed } from "@/data/seed";
import type { Context } from "@/services/context";

/** A Wednesday morning, so date arithmetic in tests is stable. */
export const NOW = new Date(2026, 2, 11, 10, 30);

export function context(now = NOW): Context {
  let n = 0;
  return { now, id: (prefix) => `${prefix}-test-${n++}`, user: "Olivia Hart" };
}

export const seed = () => createSeed(NOW);
