import type { AppState, Habit } from "@/types";
import { isHabitDone, todayKey } from "@/lib/store";

const subDays = (date: Date, n: number): Date => {
  const d = new Date(date);
  d.setDate(d.getDate() - n);
  return d;
};

export interface StreakResult {
  current: number;
  best: number;
}

export function calculateStreak(
  habit: Habit,
  logs: AppState["logs"],
): StreakResult {
  // current: walk backwards from yesterday (today might not be done yet)
  let current = 0;
  let cursor = subDays(new Date(), 1);
  // also count today if already done
  const todayVal = logs[todayKey()]?.[habit.id];
  const todayDone = isHabitDone(habit, todayVal);

  while (true) {
    const k = todayKey(cursor);
    const v = logs[k]?.[habit.id];
    if (isHabitDone(habit, v)) {
      current += 1;
      cursor = subDays(cursor, 1);
    } else {
      break;
    }
  }
  if (todayDone) current += 1;

  // best: scan all log dates ascending
  const dates = Object.keys(logs).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of dates) {
    const v = logs[d]?.[habit.id];
    if (!isHabitDone(habit, v)) {
      run = 0;
      prev = d;
      continue;
    }
    if (prev) {
      const a = new Date(prev);
      const b = new Date(d);
      const diff = Math.round((b.getTime() - a.getTime()) / 86400000);
      if (diff === 1) run += 1;
      else run = 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prev = d;
  }
  if (current > best) best = current;

  return { current, best };
}