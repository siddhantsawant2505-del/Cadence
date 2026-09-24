import { jsxs, jsx } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { startOfMonth, startOfWeek, endOfWeek, endOfMonth, addDays, isSameDay, addMonths, format, isFuture } from "date-fns";
import { IconChevronLeft, IconChevronRight, IconX, IconMinus, IconPlus } from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import { P as PageShell } from "./PageShell-B53o5okO.js";
import { b as useStore, t as todayKey, i as isHabitDone } from "./router-DWxXUZaw.js";
import { H as HabitIcon } from "./HabitIcon-ClunN573.js";
import "@tanstack/react-query";
import "@tanstack/react-router";
import "zustand";
import "zustand/middleware";
function HistoryPage() {
  const [cursor, setCursor] = useState(() => startOfMonth(/* @__PURE__ */ new Date()));
  const [openDate, setOpenDate] = useState(null);
  const rawHabits = useStore((s) => s.habits);
  const habits = useMemo(() => rawHabits.filter((h) => !h.archived), [rawHabits]);
  const logs = useStore((s) => s.logs);
  useStore((s) => s.notes);
  const cells = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), {
      weekStartsOn: 1
    });
    const end = endOfWeek(endOfMonth(cursor), {
      weekStartsOn: 1
    });
    const days = [];
    for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);
    return days;
  }, [cursor]);
  const dayState = (d) => {
    if (isFuture(d) && !isSameDay(d, /* @__PURE__ */ new Date())) return "future";
    const k = todayKey(d);
    const log = logs[k] ?? {};
    const total = habits.length;
    if (total === 0) return "empty";
    const done = habits.filter((h) => isHabitDone(h, log[h.id])).length;
    if (done === 0) return "missed";
    if (done === total) return "full";
    return "partial";
  };
  const stateClass = {
    full: "bg-[var(--color-done)] text-ink",
    partial: "bg-[var(--color-goal)]/80 text-ink",
    missed: "bg-[var(--color-missed)]/30 text-foreground/80",
    empty: "bg-surface-2 text-foreground/40",
    future: "bg-surface text-foreground/20"
  };
  return /* @__PURE__ */ jsxs(PageShell, { title: format(cursor, "MMMM yyyy"), eyebrow: "History", action: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
    /* @__PURE__ */ jsx("button", { onClick: () => setCursor((c) => addMonths(c, -1)), className: "h-9 w-9 rounded-md border border-border hover:bg-surface grid place-items-center", children: /* @__PURE__ */ jsx(IconChevronLeft, { size: 16 }) }),
    /* @__PURE__ */ jsx("button", { onClick: () => setCursor(startOfMonth(/* @__PURE__ */ new Date())), className: "px-3 h-9 rounded-md border border-border text-sm hover:bg-surface", children: "Today" }),
    /* @__PURE__ */ jsx("button", { onClick: () => setCursor((c) => addMonths(c, 1)), className: "h-9 w-9 rounded-md border border-border hover:bg-surface grid place-items-center", children: /* @__PURE__ */ jsx(IconChevronRight, { size: 16 }) })
  ] }), children: [
    /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border bg-surface p-5 md:p-6", children: [
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-7 gap-2 text-[10px] uppercase tracking-[0.18em] text-foreground/40 mb-3", children: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => /* @__PURE__ */ jsx("div", { className: "text-center", children: d }, d)) }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-7 gap-2", children: cells.map((d) => {
        const inMonth = d.getMonth() === cursor.getMonth();
        const st = dayState(d);
        const isToday = isSameDay(d, /* @__PURE__ */ new Date());
        return /* @__PURE__ */ jsx("button", { onClick: () => setOpenDate(todayKey(d)), className: ["aspect-square rounded-lg flex flex-col items-center justify-center text-xs transition-transform hover:scale-[1.03]", stateClass[st], !inMonth ? "opacity-30" : "", isToday ? "ring-2 ring-cream/60" : ""].join(" "), children: /* @__PURE__ */ jsx("span", { className: "num text-sm font-medium", children: d.getDate() }) }, d.toISOString());
      }) }),
      /* @__PURE__ */ jsx(Legend, {})
    ] }),
    /* @__PURE__ */ jsx(AnimatePresence, { children: openDate && /* @__PURE__ */ jsx(DayDetailModal, { date: openDate, onClose: () => setOpenDate(null) }) })
  ] });
}
function Legend() {
  const items = [{
    c: "bg-[var(--color-done)]",
    l: "All done"
  }, {
    c: "bg-[var(--color-goal)]/80",
    l: "Partial"
  }, {
    c: "bg-[var(--color-missed)]/30",
    l: "Missed"
  }, {
    c: "bg-surface-2",
    l: "Not logged"
  }];
  return /* @__PURE__ */ jsx("div", { className: "mt-6 flex flex-wrap gap-4 text-xs text-foreground/50", children: items.map((i) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ jsx("span", { className: `h-3 w-3 rounded ${i.c}` }),
    i.l
  ] }, i.l)) });
}
function DayDetailModal({
  date,
  onClose
}) {
  const habits = useStore((s) => s.habits.filter((h) => !h.archived));
  const logs = useStore((s) => s.logs);
  const notes = useStore((s) => s.notes);
  const logHabit = useStore((s) => s.logHabit);
  const saveNote = useStore((s) => s.saveNote);
  const log = logs[date] ?? {};
  const note = notes[date] ?? "";
  const d = /* @__PURE__ */ new Date(date + "T00:00:00");
  return /* @__PURE__ */ jsx(motion.div, { initial: {
    opacity: 0
  }, animate: {
    opacity: 1
  }, exit: {
    opacity: 0
  }, className: "fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm grid place-items-center p-4", onClick: onClose, children: /* @__PURE__ */ jsxs(motion.div, { initial: {
    scale: 0.96,
    y: 10
  }, animate: {
    scale: 1,
    y: 0
  }, exit: {
    scale: 0.96,
    opacity: 0
  }, onClick: (e) => e.stopPropagation(), className: "w-full max-w-md bg-surface border border-border rounded-2xl p-6 shadow-2xl", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between mb-5", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("div", { className: "text-[11px] uppercase tracking-[0.22em] text-foreground/40", children: format(d, "EEEE") }),
        /* @__PURE__ */ jsx("h2", { className: "font-serif text-3xl text-cream leading-tight mt-1", children: format(d, "MMMM d") })
      ] }),
      /* @__PURE__ */ jsx("button", { onClick: onClose, className: "h-8 w-8 grid place-items-center rounded-md hover:bg-surface-2 text-foreground/60", children: /* @__PURE__ */ jsx(IconX, { size: 16 }) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin", children: habits.map((h) => {
      const v = log[h.id];
      const done = isHabitDone(h, v);
      const handleNumeric = (delta) => {
        const curr = typeof v === "number" ? v : 0;
        const next = Math.max(0, curr + delta);
        logHabit(date, h.id, next);
      };
      return /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 px-3 py-2.5 rounded-lg bg-surface-2/60", children: [
        /* @__PURE__ */ jsx("div", { className: "h-8 w-8 rounded-md grid place-items-center shrink-0", style: {
          backgroundColor: `${h.color}1f`,
          color: h.color
        }, children: /* @__PURE__ */ jsx(HabitIcon, { name: h.icon, size: 16 }) }),
        /* @__PURE__ */ jsx("div", { className: "flex-1 text-sm truncate", children: h.name }),
        /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2", children: h.checkStyle === "boolean" ? /* @__PURE__ */ jsx("button", { onClick: () => logHabit(date, h.id, !done), "aria-label": done ? "Mark undone" : "Mark done", className: ["h-7 w-7 rounded-md border grid place-items-center transition-all cursor-pointer", done ? "bg-[var(--color-done)] border-[var(--color-done)] text-ink" : "border-foreground/20 hover:border-foreground/40 text-transparent"].join(" "), children: done && /* @__PURE__ */ jsx("svg", { viewBox: "0 0 24 24", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "3.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ jsx("polyline", { points: "5 12 10 17 19 7" }) }) }) : /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx("button", { onClick: () => handleNumeric(-1), className: "h-7 w-7 rounded-md border border-border text-foreground/60 hover:text-cream hover:border-foreground/30 grid place-items-center cursor-pointer", "aria-label": "Decrease", children: /* @__PURE__ */ jsx(IconMinus, { size: 12 }) }),
          /* @__PURE__ */ jsx("input", { type: "number", value: typeof v === "number" ? v : 0, onChange: (e) => {
            const val = Math.max(0, Number(e.target.value) || 0);
            logHabit(date, h.id, val);
          }, className: "num w-11 h-7 bg-ink border border-border rounded-md text-center text-cream text-xs outline-none focus:border-foreground/40 [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]" }),
          /* @__PURE__ */ jsx("button", { onClick: () => handleNumeric(1), className: "h-7 w-7 rounded-md border border-border text-foreground/60 hover:text-cream hover:border-foreground/30 grid place-items-center cursor-pointer", "aria-label": "Increase", children: /* @__PURE__ */ jsx(IconPlus, { size: 12 }) }),
          /* @__PURE__ */ jsxs("span", { className: "text-xs text-foreground/35 ml-1", children: [
            "/ ",
            h.numericTarget ?? 1
          ] })
        ] }) })
      ] }, h.id);
    }) }),
    /* @__PURE__ */ jsxs("div", { className: "mt-5 border-t border-border pt-4", children: [
      /* @__PURE__ */ jsx("div", { className: "text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-2", children: "Day note" }),
      /* @__PURE__ */ jsx("textarea", { value: note, onChange: (e) => saveNote(date, e.target.value), placeholder: "Write a reflection or daily note...", className: "w-full min-h-[90px] bg-surface-2/40 border border-border rounded-lg p-3 text-sm text-foreground/90 placeholder:text-foreground/30 outline-none focus:border-foreground/30 transition-colors resize-none" })
    ] })
  ] }) });
}
export {
  HistoryPage as component
};
