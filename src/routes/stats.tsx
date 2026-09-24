import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { addDays, format, startOfWeek } from "date-fns";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { PageShell } from "@/components/layout/PageShell";
import { useStore, todayKey, isHabitDone } from "@/lib/store";
import { calculateStreak } from "@/lib/streaks";
import { generateInsights } from "@/lib/insights";
import type { Habit } from "@/types";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: [
      { title: "Stats — Cadence" },
      { name: "description", content: "Heatmaps, streaks, and weekly trends." },
    ],
  }),
  component: StatsPage,
});

function StatsPage() {
  const rawHabits = useStore((s) => s.habits);
  const habits = useMemo(() => rawHabits.filter((h) => !h.archived), [rawHabits]);
  const logs = useStore((s) => s.logs);
  const [selectedId, setSelectedId] = useState<string>(habits[0]?.id ?? "all");

  const selected = habits.find((h) => h.id === selectedId);

  return (
    <PageShell
      title="Stats"
      eyebrow="Patterns"
      action={
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="bg-surface border border-border rounded-md px-3 h-9 text-sm text-cream outline-none hover:border-foreground/30"
        >
          <option value="all">All habits</option>
          {habits.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name}
            </option>
          ))}
        </select>
      }
    >
      <div className="flex flex-col gap-8">
        {selected ? (
          <SingleHabitView habit={selected} />
        ) : (
          <AllHabitsView />
        )}
      </div>
    </PageShell>
  );
}

