import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import { addDays, startOfWeek, format } from "date-fns";
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar } from "recharts";
import { P as PageShell } from "./PageShell-B53o5okO.js";
import { b as useStore, t as todayKey, i as isHabitDone } from "./router-DWxXUZaw.js";
import { c as calculateStreak } from "./streaks-Bsl0fTiF.js";
import { g as generateInsights } from "./insights-ClBaz-Rh.js";
import "@tanstack/react-query";
import "@tanstack/react-router";
import "@tabler/icons-react";
import "zustand";
import "zustand/middleware";
function StatsPage() {
  const rawHabits = useStore((s) => s.habits);
  const habits = useMemo(() => rawHabits.filter((h) => !h.archived), [rawHabits]);
  useStore((s) => s.logs);
  const [selectedId, setSelectedId] = useState(habits[0]?.id ?? "all");
  const selected = habits.find((h) => h.id === selectedId);
  return /* @__PURE__ */ jsx(PageShell, { title: "Stats", eyebrow: "Patterns", action: /* @__PURE__ */ jsxs("select", { value: selectedId, onChange: (e) => setSelectedId(e.target.value), className: "bg-surface border border-border rounded-md px-3 h-9 text-sm text-cream outline-none hover:border-foreground/30", children: [
    /* @__PURE__ */ jsx("option", { value: "all", children: "All habits" }),
    habits.map((h) => /* @__PURE__ */ jsx("option", { value: h.id, children: h.name }, h.id))
  ] }), children: /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-8", children: selected ? /* @__PURE__ */ jsx(SingleHabitView, { habit: selected }) : /* @__PURE__ */ jsx(AllHabitsView, {}) }) });
}
function SingleHabitView({
  habit
}) {
  const logs = useStore((s) => s.logs);
  const {
    current,
    best
  } = calculateStreak(habit, logs);
  const days = useMemo(() => {
    const arr = [];
    const today = /* @__PURE__ */ new Date();
    for (let i = 364; i >= 0; i--) {
      const d = addDays(today, -i);
      const k = todayKey(d);
      arr.push({
        date: d,
        key: k,
        value: logs[k]?.[habit.id]
      });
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
      const v = logs[todayKey(addDays(/* @__PURE__ */ new Date(), -i))]?.[habit.id];
      if (isHabitDone(habit, v)) n++;
    }
    return n;
  }, [logs, habit]);
  const weekly = useMemo(() => {
    const out = [];
    for (let w = 7; w >= 0; w--) {
      const weekStart = startOfWeek(addDays(/* @__PURE__ */ new Date(), -w * 7), {
        weekStartsOn: 1
      });
      let count = 0;
      for (let i = 0; i < 7; i++) {
        const v = logs[todayKey(addDays(weekStart, i))]?.[habit.id];
        if (isHabitDone(habit, v)) count++;
      }
      out.push({
        label: format(weekStart, "MMM d"),
        count
      });
    }
    return out;
  }, [logs, habit]);
  const heatColor = (v) => {
    if (v === void 0 || v === false || v === 0) return "var(--color-heatmap-0)";
    if (habit.checkStyle === "boolean") return "var(--color-heatmap-4)";
    const ratio = typeof v === "number" ? v / maxNumeric : 0;
    if (ratio >= 1) return "var(--color-heatmap-4)";
    if (ratio >= 0.66) return "var(--color-heatmap-3)";
    if (ratio >= 0.33) return "var(--color-heatmap-2)";
    return "var(--color-heatmap-1)";
  };
  const grid = useMemo(() => {
    const firstDay = days[0].date.getDay();
    const leading = (firstDay + 6) % 7;
    const padded = [...Array.from({
      length: leading
    }, () => null), ...days];
    const cols = [];
    for (let c = 0; c < Math.ceil(padded.length / 7); c++) {
      cols.push(padded.slice(c * 7, c * 7 + 7));
    }
    return cols;
  }, [days]);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 md:grid-cols-3 gap-3", children: [
      /* @__PURE__ */ jsx(StatCard, { label: "Current streak", value: current, suffix: "days", accent: true }),
      /* @__PURE__ */ jsx(StatCard, { label: "Best streak", value: best, suffix: "days" }),
      /* @__PURE__ */ jsx(StatCard, { label: "Last 30 days", value: monthCount, suffix: "logged" })
    ] }),
    /* @__PURE__ */ jsxs("section", { className: "rounded-2xl border border-border bg-surface p-5 md:p-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-end justify-between mb-4", children: [
        /* @__PURE__ */ jsx("h2", { className: "font-serif text-2xl text-cream", children: "Year at a glance" }),
        /* @__PURE__ */ jsxs("div", { className: "text-xs text-foreground/40", children: [
          "365 days · ",
          habit.name
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "overflow-x-auto scrollbar-thin", children: /* @__PURE__ */ jsx("div", { className: "flex gap-[3px] min-w-max", children: grid.map((col, ci) => /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-[3px]", children: col.map((cell, ri) => {
        if (!cell) return /* @__PURE__ */ jsx("div", { className: "h-[11px] w-[11px]" }, ri);
        const v = cell.value;
        const label = habit.checkStyle === "boolean" ? v ? "Done" : "—" : typeof v === "number" ? `${v} ${habit.numericUnit ?? ""}` : "—";
        return /* @__PURE__ */ jsx("div", { title: `${format(cell.date, "EEE MMM d")} · ${label}`, className: "h-[11px] w-[11px] rounded-[2px]", style: {
          backgroundColor: heatColor(v)
        } }, ri);
      }) }, ci)) }) }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 flex items-center gap-2 text-xs text-foreground/40", children: [
        "Less",
        [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx("span", { className: "h-[11px] w-[11px] rounded-[2px]", style: {
          backgroundColor: `var(--color-heatmap-${i})`
        } }, i)),
        "More"
      ] })
    ] }),
    /* @__PURE__ */ jsxs("section", { className: "rounded-2xl border border-border bg-surface p-5 md:p-6", children: [
      /* @__PURE__ */ jsx("h2", { className: "font-serif text-2xl text-cream mb-4", children: "Last 8 weeks" }),
      /* @__PURE__ */ jsx("div", { className: "h-56", children: /* @__PURE__ */ jsx(ResponsiveContainer, { children: /* @__PURE__ */ jsxs(BarChart, { data: weekly, margin: {
        top: 10,
        right: 0,
        left: -20,
        bottom: 0
      }, children: [
        /* @__PURE__ */ jsx(CartesianGrid, { stroke: "rgba(255,255,255,0.04)", vertical: false }),
        /* @__PURE__ */ jsx(XAxis, { dataKey: "label", stroke: "rgba(245,243,238,0.4)", fontSize: 11, tickLine: false, axisLine: false }),
        /* @__PURE__ */ jsx(YAxis, { stroke: "rgba(245,243,238,0.4)", fontSize: 11, tickLine: false, axisLine: false, allowDecimals: false }),
        /* @__PURE__ */ jsx(Tooltip, { cursor: {
          fill: "rgba(255,255,255,0.04)"
        }, contentStyle: {
          backgroundColor: "var(--color-surface-2)",
          border: "1px solid var(--color-border)",
          borderRadius: 8,
          fontSize: 12
        }, labelStyle: {
          color: "var(--color-cream)"
        } }),
        /* @__PURE__ */ jsx(Bar, { dataKey: "count", fill: habit.color, radius: [4, 4, 0, 0] })
      ] }) }) })
    ] }),
    /* @__PURE__ */ jsx(InsightStrip, {})
  ] });
}
function AllHabitsView() {
  const habits = useStore((s) => s.habits.filter((h) => !h.archived));
  const logs = useStore((s) => s.logs);
  return /* @__PURE__ */ jsx("div", { className: "grid md:grid-cols-2 gap-3", children: habits.map((h) => {
    const {
      current,
      best
    } = calculateStreak(h, logs);
    return /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-border bg-surface p-5", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsx("div", { className: "h-2 w-2 rounded-full", style: {
          backgroundColor: h.color
        } }),
        /* @__PURE__ */ jsx("h3", { className: "text-cream", children: h.name })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-[10px] uppercase tracking-[0.18em] text-foreground/40", children: "Current" }),
          /* @__PURE__ */ jsx("div", { className: "num text-2xl text-cream mt-1", children: current })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-[10px] uppercase tracking-[0.18em] text-foreground/40", children: "Best" }),
          /* @__PURE__ */ jsx("div", { className: "num text-2xl text-cream mt-1", children: best })
        ] })
      ] })
    ] }, h.id);
  }) });
}
function StatCard({
  label,
  value,
  suffix,
  accent
}) {
  return /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-border bg-surface p-5", children: [
    /* @__PURE__ */ jsx("div", { className: "text-[10px] uppercase tracking-[0.18em] text-foreground/40", children: label }),
    /* @__PURE__ */ jsxs("div", { className: "mt-2 flex items-baseline gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: `num font-serif text-4xl ${accent ? "text-[var(--color-done)]" : "text-cream"}`, children: value }),
      /* @__PURE__ */ jsx("span", { className: "text-xs text-foreground/40", children: suffix })
    ] })
  ] });
}
function InsightStrip() {
  const habits = useStore((s) => s.habits);
  const logs = useStore((s) => s.logs);
  const items = generateInsights(habits, logs).slice(0, 3);
  if (items.length === 0) return null;
  return /* @__PURE__ */ jsxs("section", { children: [
    /* @__PURE__ */ jsx("h2", { className: "font-serif text-2xl text-cream mb-4", children: "Insights" }),
    /* @__PURE__ */ jsx("div", { className: "grid md:grid-cols-3 gap-3", children: items.map((i, ix) => /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-border bg-surface p-5", style: {
      borderTop: `2px solid ${i.color}`
    }, children: [
      /* @__PURE__ */ jsx("div", { className: "text-sm text-cream", children: i.title }),
      /* @__PURE__ */ jsx("div", { className: "text-xs text-foreground/50 mt-2 leading-relaxed", children: i.body })
    ] }, ix)) })
  ] });
}
export {
  StatsPage as component
};
