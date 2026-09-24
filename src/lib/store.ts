import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppState, Habit, LogValue, AppTheme } from "@/types";
import { DEFAULT_HABITS } from "@/constants/defaultHabits";

interface StoreActions {
  logHabit: (date: string, habitId: string, value: LogValue) => void;
  saveNote: (date: string, note: string) => void;
  addHabit: (habit: Omit<Habit, "id" | "createdAt" | "order" | "archived">) => void;
  updateHabit: (id: string, patch: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  archiveHabit: (id: string, archived: boolean) => void;
  reorderHabits: (orderedIds: string[]) => void;
  resetAll: () => void;
  importState: (state: AppState) => void;
  setTheme: (theme: AppTheme) => void;
  addWorkoutActivity: (date: string, habitId: string, activity: { name: string; duration?: number; unit?: string }) => void;
  removeWorkoutActivity: (date: string, habitId: string, activityId: string) => void;
}

export type Store = AppState & StoreActions;

const initialState: AppState = {
  habits: DEFAULT_HABITS,
  logs: {},
  notes: {},
  workoutActivities: {},
  theme: "obsidian",
};

export const useStore = create<Store>()(
  persist(
    (set) => ({
      ...initialState,

      logHabit: (date, habitId, value) =>
        set((s) => {
          const day = { ...(s.logs[date] ?? {}) };
          // toggle off for boolean false / numeric 0 → remove key
          if (value === false || value === 0) {
            delete day[habitId];
          } else {
            day[habitId] = value;
          }
          return { logs: { ...s.logs, [date]: day } };
        }),

      saveNote: (date, note) =>
        set((s) => {
          const notes = { ...s.notes };
          if (note.trim() === "") delete notes[date];
          else notes[date] = note;
          return { notes };
        }),

      addHabit: (habit) =>
        set((s) => ({
          habits: [
            ...s.habits,
            {
              ...habit,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
              order: s.habits.length,
              archived: false,
            },
          ],
        })),

      updateHabit: (id, patch) =>
        set((s) => ({
          habits: s.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)),
        })),

      deleteHabit: (id) =>
        set((s) => {
          const logs: AppState["logs"] = {};
          for (const [d, day] of Object.entries(s.logs)) {
            const copy = { ...day };
            delete copy[id];
            logs[d] = copy;
          }
          return {
            habits: s.habits.filter((h) => h.id !== id),
            logs,
          };
        }),

      archiveHabit: (id, archived) =>
        set((s) => ({
          habits: s.habits.map((h) => (h.id === id ? { ...h, archived } : h)),
        })),

      reorderHabits: (orderedIds) =>
        set((s) => {
          const map = new Map(s.habits.map((h) => [h.id, h]));
          const reordered = orderedIds
            .map((id, i) => {
              const h = map.get(id);
              return h ? { ...h, order: i } : null;
            })
            .filter((h): h is Habit => h !== null);
          // include any habits not in orderedIds at the end
          const missing = s.habits.filter((h) => !orderedIds.includes(h.id));
          return { habits: [...reordered, ...missing] };
        }),

      resetAll: () => set(() => ({ ...initialState, habits: DEFAULT_HABITS })),

      importState: (state) => set(() => ({ ...state, theme: state.theme ?? "obsidian" })),

      setTheme: (theme) => set(() => ({ theme })),

      addWorkoutActivity: (date, habitId, activity) =>
        set((s) => {
          const dayActivities = [...(s.workoutActivities[date] ?? [])];
          const newActivity = { ...activity, id: crypto.randomUUID() };
          dayActivities.push(newActivity);
          // auto-log the habit as done
          const day = { ...(s.logs[date] ?? {}), [habitId]: true };
          return {
            workoutActivities: { ...s.workoutActivities, [date]: dayActivities },
            logs: { ...s.logs, [date]: day },
          };
        }),

      removeWorkoutActivity: (date, habitId, activityId) =>
        set((s) => {
          const dayActivities = (s.workoutActivities[date] ?? []).filter((a) => a.id !== activityId);
          const logs = { ...s.logs };
          if (dayActivities.length === 0) {
            // no activities left — clear the habit log
            const day = { ...(s.logs[date] ?? {}) };
            delete day[habitId];
            logs[date] = day;
          }
          return {
            workoutActivities: { ...s.workoutActivities, [date]: dayActivities },
            logs,
          };
        }),
    }),
    {
      name: "Cadence-storage",
      version: 1,
    },
  ),
);

// helpers
export const todayKey = (d: Date = new Date()): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const isHabitDone = (
  habit: Habit,
  value: LogValue | undefined,
): boolean => {
  if (value === undefined) return false;
  if (habit.checkStyle === "boolean") return value === true;
  const target = habit.numericTarget ?? 1;
  return typeof value === "number" && value >= target;
};