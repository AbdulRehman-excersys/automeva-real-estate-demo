import type { PersistStorage, StorageValue } from "zustand/middleware";

/**
 * localStorage can be missing, full or blocked, and can hold an old shape.
 * The demo then simply starts from fresh data.
 */
export function safeStorage<T>(isValid: (state: unknown) => state is T): PersistStorage<T> {
  return {
    getItem: (name) => {
      try {
        const raw = window.localStorage.getItem(name);
        if (!raw) return null;
        const value = JSON.parse(raw) as StorageValue<unknown>;
        return isValid(value.state) ? { state: value.state, version: value.version } : null;
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      try {
        window.localStorage.setItem(name, JSON.stringify(value));
      } catch {
        // Persistence is a convenience; the session keeps working in memory.
      }
    },
    removeItem: (name) => {
      try {
        window.localStorage.removeItem(name);
      } catch {
        // See setItem.
      }
    },
  };
}
