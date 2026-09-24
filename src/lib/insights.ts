import type { AppState, Habit } from "@/types";
import { isHabitDone, todayKey } from "@/lib/store";
import { calculateStreak } from "@/lib/streaks";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export type InsightKind = "streak" | "pattern" | "comparison" | "encourage";

export interface Insight {
  kind: InsightKind;
  title: string;
  body: string;
  color: string;
}

const subDays = (date: Date, n: number): Date => {
  const d = new Date(date);
  d.setDate(d.getDate() - n);
  return d;
};

export function generateInsights(
  habits: Habit[],
  logs: AppState["logs"],
): Insight[] {
  const out: Insight[] = [];
  const active = habits.filter((h) => !h.archived);

  for (const habit of active) {
    const { current, best } = calculateStreak(habit, logs);

    // streak milestones
    if (current >= 7) {
      out.push({
        kind: "streak",
        title: `${current} day ${habit.name} streak`,
        color: habit.color,
        body:
          best > current
            ? `${best - current} day${best - current === 1 ? "" : "s"} from your best of ${best}.`
            : `You just set a new personal best.`,
      });
    } else if (current > 0 && best > 0 && best - current <= 3 && best >= 5) {
      out.push({
        kind: "encourage",
        title: `${best - current} day${best - current === 1 ? "" : "s"} from your best ${habit.name} streak`,
        color: habit.color,
        body: `Keep going. You hit ${best} days before.`,
      });
    }

    // day-of-week pattern (last 60 days)
    const counts = new Array(7).fill(0) as number[];
    const totals = new Array(7).fill(0) as number[];
    for (let i = 0; i < 60; i++) {
      const date = subDays(new Date(), i);
      const key = todayKey(date);
      const dow = date.getDay();
      totals[dow] += 1;
      const v = logs[key]?.[habit.id];
      if (isHabitDone(habit, v)) counts[dow] += 1;
    }
    let bestDow = -1;
    let bestRate = 0;
    for (let i = 0; i < 7; i++) {
      if (totals[i] === 0) continue;
      const r = counts[i] / totals[i];
      if (r > bestRate && counts[i] >= 3) {
        bestRate = r;
        bestDow = i;
      }
    }
    if (bestDow >= 0 && bestRate >= 0.6) {
      out.push({
        kind: "pattern",
        title: `You ${habit.name.toLowerCase()} most on ${DAYS[bestDow]}s`,
        color: habit.color,
        body: `${Math.round(bestRate * 100)}% of recent ${DAYS[bestDow]}s logged.`,
      });
    }

    // month-over-month
    let thisMonth = 0;
    let lastMonth = 0;
    for (let i = 0; i < 30; i++) {
      const v = logs[todayKey(subDays(new Date(), i))]?.[habit.id];
      if (isHabitDone(habit, v)) thisMonth += 1;
    }
    for (let i = 30; i < 60; i++) {
      const v = logs[todayKey(subDays(new Date(), i))]?.[habit.id];
      if (isHabitDone(habit, v)) lastMonth += 1;
    }
    if (lastMonth >= 3 && Math.abs(thisMonth - lastMonth) >= 3) {
      const diff = thisMonth - lastMonth;
      out.push({
        kind: "comparison",
        title:
          diff > 0
            ? `${habit.name} up ${diff} days vs last month`
            : `${habit.name} down ${Math.abs(diff)} days vs last month`,
        color: habit.color,
        body: `Last 30: ${thisMonth}. Prior 30: ${lastMonth}.`,
      });
    }
  }

  // Pairwise correlation scanning
  if (active.length > 1) {
    const historyDays = 60;
    const completedOnDay = new Map<string, boolean[]>();
    
    // 1. Gather 60-day completion arrays for all active habits
    for (const h of active) {
      const doneArr: boolean[] = [];
      for (let i = 0; i < historyDays; i++) {
        const date = subDays(new Date(), i);
        const key = todayKey(date);
        const v = logs[key]?.[h.id];
        doneArr.push(isHabitDone(h, v));
      }
      completedOnDay.set(h.id, doneArr);
    }

    const seenPairs = new Set<string>();

    for (let i = 0; i < active.length; i++) {
      for (let j = 0; j < active.length; j++) {
        if (i === j) continue;
        const habitA = active[i];
        const habitB = active[j];
        
        const pairKey = [habitA.id, habitB.id].sort().join("-");
        if (seenPairs.has(pairKey)) continue;

        const doneA = completedOnDay.get(habitA.id)!;
        const doneB = completedOnDay.get(habitB.id)!;

        let daysACompleted = 0;
        let daysBCompleted = 0;
        let daysBothCompleted = 0;

        for (let d = 0; d < historyDays; d++) {
          if (doneA[d]) daysACompleted++;
          if (doneB[d]) daysBCompleted++;
          if (doneA[d] && doneB[d]) daysBothCompleted++;
        }

        // We need sufficient data points to draw a correlation
        if (daysACompleted >= 4 && daysBCompleted >= 4 && daysACompleted < historyDays && daysBCompleted < historyDays) {
          const pB = daysBCompleted / historyDays;
          const pB_given_A = daysBothCompleted / daysACompleted;
          const diff = pB_given_A - pB;

          if (diff >= 0.25) {
            out.push({
              kind: "pattern",
              title: `Synergy: ${habitA.name} & ${habitB.name}`,
              color: habitA.color,
              body: `You are ${Math.round(diff * 100)}% more likely to log ${habitB.name} on days you complete ${habitA.name}.`,
            });
            seenPairs.add(pairKey);
          } else if (diff <= -0.25) {
            out.push({
              kind: "comparison",
              title: `Trade-off: ${habitA.name} vs ${habitB.name}`,
              color: habitA.color,
              body: `You are ${Math.round(Math.abs(diff) * 100)}% less likely to log ${habitB.name} on days you complete ${habitA.name}.`,
            });
            seenPairs.add(pairKey);
          }
        }
      }
    }
  }


  if (out.length === 0) {
    out.push({
      kind: "encourage",
      title: "Your story is just starting",
      color: "#6366F1",
      body: "Log a few days and patterns will surface here.",
    });
  }

  return out;
}