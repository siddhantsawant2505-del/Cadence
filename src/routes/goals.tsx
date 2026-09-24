import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { addDays, startOfWeek } from "date-fns";
import { PageShell } from "@/components/layout/PageShell";
import { HabitIcon } from "@/components/HabitIcon";
import { useStore, todayKey, isHabitDone } from "@/lib/store";
import type { Habit } from "@/types";

export const Route = createFileRoute("/goals")({
  head: () => ({
    meta: [
      { title: "Goals — Cadence" },
      { name: "description", content: "Weekly targets and momentum." },
    ],
  }),
  component: GoalsPage,
});

function GoalsPage() {
  const rawHabits = useStore((s) => s.habits);
  const habits = useMemo(() =>
    [...rawHabits].filter((h) => !h.archived).sort((a, b) => a.order - b.order),
    [rawHabits]
  );
  const withGoals = habits.filter((h) => h.weeklyGoal);
  const without = habits.filter((h) => !h.weeklyGoal);

  return (
    <PageShell title="Goals" eyebrow="This week">
      <div className="flex flex-col gap-6">
        <div className="grid gap-3 md:grid-cols-2">
          {withGoals.map((h) => (
            <GoalCard key={h.id} habit={h} />
          ))}
        </div>
        {without.length > 0 && (
          <section>
            <h2 className="text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-3">
              No weekly goal yet
            </h2>
            <div className="flex flex-wrap gap-2">
              {without.map((h) => (
                <Link
                  key={h.id}
                  to="/settings"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-surface text-sm text-foreground/70 hover:text-cream hover:border-foreground/30"
                >
                  <HabitIcon name={h.icon} size={14} />
                  {h.name}
                  <span className="text-foreground/40">→ set goal</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </PageShell>
  );
}

function GoalCard({ habit }: { habit: Habit }) {
  const logs = useStore((s) => s.logs);

  const { thisWeek, weeklyMet } = useMemo(() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDays(weekStart, i);
      if (d > new Date()) break;
      const v = logs[todayKey(d)]?.[habit.id];
      if (isHabitDone(habit, v)) count++;
    }
    const sparkline: boolean[] = [];
    for (let w = 3; w >= 0; w--) {
      const wStart = startOfWeek(addDays(new Date(), -w * 7), { weekStartsOn: 1 });
      let n = 0;
      for (let i = 0; i < 7; i++) {
        const v = logs[todayKey(addDays(wStart, i))]?.[habit.id];
        if (isHabitDone(habit, v)) n++;
      }
      sparkline.push(n >= (habit.weeklyGoal ?? 7));
    }
    return { thisWeek: count, weeklyMet: sparkline };
  }, [logs, habit]);

  const goal = habit.weeklyGoal ?? 7;
  const pct = Math.min(100, (thisWeek / goal) * 100);

  // status
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const daysElapsed = Math.min(
    7,
    Math.floor((today.getTime() - weekStart.getTime()) / 86400000) + 1,
  );
  const paceTarget = (goal / 7) * daysElapsed;

  let badge: { label: string; cls: string };
  if (thisWeek >= goal) badge = { label: "Crushed", cls: "bg-[var(--color-done)]/15 text-[var(--color-done)]" };
  else if (thisWeek >= paceTarget) badge = { label: "On track", cls: "bg-[var(--color-accent)]/15 text-[var(--color-accent)]" };
  else badge = { label: "Behind", cls: "bg-[var(--color-missed)]/15 text-[var(--color-missed)]" };

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-10 rounded-lg grid place-items-center"
            style={{ backgroundColor: `${habit.color}1f`, color: habit.color }}
          >
            <HabitIcon name={habit.icon} size={18} />
          </div>
          <div>
            <h3 className="text-cream">{habit.name}</h3>
            <div className="text-xs text-foreground/50">
              Goal: <span className="num">{goal}</span> days/week
            </div>
          </div>
        </div>
        <span className={`text-[11px] uppercase tracking-[0.15em] px-2 py-1 rounded-md ${badge.cls}`}>
          {badge.label}
        </span>
      </div>

      <div className="mt-5">
        <div className="flex items-baseline justify-between mb-2">
          <div className="font-serif text-3xl text-cream">
            <span className="num">{thisWeek}</span>
            <span className="text-foreground/30 text-xl"> / {goal}</span>
          </div>
          <div className="num text-xs text-foreground/40">{Math.round(pct)}%</div>
        </div>
        <div className="h-2 rounded-full bg-surface-2 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: habit.color }}
          />
        </div>
      </div>

      <div className="mt-5">
        <div className="text-[10px] uppercase tracking-[0.18em] text-foreground/40 mb-2">
          Last 4 weeks
        </div>
        <div className="flex items-center gap-2">
          {weeklyMet.map((met, i) => (
            <div
              key={i}
              className={`h-2 w-2 rounded-full ${met ? "" : "border border-foreground/20"}`}
              style={met ? { backgroundColor: habit.color } : undefined}
            />
          ))}
          <div className="ml-2 text-xs text-foreground/40">
            <span className="num">{weeklyMet.filter(Boolean).length}</span> / 4 met
          </div>
        </div>
      </div>
    </div>
  );
}