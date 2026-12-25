import { create } from "zustand";

export interface BookingPrefill {
  leadId?: string;
  propertyId?: string;
}

interface UiState {
  /** Non-null while the booking dialog is open. */
  booking: BookingPrefill | null;
  openBooking: (prefill?: BookingPrefill) => void;
  closeBooking: () => void;
  /** Record to draw attention to after it was just created. */
  highlightId: string | null;
  highlight: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  booking: null,
  openBooking: (prefill = {}) => set({ booking: prefill }),
  closeBooking: () => set({ booking: null }),
  highlightId: null,
  highlight: (id) => {
    set({ highlightId: id });
    window.setTimeout(() => set({ highlightId: null }), 6000);
  },
}));
