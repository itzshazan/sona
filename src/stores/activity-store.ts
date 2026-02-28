import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ActivityEvent {
  id: string;
  type: "upload" | "validation" | "chat" | "gap" | "retraction" | "workflow" | "comparison";
  title: string;
  description: string;
  timestamp: string;
}

interface ActivityState {
  events: ActivityEvent[];
  addEvent: (event: Omit<ActivityEvent, "id" | "timestamp">) => void;
  clearEvents: () => void;
}

export const useActivityStore = create<ActivityState>()(
  persist(
    (set) => ({
      events: [],
      addEvent: (event) =>
        set((state) => ({
          events: [
            {
              ...event,
              id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              timestamp: new Date().toISOString(),
            },
            ...state.events,
          ].slice(0, 50), // Keep last 50 events
        })),
      clearEvents: () => set({ events: [] }),
    }),
    { name: "synora-activity" }
  )
);
