"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SIGNED_IN_USER } from "@/data/catalog";
import { createSeed } from "@/data/seed";
import type { AutomationId, Database, Settings } from "@/domain/types";
import type { Context } from "@/services/context";
import { safeStorage } from "./storage";

export const STORAGE_KEY = "automeva-leadflow-demo";

let counter = 0;
const context = (): Context => ({
  now: new Date(),
  id: (prefix) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`,
  user: SIGNED_IN_USER.name,
});

interface DemoState {
  db: Database;
  hydrated: boolean;
  /** Runs a service command against the current data. */
  apply: (command: (db: Database, ctx: Context) => Database) => Database;
  updateSettings: (patch: Partial<Settings>) => void;
  setAgentActive: (agentId: string, active: boolean) => void;
  toggle: (id: AutomationId, enabled: boolean) => void;
  reset: () => void;
}

type Persisted = Pick<DemoState, "db">;

const isPersisted = (state: unknown): state is Persisted => {
  const db = (state as Persisted | undefined)?.db;
  return Boolean(db && Array.isArray(db.leads) && Array.isArray(db.automations) && db.settings);
};

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      db: createSeed(new Date()),
      hydrated: false,
      apply: (command) => {
        const db = command(get().db, context());
        set({ db });
        return db;
      },
      updateSettings: (patch) =>
        set(({ db }) => ({ db: { ...db, settings: { ...db.settings, ...patch } } })),
      setAgentActive: (agentId, active) =>
        set(({ db }) => ({
          db: { ...db, agents: db.agents.map((a) => (a.id === agentId ? { ...a, active } : a)) },
        })),
      toggle: (id, enabled) =>
        set(({ db }) => ({
          db: {
            ...db,
            automations: db.automations.map((a) => (a.id === id ? { ...a, enabled } : a)),
          },
        })),
      reset: () => set({ db: createSeed(new Date()) }),
    }),
    {
      name: STORAGE_KEY,
      version: 2,
      // Saved data from the illustration version is replaced with fresh sample data.
      migrate: () => ({ db: createSeed(new Date()) }),
      storage: safeStorage<Persisted>(isPersisted),
      partialize: ({ db }) => ({ db }),
      // Rehydrated after mount so server and first client render match.
      skipHydration: true,
    },
  ),
);
