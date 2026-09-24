import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { IconX, IconTrash, IconRun, IconBarbell, IconBike, IconSwimming, IconMountain, IconTrophy, IconYoga, IconWalk, IconFlame, IconPlus, IconChevronDown, IconMinus } from "@tabler/icons-react";
import { P as PageShell } from "./PageShell-B53o5okO.js";
import { H as HabitIcon } from "./HabitIcon-ClunN573.js";
import { b as useStore, u as useHydrated, t as todayKey, i as isHabitDone, C as CATEGORY_LABELS } from "./router-DWxXUZaw.js";
import { c as calculateStreak } from "./streaks-Bsl0fTiF.js";
import "@tanstack/react-query";
import "@tanstack/react-router";
import "zustand";
import "zustand/middleware";
const QUICK_ACTIVITIES = [
  { name: "Running", icon: IconRun, defaultDuration: 30, unit: "min" },
  { name: "Gym session", icon: IconBarbell, defaultDuration: 60, unit: "min" },
  { name: "Cycling", icon: IconBike, defaultDuration: 45, unit: "min" },
  { name: "Swimming", icon: IconSwimming, defaultDuration: 30, unit: "min" },
  { name: "Hiking", icon: IconMountain, defaultDuration: 60, unit: "min" },
  { name: "Sport", icon: IconTrophy, defaultDuration: 60, unit: "min" },
  { name: "Yoga", icon: IconYoga, defaultDuration: 30, unit: "min" },
  { name: "Walking", icon: IconWalk, defaultDuration: 30, unit: "min" },
  { name: "HIIT", icon: IconFlame, defaultDuration: 20, unit: "min" }
];
function WorkoutModal({ habit, date, onClose }) {
  const workoutActivities = useStore((s) => s.workoutActivities);
  const addWorkoutActivity = useStore((s) => s.addWorkoutActivity);
  const removeWorkoutActivity = useStore((s) => s.removeWorkoutActivity);
  const activities = useMemo(
    () => workoutActivities[date] ?? [],
    [workoutActivities, date]
  );
  const [customName, setCustomName] = useState("");
  const [customDuration, setCustomDuration] = useState(30);
  const [customUnit, setCustomUnit] = useState("min");
  const [tab, setTab] = useState("quick");
  const inputRef = useRef(null);
  const totalMinutes = useMemo(() => {
    return activities.reduce((sum, a) => {
      if (a.unit === "min" && typeof a.duration === "number") return sum + a.duration;
      return sum;
    }, 0);
  }, [activities]);
  const handleQuickAdd = (activity) => {
    addWorkoutActivity(date, habit.id, {
      name: activity.name,
      duration: activity.defaultDuration,
      unit: activity.unit
    });
  };
  const handleCustomAdd = () => {
    if (!customName.trim()) {
      inputRef.current?.focus();
      return;
    }
    addWorkoutActivity(date, habit.id, {
      name: customName.trim(),
      duration: customDuration === "" ? void 0 : Number(customDuration),
      unit: customDuration !== "" ? customUnit : void 0
    });
    setCustomName("");
    setCustomDuration(30);
    setCustomUnit("min");
  };
  const done = activities.length > 0;
  return /* @__PURE__ */ jsx(
    motion.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      className: "fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm grid place-items-center p-4",
      onClick: onClose,
      children: /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { scale: 0.94, y: 16 },
          animate: { scale: 1, y: 0 },
          exit: { scale: 0.94, opacity: 0 },
          transition: { type: "spring", stiffness: 380, damping: 28 },
          onClick: (e) => e.stopPropagation(),
          className: "w-full max-w-md bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden",
          children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                className: "relative px-6 pt-6 pb-5",
                style: { borderBottom: `1px solid rgba(255,255,255,0.07)` },
                children: [
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      className: "absolute inset-0 opacity-5",
                      style: { background: `linear-gradient(135deg, ${habit.color}, transparent)` }
                    }
                  ),
                  /* @__PURE__ */ jsxs("div", { className: "relative flex items-start justify-between", children: [
                    /* @__PURE__ */ jsxs("div", { children: [
                      /* @__PURE__ */ jsx("div", { className: "text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-1", children: "Workout Log — Today" }),
                      /* @__PURE__ */ jsx("h2", { className: "font-serif text-2xl text-cream leading-tight", children: habit.name }),
                      done && /* @__PURE__ */ jsx(
                        motion.div,
                        {
                          initial: { opacity: 0, y: 4 },
                          animate: { opacity: 1, y: 0 },
                          className: "mt-1.5 flex items-center gap-2",
                          children: /* @__PURE__ */ jsxs(
                            "span",
                            {
                              className: "inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium",
                              style: { backgroundColor: `${habit.color}22`, color: habit.color },
                              children: [
                                "✓ Completed · ",
                                activities.length,
                                " ",
                                activities.length === 1 ? "activity" : "activities",
                                totalMinutes > 0 && ` · ${totalMinutes} min`
                              ]
                            }
                          )
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        onClick: onClose,
                        className: "h-8 w-8 grid place-items-center rounded-lg hover:bg-surface-2 text-foreground/50 hover:text-cream transition-colors shrink-0 mt-0.5",
                        children: /* @__PURE__ */ jsx(IconX, { size: 16 })
                      }
                    )
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsx(AnimatePresence, { mode: "popLayout", children: activities.length > 0 && /* @__PURE__ */ jsxs(
              motion.div,
              {
                initial: { height: 0 },
                animate: { height: "auto" },
                exit: { height: 0 },
                className: "overflow-hidden",
                children: [
                  /* @__PURE__ */ jsx("div", { className: "px-6 pt-4 pb-2 flex flex-col gap-2 max-h-[180px] overflow-y-auto scrollbar-thin", children: activities.map((activity) => /* @__PURE__ */ jsxs(
                    motion.div,
                    {
                      layout: true,
                      initial: { opacity: 0, x: -8 },
                      animate: { opacity: 1, x: 0 },
                      exit: { opacity: 0, x: 8 },
                      className: "flex items-center gap-3 px-3 py-2 rounded-lg bg-surface-2/60 group",
                      children: [
                        /* @__PURE__ */ jsx(
                          "div",
                          {
                            className: "h-2 w-2 rounded-full shrink-0",
                            style: { backgroundColor: habit.color }
                          }
                        ),
                        /* @__PURE__ */ jsx("span", { className: "flex-1 text-sm text-cream truncate", children: activity.name }),
                        activity.duration && /* @__PURE__ */ jsxs("span", { className: "num text-xs text-foreground/40 shrink-0", children: [
                          activity.duration,
                          " ",
                          activity.unit
                        ] }),
                        /* @__PURE__ */ jsx(
                          "button",
                          {
                            onClick: () => removeWorkoutActivity(date, habit.id, activity.id),
                            className: "opacity-0 group-hover:opacity-100 h-6 w-6 grid place-items-center rounded-md text-foreground/40 hover:text-[var(--color-missed)] hover:bg-[var(--color-missed)]/10 transition-all",
                            "aria-label": "Remove activity",
                            children: /* @__PURE__ */ jsx(IconTrash, { size: 13 })
                          }
                        )
                      ]
                    },
                    activity.id
                  )) }),
                  /* @__PURE__ */ jsx("div", { className: "mx-6 mb-3 mt-1 h-px bg-border" })
                ]
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { className: "px-6 pt-3 flex gap-2", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setTab("quick"),
                  className: `flex-1 h-8 rounded-md text-xs font-medium transition-colors ${tab === "quick" ? "bg-surface-2 text-cream" : "text-foreground/50 hover:text-cream"}`,
                  children: "Quick add"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setTab("custom"),
                  className: `flex-1 h-8 rounded-md text-xs font-medium transition-colors ${tab === "custom" ? "bg-surface-2 text-cream" : "text-foreground/50 hover:text-cream"}`,
                  children: "Custom"
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "px-6 pb-6 pt-3", children: /* @__PURE__ */ jsx(AnimatePresence, { mode: "wait", children: tab === "quick" ? /* @__PURE__ */ jsx(
              motion.div,
              {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                exit: { opacity: 0 },
                className: "grid grid-cols-3 gap-2",
                children: QUICK_ACTIVITIES.map((activity) => {
                  const Icon = activity.icon;
                  const alreadyAdded = activities.some((a) => a.name === activity.name);
                  return /* @__PURE__ */ jsxs(
                    "button",
                    {
                      onClick: () => handleQuickAdd(activity),
                      className: [
                        "flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition-all cursor-pointer",
                        alreadyAdded ? "border-opacity-50 opacity-60" : "border-border bg-surface hover:bg-surface-2 hover:border-foreground/20 hover:scale-[1.03]"
                      ].join(" "),
                      style: alreadyAdded ? { borderColor: `${habit.color}50`, backgroundColor: `${habit.color}0d` } : {},
                      children: [
                        /* @__PURE__ */ jsx(Icon, { size: 20, stroke: 1.6, className: "text-foreground/60", style: alreadyAdded ? { color: habit.color } : {} }),
                        /* @__PURE__ */ jsx("span", { className: "text-[11px] text-foreground/70 leading-tight", children: activity.name }),
                        /* @__PURE__ */ jsxs("span", { className: "num text-[10px] text-foreground/30", children: [
                          activity.defaultDuration,
                          " ",
                          activity.unit
                        ] })
                      ]
                    },
                    activity.name
                  );
                })
              },
              "quick"
            ) : /* @__PURE__ */ jsxs(
              motion.div,
              {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                exit: { opacity: 0 },
                className: "flex flex-col gap-3",
                children: [
                  /* @__PURE__ */ jsxs("div", { children: [
                    /* @__PURE__ */ jsx("div", { className: "text-[11px] uppercase tracking-[0.18em] text-foreground/40 mb-1.5", children: "Activity name" }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        ref: inputRef,
                        autoFocus: true,
                        type: "text",
                        value: customName,
                        onChange: (e) => setCustomName(e.target.value),
                        onKeyDown: (e) => e.key === "Enter" && handleCustomAdd(),
                        placeholder: "e.g. Rock climbing, Football…",
                        className: "w-full h-10 px-3 bg-ink border border-border rounded-lg text-cream text-sm placeholder:text-foreground/25 outline-none focus:border-foreground/40 transition-colors"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
                    /* @__PURE__ */ jsxs("div", { children: [
                      /* @__PURE__ */ jsx("div", { className: "text-[11px] uppercase tracking-[0.18em] text-foreground/40 mb-1.5", children: "Duration" }),
                      /* @__PURE__ */ jsx(
                        "input",
                        {
                          type: "number",
                          min: 1,
                          value: customDuration,
                          onChange: (e) => setCustomDuration(e.target.value === "" ? "" : Math.max(1, Number(e.target.value))),
                          placeholder: "optional",
                          className: "num w-full h-10 px-3 bg-ink border border-border rounded-lg text-cream text-sm placeholder:text-foreground/25 outline-none focus:border-foreground/40 [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield] transition-colors"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxs("div", { children: [
                      /* @__PURE__ */ jsx("div", { className: "text-[11px] uppercase tracking-[0.18em] text-foreground/40 mb-1.5", children: "Unit" }),
                      /* @__PURE__ */ jsxs(
                        "select",
                        {
                          value: customUnit,
                          onChange: (e) => setCustomUnit(e.target.value),
                          className: "w-full h-10 px-3 bg-ink border border-border rounded-lg text-cream text-sm outline-none focus:border-foreground/40 transition-colors",
                          children: [
                            /* @__PURE__ */ jsx("option", { value: "min", children: "minutes" }),
                            /* @__PURE__ */ jsx("option", { value: "hr", children: "hours" }),
                            /* @__PURE__ */ jsx("option", { value: "km", children: "km" }),
                            /* @__PURE__ */ jsx("option", { value: "mi", children: "miles" }),
                            /* @__PURE__ */ jsx("option", { value: "sets", children: "sets" })
                          ]
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      onClick: handleCustomAdd,
                      className: "w-full h-10 rounded-lg flex items-center justify-center gap-2 text-sm font-medium text-ink transition-opacity hover:opacity-90",
                      style: { backgroundColor: habit.color },
                      children: [
                        /* @__PURE__ */ jsx(IconPlus, { size: 16 }),
                        "Add activity"
                      ]
                    }
                  )
                ]
              },
              "custom"
            ) }) })
          ]
        }
      )
    }
  );
}
function greeting() {
  const h = (/* @__PURE__ */ new Date()).getHours();
  if (h < 5) return "Still up";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}
function Dashboard() {
  const today = /* @__PURE__ */ new Date();
  const dateLabel = today.toLocaleDateString(void 0, {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
  const hydrated = useHydrated();
  const rawHabits = useStore((s) => s.habits);
  const logs = useStore((s) => s.logs);
  const notes = useStore((s) => s.notes);
  const saveNote = useStore((s) => s.saveNote);
  const habits = useMemo(() => [...rawHabits].filter((h) => !h.archived).sort((a, b) => a.order - b.order), [rawHabits]);
  const logsToday = useMemo(() => logs[todayKey()] ?? {}, [logs, todayKey()]);
  const note = useMemo(() => notes[todayKey()] ?? "", [notes, todayKey()]);
  const total = habits.length;
  const done = habits.filter((h) => isHabitDone(h, logsToday[h.id])).length;
  const pct = total === 0 ? 0 : Math.round(done / total * 100);
  const grouped = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const h of habits) {
      const arr = map.get(h.category) ?? [];
      arr.push(h);
      map.set(h.category, arr);
    }
    return Array.from(map.entries());
  }, [habits]);
  const [noteOpen, setNoteOpen] = useState(false);
  if (!hydrated) {
    return /* @__PURE__ */ jsx(PageShell, { eyebrow: greeting(), title: dateLabel, action: /* @__PURE__ */ jsx("div", { className: "h-24 w-24 rounded-full bg-surface-2 animate-pulse flex items-center justify-center", children: /* @__PURE__ */ jsx("div", { className: "h-16 w-16 rounded-full bg-surface/50" }) }), children: /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-10", children: [1, 2].map((i) => /* @__PURE__ */ jsxs("section", { children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-3", children: [
        /* @__PURE__ */ jsx("div", { className: "h-3 w-24 bg-surface-2 rounded animate-pulse" }),
        /* @__PURE__ */ jsx("div", { className: "h-px flex-1 bg-border" })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "grid gap-2", children: [1, 2, 3].map((j) => /* @__PURE__ */ jsx("div", { className: "h-[70px] bg-surface-2 rounded-xl border border-border/50 animate-pulse" }, j)) })
    ] }, i)) }) });
  }
  return /* @__PURE__ */ jsx(PageShell, { eyebrow: greeting(), title: dateLabel, action: /* @__PURE__ */ jsx(CompletionRing, { pct, done, total }), children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-10", children: [
    grouped.map(([cat, items]) => /* @__PURE__ */ jsxs("section", { children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-3", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-[11px] uppercase tracking-[0.22em] text-foreground/40", children: CATEGORY_LABELS[cat] ?? cat }),
        /* @__PURE__ */ jsx("div", { className: "h-px flex-1 bg-border" })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "grid gap-2", children: items.map((h) => /* @__PURE__ */ jsx(HabitRow, { habit: h, value: logsToday[h.id] }, h.id)) })
    ] }, cat)),
    habits.length === 0 && /* @__PURE__ */ jsxs("div", { className: "text-center text-foreground/50 py-20", children: [
      "No habits yet. Add one from",
      " ",
      /* @__PURE__ */ jsx("a", { href: "/settings", className: "underline", children: "Settings" }),
      "."
    ] }),
    /* @__PURE__ */ jsxs("section", { className: "mt-2", children: [
      /* @__PURE__ */ jsxs("button", { onClick: () => setNoteOpen((v) => !v), className: "flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-foreground/40 hover:text-foreground/70 transition-colors", children: [
        /* @__PURE__ */ jsx(IconChevronDown, { size: 14, className: `transition-transform ${noteOpen ? "" : "-rotate-90"}` }),
        "Day note"
      ] }),
      /* @__PURE__ */ jsx(AnimatePresence, { initial: false, children: noteOpen && /* @__PURE__ */ jsx(motion.div, { initial: {
        height: 0,
        opacity: 0
      }, animate: {
        height: "auto",
        opacity: 1
      }, exit: {
        height: 0,
        opacity: 0
      }, transition: {
        duration: 0.2
      }, className: "overflow-hidden", children: /* @__PURE__ */ jsx("textarea", { value: note, onChange: (e) => saveNote(todayKey(), e.target.value), placeholder: "What's on your mind today?", className: "mt-3 w-full min-h-[120px] bg-surface border border-border rounded-lg p-4 text-sm text-foreground/90 placeholder:text-foreground/30 outline-none focus:border-foreground/30 transition-colors resize-none" }) }) })
    ] })
  ] }) });
}
function CompletionRing({
  pct,
  done,
  total
}) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const offset = c - pct / 100 * c;
  return /* @__PURE__ */ jsxs("div", { className: "relative h-24 w-24", children: [
    /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", className: "h-full w-full -rotate-90", children: [
      /* @__PURE__ */ jsx("circle", { cx: "50", cy: "50", r, stroke: "var(--color-surface-2)", strokeWidth: "6", fill: "none" }),
      /* @__PURE__ */ jsx(motion.circle, { cx: "50", cy: "50", r, stroke: "var(--color-done)", strokeWidth: "6", strokeLinecap: "round", fill: "none", strokeDasharray: c, initial: false, animate: {
        strokeDashoffset: offset
      }, transition: {
        type: "spring",
        stiffness: 120,
        damping: 20
      } })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "absolute inset-0 flex flex-col items-center justify-center", children: [
      /* @__PURE__ */ jsxs("span", { className: "num text-xl text-cream leading-none", children: [
        pct,
        "%"
      ] }),
      /* @__PURE__ */ jsxs("span", { className: "num text-[10px] text-foreground/40 mt-0.5", children: [
        done,
        "/",
        total
      ] })
    ] })
  ] });
}
function HabitRow({
  habit,
  value
}) {
  const logHabit = useStore((s) => s.logHabit);
  const logs = useStore((s) => s.logs);
  const workoutActivities = useStore((s) => s.workoutActivities);
  const {
    current
  } = calculateStreak(habit, logs);
  const done = isHabitDone(habit, value);
  const cardRef = useRef(null);
  const [flash, setFlash] = useState(false);
  const [workoutOpen, setWorkoutOpen] = useState(false);
  const isWorkoutHabit = habit.category === "fitness" && habit.checkStyle === "boolean";
  const todayActivities = useMemo(() => isWorkoutHabit ? workoutActivities[todayKey()] ?? [] : [], [workoutActivities, isWorkoutHabit]);
  const fire = (newStreak) => {
    setFlash(true);
    setTimeout(() => setFlash(false), 600);
    if ([7, 14, 30, 60, 100].includes(newStreak)) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: {
          y: 0.6
        },
        colors: [habit.color, "#F5F3EE", "#22C55E"]
      });
    }
  };
  const handleToggle = () => {
    if (habit.checkStyle !== "boolean") return;
    if (isWorkoutHabit) {
      setWorkoutOpen(true);
      return;
    }
    const next = !done;
    logHabit(todayKey(), habit.id, next);
    if (next) fire(current + 1);
  };
  const handleNumeric = (delta) => {
    const curr = typeof value === "number" ? value : 0;
    const next = Math.max(0, curr + delta);
    const wasDone = done;
    logHabit(todayKey(), habit.id, next);
    const nowDone = isHabitDone(habit, next);
    if (!wasDone && nowDone) fire(current + 1);
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(motion.div, { ref: cardRef, animate: flash ? {
      scale: [1, 1.02, 1]
    } : {
      scale: 1
    }, transition: {
      duration: 0.4
    }, className: ["group relative flex items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3.5 transition-colors", done ? "bg-surface-2/60" : "hover:bg-surface-2/40", flash ? "ring-1 ring-[var(--color-done)]/60" : ""].join(" "), children: [
      /* @__PURE__ */ jsx("div", { className: "grid place-items-center h-10 w-10 rounded-lg shrink-0", style: {
        backgroundColor: `${habit.color}1f`,
        color: habit.color
      }, children: /* @__PURE__ */ jsx(HabitIcon, { name: habit.icon, size: 20 }) }),
      /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx("h3", { className: `text-[15px] ${done ? "text-cream" : "text-foreground/85"}`, children: habit.name }),
          current > 0 && /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[var(--color-streak)]/10 text-[var(--color-done)] text-[11px]", children: [
            /* @__PURE__ */ jsx(IconFlame, { size: 11, stroke: 2 }),
            /* @__PURE__ */ jsx("span", { className: "num", children: current })
          ] })
        ] }),
        isWorkoutHabit ? /* @__PURE__ */ jsx("div", { className: "text-xs text-foreground/50 mt-0.5", children: todayActivities.length > 0 ? `${todayActivities.length} ${todayActivities.length === 1 ? "activity" : "activities"} logged · tap to edit` : "Tap to log your workout" }) : habit.checkStyle === "numeric" && /* @__PURE__ */ jsxs("div", { className: "text-xs text-foreground/50 mt-0.5", children: [
          /* @__PURE__ */ jsx("span", { className: "num", children: typeof value === "number" ? value : 0 }),
          " ",
          "/ ",
          /* @__PURE__ */ jsx("span", { className: "num", children: habit.numericTarget ?? 1 }),
          " ",
          habit.numericUnit ?? ""
        ] })
      ] }),
      isWorkoutHabit ? /* @__PURE__ */ jsx("button", { onClick: () => setWorkoutOpen(true), "aria-label": "Log workout", className: ["h-8 px-3 rounded-md border-2 text-xs font-medium grid place-items-center transition-all whitespace-nowrap", done ? "bg-[var(--color-done)] border-[var(--color-done)] text-ink" : "border-foreground/20 hover:border-foreground/40 text-foreground/60 hover:text-cream"].join(" "), children: done ? `✓ ${todayActivities.length}` : "+ Log" }) : habit.checkStyle === "boolean" ? /* @__PURE__ */ jsx("button", { onClick: handleToggle, "aria-label": done ? "Mark undone" : "Mark done", className: ["h-8 w-8 rounded-md border-2 grid place-items-center transition-all", done ? "bg-[var(--color-done)] border-[var(--color-done)] text-ink" : "border-foreground/20 hover:border-foreground/40"].join(" "), children: done && /* @__PURE__ */ jsx(motion.svg, { initial: {
        scale: 0
      }, animate: {
        scale: 1
      }, transition: {
        type: "spring",
        stiffness: 400,
        damping: 18
      }, viewBox: "0 0 24 24", width: "18", height: "18", fill: "none", stroke: "currentColor", strokeWidth: "3", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ jsx("polyline", { points: "5 12 10 17 19 7" }) }) }) : /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
        /* @__PURE__ */ jsx("button", { onClick: () => handleNumeric(-1), className: "h-8 w-8 rounded-md border border-border text-foreground/60 hover:text-cream hover:border-foreground/30 grid place-items-center", "aria-label": "Decrease", children: /* @__PURE__ */ jsx(IconMinus, { size: 14 }) }),
        /* @__PURE__ */ jsx("input", { type: "number", value: typeof value === "number" ? value : 0, onChange: (e) => {
          const n = Math.max(0, Number(e.target.value) || 0);
          const wasDone = done;
          logHabit(todayKey(), habit.id, n);
          if (!wasDone && isHabitDone(habit, n)) fire(current + 1);
        }, className: "num w-14 h-8 bg-ink border border-border rounded-md text-center text-cream text-sm outline-none focus:border-foreground/40 [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]" }),
        /* @__PURE__ */ jsx("button", { onClick: () => handleNumeric(1), className: "h-8 w-8 rounded-md border border-border text-foreground/60 hover:text-cream hover:border-foreground/30 grid place-items-center", "aria-label": "Increase", children: /* @__PURE__ */ jsx(IconPlus, { size: 14 }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx(AnimatePresence, { children: workoutOpen && /* @__PURE__ */ jsx(WorkoutModal, { habit, date: todayKey(), onClose: () => setWorkoutOpen(false) }) })
  ] });
}
export {
  Dashboard as component
};
