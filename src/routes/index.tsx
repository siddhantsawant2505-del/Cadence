import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import IconChevronDown from "@tabler/icons-react/dist/esm/icons/IconChevronDown.mjs";
import IconMinus from "@tabler/icons-react/dist/esm/icons/IconMinus.mjs";
import IconPlus from "@tabler/icons-react/dist/esm/icons/IconPlus.mjs";
import IconFlame from "@tabler/icons-react/dist/esm/icons/IconFlame.mjs";
import { PageShell } from "@/components/layout/PageShell";
import { HabitIcon } from "@/components/HabitIcon";
import { WorkoutModal } from "@/components/WorkoutModal";
import { useStore, todayKey, isHabitDone } from "@/lib/store";
import { calculateStreak } from "@/lib/streaks";
import { CATEGORY_LABELS } from "@/constants/defaultHabits";
import type { Habit, LogValue } from "@/types";
import { useHydrated } from "@/hooks/useHydrated";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Today — Cadence" },
      { name: "description", content: "Your habits for today. Log, reflect, and keep your streak alive." },
      { property: "og:title", content: "Today — Cadence" },
      { property: "og:description", content: "Your habits for today." },
    ],
  }),
  component: Dashboard,
});

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Still up";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}

function Dashboard() {
  const today = new Date();
  const dateLabel = today.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const hydrated = useHydrated();
  const rawHabits = useStore((s) => s.habits);
  const logs = useStore((s) => s.logs);
  const notes = useStore((s) => s.notes);
  const saveNote = useStore((s) => s.saveNote);

  const habits = useMemo(() =>
    [...rawHabits].filter((h) => !h.archived).sort((a, b) => a.order - b.order),
    [rawHabits]
  );
  const logsToday = useMemo(() => logs[todayKey()] ?? {}, [logs, todayKey()]);
  const note = useMemo(() => notes[todayKey()] ?? "", [notes, todayKey()]);

  const total = habits.length;
  const done = habits.filter((h) => isHabitDone(h, logsToday[h.id])).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  const grouped = useMemo(() => {
    const map = new Map<string, Habit[]>();
    for (const h of habits) {
      const arr = map.get(h.category) ?? [];
      arr.push(h);
      map.set(h.category, arr);
    }
    return Array.from(map.entries());
  }, [habits]);

  const [noteOpen, setNoteOpen] = useState(false);

  if (!hydrated) {
    return (
      <PageShell
        eyebrow={greeting()}
        title={dateLabel}
        action={
          <div className="h-24 w-24 rounded-full bg-surface-2 animate-pulse flex items-center justify-center">
            <div className="h-16 w-16 rounded-full bg-surface/50" />
          </div>
        }
      >
        <div className="flex flex-col gap-10">
          {[1, 2].map((i) => (
            <section key={i}>
              <div className="flex items-center gap-3 mb-3">
                <div className="h-3 w-24 bg-surface-2 rounded animate-pulse" />
                <div className="h-px flex-1 bg-border" />
              </div>
              <div className="grid gap-2">
                {[1, 2, 3].map((j) => (
                  <div key={j} className="h-[70px] bg-surface-2 rounded-xl border border-border/50 animate-pulse" />
                ))}
              </div>
            </section>
          ))}
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell
      eyebrow={greeting()}
      title={dateLabel}
      action={<CompletionRing pct={pct} done={done} total={total} />}
    >
      <div className="flex flex-col gap-10">
        {grouped.map(([cat, items]) => (
          <section key={cat}>
            <div className="flex items-center gap-3 mb-3">
              <h2 className="text-[11px] uppercase tracking-[0.22em] text-foreground/40">
                {CATEGORY_LABELS[cat] ?? cat}
              </h2>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid gap-2">
              {items.map((h) => (
                <HabitRow key={h.id} habit={h} value={logsToday[h.id]} />
              ))}
            </div>
          </section>
        ))}

        {habits.length === 0 && (
          <div className="text-center text-foreground/50 py-20">
            No habits yet. Add one from{" "}
            <a href="/settings" className="underline">
              Settings
            </a>
            .
          </div>
        )}

        {/* Day note */}
        <section className="mt-2">
          <button
            onClick={() => setNoteOpen((v) => !v)}
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-foreground/40 hover:text-foreground/70 transition-colors"
          >
            <IconChevronDown
              size={14}
              className={`transition-transform ${noteOpen ? "" : "-rotate-90"}`}
            />
            Day note
          </button>
          <AnimatePresence initial={false}>
            {noteOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <textarea
                  value={note}
                  onChange={(e) => saveNote(todayKey(), e.target.value)}
                  placeholder="What's on your mind today?"
                  className="mt-3 w-full min-h-[120px] bg-surface border border-border rounded-lg p-4 text-sm text-foreground/90 placeholder:text-foreground/30 outline-none focus:border-foreground/30 transition-colors resize-none"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </PageShell>
  );
}

function CompletionRing({ pct, done, total }: { pct: number; done: number; total: number }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="relative h-24 w-24">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} stroke="var(--color-surface-2)" strokeWidth="6" fill="none" />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          stroke="var(--color-done)"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-xl text-cream leading-none">{pct}%</span>
        <span className="num text-[10px] text-foreground/40 mt-0.5">
          {done}/{total}
        </span>
      </div>
    </div>
  );
}

