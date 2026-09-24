import { jsx, jsxs } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { startOfWeek, addDays } from "date-fns";
import { P as PageShell } from "./PageShell-B53o5okO.js";
import { H as HabitIcon } from "./HabitIcon-ClunN573.js";
import { b as useStore, t as todayKey, i as isHabitDone } from "./router-DWxXUZaw.js";
import "@tabler/icons-react";
import "@tanstack/react-query";
import "zustand";
import "zustand/middleware";
function GoalsPage() {
  const rawHabits = useStore((s) => s.habits);
  const habits = useMemo(() => [...rawHabits].filter((h) => !h.archived).sort((a, b) => a.order - b.order), [rawHabits]);
  const withGoals = habits.filter((h) => h.weeklyGoal);
  const without = habits.filter((h) => !h.weeklyGoal);
  return /* @__PURE__ */ jsx(PageShell, { title: "Goals", eyebrow: "This week", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
    /* @__PURE__ */ jsx("div", { className: "grid gap-3 md:grid-cols-2", children: withGoals.map((h) => /* @__PURE__ */ jsx(GoalCard, { habit: h }, h.id)) }),
    without.length > 0 && /* @__PURE__ */ jsxs("section", { children: [
      /* @__PURE__ */ jsx("h2", { className: "text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-3", children: "No weekly goal yet" }),
      /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: without.map((h) => /* @__PURE__ */ jsxs(Link, { to: "/settings", className: "flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-surface text-sm text-foreground/70 hover:text-cream hover:border-foreground/30", children: [
        /* @__PURE__ */ jsx(HabitIcon, { name: h.icon, size: 14 }),
        h.name,
        /* @__PURE__ */ jsx("span", { className: "text-foreground/40", children: "→ set goal" })
      ] }, h.id)) })
    ] })
  ] }) });
}
function GoalCard({
  habit
}) {
  const logs = useStore((s) => s.logs);
  const {
    thisWeek,
    weeklyMet
  } = useMemo(() => {
    const weekStart2 = startOfWeek(/* @__PURE__ */ new Date(), {
      weekStartsOn: 1
    });
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDays(weekStart2, i);
      if (d > /* @__PURE__ */ new Date()) break;
      const v = logs[todayKey(d)]?.[habit.id];
      if (isHabitDone(habit, v)) count++;
    }
    const sparkline = [];
    for (let w = 3; w >= 0; w--) {
      const wStart = startOfWeek(addDays(/* @__PURE__ */ new Date(), -w * 7), {
        weekStartsOn: 1
      });
      let n = 0;
      for (let i = 0; i < 7; i++) {
        const v = logs[todayKey(addDays(wStart, i))]?.[habit.id];
        if (isHabitDone(habit, v)) n++;
      }
      sparkline.push(n >= (habit.weeklyGoal ?? 7));
    }
    return {
      thisWeek: count,
      weeklyMet: sparkline
    };
  }, [logs, habit]);
  const goal = habit.weeklyGoal ?? 7;
  const pct = Math.min(100, thisWeek / goal * 100);
  const today = /* @__PURE__ */ new Date();
  const weekStart = startOfWeek(today, {
    weekStartsOn: 1
  });
  const daysElapsed = Math.min(7, Math.floor((today.getTime() - weekStart.getTime()) / 864e5) + 1);
  const paceTarget = goal / 7 * daysElapsed;
  let badge;
  if (thisWeek >= goal) badge = {
    label: "Crushed",
    cls: "bg-[var(--color-done)]/15 text-[var(--color-done)]"
  };
  else if (thisWeek >= paceTarget) badge = {
    label: "On track",
    cls: "bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
  };
  else badge = {
    label: "Behind",
    cls: "bg-[var(--color-missed)]/15 text-[var(--color-missed)]"
  };
  return /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-surface p-5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsx("div", { className: "h-10 w-10 rounded-lg grid place-items-center", style: {
          backgroundColor: `${habit.color}1f`,
          color: habit.color
        }, children: /* @__PURE__ */ jsx(HabitIcon, { name: habit.icon, size: 18 }) }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h3", { className: "text-cream", children: habit.name }),
          /* @__PURE__ */ jsxs("div", { className: "text-xs text-foreground/50", children: [
            "Goal: ",
            /* @__PURE__ */ jsx("span", { className: "num", children: goal }),
            " days/week"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("span", { className: `text-[11px] uppercase tracking-[0.15em] px-2 py-1 rounded-md ${badge.cls}`, children: badge.label })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-5", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between mb-2", children: [
        /* @__PURE__ */ jsxs("div", { className: "font-serif text-3xl text-cream", children: [
          /* @__PURE__ */ jsx("span", { className: "num", children: thisWeek }),
          /* @__PURE__ */ jsxs("span", { className: "text-foreground/30 text-xl", children: [
            " / ",
            goal
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "num text-xs text-foreground/40", children: [
          Math.round(pct),
          "%"
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "h-2 rounded-full bg-surface-2 overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "h-full rounded-full transition-all duration-500", style: {
        width: `${pct}%`,
        backgroundColor: habit.color
      } }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-5", children: [
      /* @__PURE__ */ jsx("div", { className: "text-[10px] uppercase tracking-[0.18em] text-foreground/40 mb-2", children: "Last 4 weeks" }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        weeklyMet.map((met, i) => /* @__PURE__ */ jsx("div", { className: `h-2 w-2 rounded-full ${met ? "" : "border border-foreground/20"}`, style: met ? {
          backgroundColor: habit.color
        } : void 0 }, i)),
        /* @__PURE__ */ jsxs("div", { className: "ml-2 text-xs text-foreground/40", children: [
          /* @__PURE__ */ jsx("span", { className: "num", children: weeklyMet.filter(Boolean).length }),
          " / 4 met"
        ] })
      ] })
    ] })
  ] });
}
export {
  GoalsPage as component
};
