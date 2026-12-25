import { create } from "zustand";
import { persist } from "zustand/middleware";
import { safeStorage } from "./storage";

interface Prefs {
  sidebarCollapsed: boolean;
  /** Whether the guide bar is showing. */
  guided: boolean;
  welcomeSeen: boolean;
  /** When notifications were last opened. */
  seenAt: string | null;
}

interface PrefsState extends Prefs {
  set: (patch: Partial<Prefs>) => void;
}

const isPrefs = (state: unknown): state is Prefs =>
  typeof (state as Prefs | undefined)?.welcomeSeen === "boolean";

export const usePrefsStore = create<PrefsState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      guided: false,
      welcomeSeen: false,
      seenAt: null,
      set: (patch) => set(patch),
    }),
    {
      name: "automeva-leadflow-prefs",
      version: 1,
      storage: safeStorage<Prefs>(isPrefs),
      partialize: ({ sidebarCollapsed, guided, welcomeSeen, seenAt }) => ({
        sidebarCollapsed,
        guided,
        welcomeSeen,
        seenAt,
      }),
      skipHydration: true,
    },
  ),
);