function HabitRow({ habit, value }: { habit: Habit; value: LogValue | undefined }) {
  const logHabit = useStore((s) => s.logHabit);
  const logs = useStore((s) => s.logs);
  const workoutActivities = useStore((s) => s.workoutActivities);
  const { current } = calculateStreak(habit, logs);
  const done = isHabitDone(habit, value);
  const cardRef = useRef<HTMLDivElement>(null);
  const [flash, setFlash] = useState(false);
  const [workoutOpen, setWorkoutOpen] = useState(false);

  const isWorkoutHabit = habit.category === "fitness" && habit.checkStyle === "boolean";
  const todayActivities = useMemo(
    () => isWorkoutHabit ? (workoutActivities[todayKey()] ?? []) : [],
    [workoutActivities, isWorkoutHabit]
  );

  const fire = (newStreak: number) => {
    setFlash(true);
    setTimeout(() => setFlash(false), 600);
    if ([7, 14, 30, 60, 100].includes(newStreak)) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: [habit.color, "#F5F3EE", "#22C55E"],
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

  const handleNumeric = (delta: number) => {
    const curr = typeof value === "number" ? value : 0;
    const next = Math.max(0, curr + delta);
    const wasDone = done;
    logHabit(todayKey(), habit.id, next);
    const nowDone = isHabitDone(habit, next);
    if (!wasDone && nowDone) fire(current + 1);
  };

  return (
    <>
      <motion.div
        ref={cardRef}
        animate={flash ? { scale: [1, 1.02, 1] } : { scale: 1 }}
        transition={{ duration: 0.4 }}
        className={[
          "group relative flex items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3.5 transition-colors",
          done ? "bg-surface-2/60" : "hover:bg-surface-2/40",
          flash ? "ring-1 ring-[var(--color-done)]/60" : "",
        ].join(" ")}
      >
        <div
          className="grid place-items-center h-10 w-10 rounded-lg shrink-0"
          style={{ backgroundColor: `${habit.color}1f`, color: habit.color }}
        >
          <HabitIcon name={habit.icon} size={20} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className={`text-[15px] ${done ? "text-cream" : "text-foreground/85"}`}>
              {habit.name}
            </h3>
            {current > 0 && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[var(--color-streak)]/10 text-[var(--color-done)] text-[11px]">
                <IconFlame size={11} stroke={2} />
                <span className="num">{current}</span>
              </span>
            )}
          </div>
          {isWorkoutHabit ? (
            <div className="text-xs text-foreground/50 mt-0.5">
              {todayActivities.length > 0
                ? `${todayActivities.length} ${todayActivities.length === 1 ? "activity" : "activities"} logged · tap to edit`
                : "Tap to log your workout"}
            </div>
          ) : habit.checkStyle === "numeric" && (
            <div className="text-xs text-foreground/50 mt-0.5">
              <span className="num">
                {typeof value === "number" ? value : 0}
              </span>{" "}
              / <span className="num">{habit.numericTarget ?? 1}</span>{" "}
              {habit.numericUnit ?? ""}
            </div>
          )}
        </div>

        {isWorkoutHabit ? (
          <button
            onClick={() => setWorkoutOpen(true)}
            aria-label="Log workout"
            className={[
              "h-8 px-3 rounded-md border-2 text-xs font-medium grid place-items-center transition-all whitespace-nowrap",
              done
                ? "bg-[var(--color-done)] border-[var(--color-done)] text-ink"
                : "border-foreground/20 hover:border-foreground/40 text-foreground/60 hover:text-cream",
            ].join(" ")}
          >
            {done ? `✓ ${todayActivities.length}` : "+ Log"}
          </button>
        ) : habit.checkStyle === "boolean" ? (
          <button
            onClick={handleToggle}
            aria-label={done ? "Mark undone" : "Mark done"}
            className={[
              "h-8 w-8 rounded-md border-2 grid place-items-center transition-all",
              done
                ? "bg-[var(--color-done)] border-[var(--color-done)] text-ink"
                : "border-foreground/20 hover:border-foreground/40",
            ].join(" ")}
          >
            {done && (
              <motion.svg
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="5 12 10 17 19 7" />
              </motion.svg>
            )}
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <button
              onClick={() => handleNumeric(-1)}
              className="h-8 w-8 rounded-md border border-border text-foreground/60 hover:text-cream hover:border-foreground/30 grid place-items-center"
              aria-label="Decrease"
            >
              <IconMinus size={14} />
            </button>
            <input
              type="number"
              value={typeof value === "number" ? value : 0}
              onChange={(e) => {
                const n = Math.max(0, Number(e.target.value) || 0);
                const wasDone = done;
                logHabit(todayKey(), habit.id, n);
                if (!wasDone && isHabitDone(habit, n)) fire(current + 1);
              }}
              className="num w-14 h-8 bg-ink border border-border rounded-md text-center text-cream text-sm outline-none focus:border-foreground/40 [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]"
            />
            <button
              onClick={() => handleNumeric(1)}
              className="h-8 w-8 rounded-md border border-border text-foreground/60 hover:text-cream hover:border-foreground/30 grid place-items-center"
              aria-label="Increase"
            >
              <IconPlus size={14} />
            </button>
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {workoutOpen && (
          <WorkoutModal
            habit={habit}
            date={todayKey()}
            onClose={() => setWorkoutOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