function SingleHabitView({ habit }: { habit: Habit }) {
  const logs = useStore((s) => s.logs);
  const { current, best } = calculateStreak(habit, logs);

  // last 365 days
  const days = useMemo(() => {
    const arr: { date: Date; key: string; value: number | boolean | undefined }[] = [];
    const today = new Date();
    for (let i = 364; i >= 0; i--) {
      const d = addDays(today, -i);
      const k = todayKey(d);
      arr.push({ date: d, key: k, value: logs[k]?.[habit.id] });
    }
    return arr;
  }, [logs, habit.id]);

  const maxNumeric = useMemo(() => {
    if (habit.checkStyle !== "numeric") return 1;
    let m = habit.numericTarget ?? 1;
    for (const d of days) {
      if (typeof d.value === "number" && d.value > m) m = d.value;
    }
    return m;
  }, [days, habit]);

  const monthCount = useMemo(() => {
    let n = 0;
    for (let i = 0; i < 30; i++) {
      const v = logs[todayKey(addDays(new Date(), -i))]?.[habit.id];
      if (isHabitDone(habit, v)) n++;
    }
    return n;
  }, [logs, habit]);

  const weekly = useMemo(() => {
    const out: { label: string; count: number }[] = [];
    for (let w = 7; w >= 0; w--) {
      const weekStart = startOfWeek(addDays(new Date(), -w * 7), { weekStartsOn: 1 });
      let count = 0;
      for (let i = 0; i < 7; i++) {
        const v = logs[todayKey(addDays(weekStart, i))]?.[habit.id];
        if (isHabitDone(habit, v)) count++;
      }
      out.push({ label: format(weekStart, "MMM d"), count });
    }
    return out;
  }, [logs, habit]);

  const heatColor = (v: number | boolean | undefined): string => {
    if (v === undefined || v === false || v === 0) return "var(--color-heatmap-0)";
    if (habit.checkStyle === "boolean") return "var(--color-heatmap-4)";
    const ratio = typeof v === "number" ? v / maxNumeric : 0;
    if (ratio >= 1) return "var(--color-heatmap-4)";
    if (ratio >= 0.66) return "var(--color-heatmap-3)";
    if (ratio >= 0.33) return "var(--color-heatmap-2)";
    return "var(--color-heatmap-1)";
  };

  // build 53x7 grid (columns = weeks, rows = days)
  const grid = useMemo(() => {
    const firstDay = days[0].date.getDay(); // 0=Sun
    const leading = (firstDay + 6) % 7; // shift so Monday=0
    const padded = [
      ...Array.from({ length: leading }, () => null),
      ...days,
    ];
    const cols: Array<Array<typeof days[0] | null>> = [];
    for (let c = 0; c < Math.ceil(padded.length / 7); c++) {
      cols.push(padded.slice(c * 7, c * 7 + 7));
    }
    return cols;
  }, [days]);

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <StatCard label="Current streak" value={current} suffix="days" accent />
        <StatCard label="Best streak" value={best} suffix="days" />
        <StatCard label="Last 30 days" value={monthCount} suffix="logged" />
      </div>

      <section className="rounded-2xl border border-border bg-surface p-5 md:p-6">
        <div className="flex items-end justify-between mb-4">
          <h2 className="font-serif text-2xl text-cream">Year at a glance</h2>
          <div className="text-xs text-foreground/40">365 days · {habit.name}</div>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <div className="flex gap-[3px] min-w-max">
            {grid.map((col, ci) => (
              <div key={ci} className="flex flex-col gap-[3px]">
                {col.map((cell, ri) => {
                  if (!cell) return <div key={ri} className="h-[11px] w-[11px]" />;
                  const v = cell.value;
                  const label =
                    habit.checkStyle === "boolean"
                      ? v
                        ? "Done"
                        : "—"
                      : typeof v === "number"
                        ? `${v} ${habit.numericUnit ?? ""}`
                        : "—";
                  return (
                    <div
                      key={ri}
                      title={`${format(cell.date, "EEE MMM d")} · ${label}`}
                      className="h-[11px] w-[11px] rounded-[2px]"
                      style={{ backgroundColor: heatColor(v) }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-foreground/40">
          Less
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="h-[11px] w-[11px] rounded-[2px]"
              style={{ backgroundColor: `var(--color-heatmap-${i})` }}
            />
          ))}
          More
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 md:p-6">
        <h2 className="font-serif text-2xl text-cream mb-4">Last 8 weeks</h2>
        <div className="h-56">
          <ResponsiveContainer>
            <BarChart data={weekly} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="rgba(245,243,238,0.4)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="rgba(245,243,238,0.4)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                contentStyle={{
                  backgroundColor: "var(--color-surface-2)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelStyle={{ color: "var(--color-cream)" }}
              />
              <Bar dataKey="count" fill={habit.color} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <InsightStrip />
    </>
  );
}

function AllHabitsView() {
  const habits = useStore((s) => s.habits.filter((h) => !h.archived));
  const logs = useStore((s) => s.logs);

  return (
    <div className="grid md:grid-cols-2 gap-3">
      {habits.map((h) => {
        const { current, best } = calculateStreak(h, logs);
        return (
          <div key={h.id} className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center gap-3">
              <div
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: h.color }}
              />
              <h3 className="text-cream">{h.name}</h3>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-foreground/40">
                  Current
                </div>
                <div className="num text-2xl text-cream mt-1">{current}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-foreground/40">
                  Best
                </div>
                <div className="num text-2xl text-cream mt-1">{best}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StatCard({
  label,
  value,
  suffix,
  accent,
}: {
  label: string;
  value: number;
  suffix: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="text-[10px] uppercase tracking-[0.18em] text-foreground/40">
        {label}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span
          className={`num font-serif text-4xl ${accent ? "text-[var(--color-done)]" : "text-cream"}`}
        >
          {value}
        </span>
        <span className="text-xs text-foreground/40">{suffix}</span>
      </div>
    </div>
  );
}

function InsightStrip() {
  const habits = useStore((s) => s.habits);
  const logs = useStore((s) => s.logs);
  const items = generateInsights(habits, logs).slice(0, 3);
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="font-serif text-2xl text-cream mb-4">Insights</h2>
      <div className="grid md:grid-cols-3 gap-3">
        {items.map((i, ix) => (
          <div
            key={ix}
            className="rounded-xl border border-border bg-surface p-5"
            style={{ borderTop: `2px solid ${i.color}` }}
          >
            <div className="text-sm text-cream">{i.title}</div>
            <div className="text-xs text-foreground/50 mt-2 leading-relaxed">{i.body}</div>
          </div>
        ))}
      </div>
    </section>
  );
}