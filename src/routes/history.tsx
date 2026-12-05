import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  addMonths,
  endOfMonth,
  format,
  isFuture,
  isSameDay,
  startOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
} from "date-fns";
import IconChevronLeft from "@tabler/icons-react/dist/esm/icons/IconChevronLeft.mjs";
import IconChevronRight from "@tabler/icons-react/dist/esm/icons/IconChevronRight.mjs";
import IconX from "@tabler/icons-react/dist/esm/icons/IconX.mjs";
import IconPlus from "@tabler/icons-react/dist/esm/icons/IconPlus.mjs";
import IconMinus from "@tabler/icons-react/dist/esm/icons/IconMinus.mjs";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { useStore, todayKey, isHabitDone } from "@/lib/store";
import { HabitIcon } from "@/components/HabitIcon";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — Cadence" },
      { name: "description", content: "Every day so far, at a glance." },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const [openDate, setOpenDate] = useState<string | null>(null);

  const rawHabits = useStore((s) => s.habits);
  const habits = useMemo(() => rawHabits.filter((h) => !h.archived), [rawHabits]);
  const logs = useStore((s) => s.logs);
  const notes = useStore((s) => s.notes);

  const cells = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
    const days: Date[] = [];
    for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);
    return days;
  }, [cursor]);

  const dayState = (d: Date) => {
    if (isFuture(d) && !isSameDay(d, new Date())) return "future";
    const k = todayKey(d);
    const log = logs[k] ?? {};
    const total = habits.length;
    if (total === 0) return "empty";
    const done = habits.filter((h) => isHabitDone(h, log[h.id])).length;
    if (done === 0) return "missed";
    if (done === total) return "full";
    return "partial";
  };

  const stateClass: Record<string, string> = {
    full: "bg-[var(--color-done)] text-ink",
    partial: "bg-[var(--color-goal)]/80 text-ink",
    missed: "bg-[var(--color-missed)]/30 text-foreground/80",
    empty: "bg-surface-2 text-foreground/40",
    future: "bg-surface text-foreground/20",
  };

  return (
    <PageShell
      title={format(cursor, "MMMM yyyy")}
      eyebrow="History"
      action={
        <div className="flex items-center gap-1">
          <button
            onClick={() => setCursor((c) => addMonths(c, -1))}
            className="h-9 w-9 rounded-md border border-border hover:bg-surface grid place-items-center"
          >
            <IconChevronLeft size={16} />
          </button>
          <button
            onClick={() => setCursor(startOfMonth(new Date()))}
            className="px-3 h-9 rounded-md border border-border text-sm hover:bg-surface"
          >
            Today
          </button>
          <button
            onClick={() => setCursor((c) => addMonths(c, 1))}
            className="h-9 w-9 rounded-md border border-border hover:bg-surface grid place-items-center"
          >
            <IconChevronRight size={16} />
          </button>
        </div>
      }
    >
      <div className="rounded-2xl border border-border bg-surface p-5 md:p-6">
        <div className="grid grid-cols-7 gap-2 text-[10px] uppercase tracking-[0.18em] text-foreground/40 mb-3">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d} className="text-center">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {cells.map((d) => {
            const inMonth = d.getMonth() === cursor.getMonth();
            const st = dayState(d);
            const isToday = isSameDay(d, new Date());
            return (
              <button
                key={d.toISOString()}
                onClick={() => setOpenDate(todayKey(d))}
                className={[
                  "aspect-square rounded-lg flex flex-col items-center justify-center text-xs transition-transform hover:scale-[1.03]",
                  stateClass[st],
                  !inMonth ? "opacity-30" : "",
                  isToday ? "ring-2 ring-cream/60" : "",
                ].join(" ")}
              >
                <span className="num text-sm font-medium">{d.getDate()}</span>
              </button>
            );
          })}
        </div>
        <Legend />
      </div>

      <AnimatePresence>
        {openDate && (
          <DayDetailModal date={openDate} onClose={() => setOpenDate(null)} />
        )}
      </AnimatePresence>
    </PageShell>
  );
}

function Legend() {
  const items = [
    { c: "bg-[var(--color-done)]", l: "All done" },
    { c: "bg-[var(--color-goal)]/80", l: "Partial" },
    { c: "bg-[var(--color-missed)]/30", l: "Missed" },
    { c: "bg-surface-2", l: "Not logged" },
  ];
  return (
    <div className="mt-6 flex flex-wrap gap-4 text-xs text-foreground/50">
      {items.map((i) => (
        <div key={i.l} className="flex items-center gap-2">
          <span className={`h-3 w-3 rounded ${i.c}`} />
          {i.l}
        </div>
      ))}
    </div>
  );
}

function DayDetailModal({ date, onClose }: { date: string; onClose: () => void }) {
  const habits = useStore((s) => s.habits.filter((h) => !h.archived));
  const logs = useStore((s) => s.logs);
  const notes = useStore((s) => s.notes);
  const logHabit = useStore((s) => s.logHabit);
  const saveNote = useStore((s) => s.saveNote);

  const log = logs[date] ?? {};
  const note = notes[date] ?? "";
  const d = new Date(date + "T00:00:00");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm grid place-items-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-surface border border-border rounded-2xl p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between mb-5">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-foreground/40">
              {format(d, "EEEE")}
            </div>
            <h2 className="font-serif text-3xl text-cream leading-tight mt-1">
              {format(d, "MMMM d")}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 grid place-items-center rounded-md hover:bg-surface-2 text-foreground/60"
          >
            <IconX size={16} />
          </button>
        </div>
        <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
          {habits.map((h) => {
            const v = log[h.id];
            const done = isHabitDone(h, v);

            const handleNumeric = (delta: number) => {
              const curr = typeof v === "number" ? v : 0;
              const next = Math.max(0, curr + delta);
              logHabit(date, h.id, next);
            };

            return (
              <div
                key={h.id}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-surface-2/60"
              >
                <div
                  className="h-8 w-8 rounded-md grid place-items-center shrink-0"
                  style={{ backgroundColor: `${h.color}1f`, color: h.color }}
                >
                  <HabitIcon name={h.icon} size={16} />
                </div>
                <div className="flex-1 text-sm truncate">{h.name}</div>
                <div className="flex items-center gap-2">
                  {h.checkStyle === "boolean" ? (
                    <button
                      onClick={() => logHabit(date, h.id, !done)}
                      aria-label={done ? "Mark undone" : "Mark done"}
                      className={[
                        "h-7 w-7 rounded-md border grid place-items-center transition-all cursor-pointer",
                        done
                          ? "bg-[var(--color-done)] border-[var(--color-done)] text-ink"
                          : "border-foreground/20 hover:border-foreground/40 text-transparent",
                      ].join(" ")}
                    >
                      {done && (
                        <svg
                          viewBox="0 0 24 24"
                          width="14"
                          height="14"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="5 12 10 17 19 7" />
                        </svg>
                      )}
                    </button>
                  ) : (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleNumeric(-1)}
                        className="h-7 w-7 rounded-md border border-border text-foreground/60 hover:text-cream hover:border-foreground/30 grid place-items-center cursor-pointer"
                        aria-label="Decrease"
                      >
                        <IconMinus size={12} />
                      </button>
                      <input
                        type="number"
                        value={typeof v === "number" ? v : 0}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          logHabit(date, h.id, val);
                        }}
                        className="num w-11 h-7 bg-ink border border-border rounded-md text-center text-cream text-xs outline-none focus:border-foreground/40 [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]"
                      />
                      <button
                        onClick={() => handleNumeric(1)}
                        className="h-7 w-7 rounded-md border border-border text-foreground/60 hover:text-cream hover:border-foreground/30 grid place-items-center cursor-pointer"
                        aria-label="Increase"
                      >
                        <IconPlus size={12} />
                      </button>
                      <span className="text-xs text-foreground/35 ml-1">
                        / {h.numericTarget ?? 1}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-5 border-t border-border pt-4">
          <div className="text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-2">
            Day note
          </div>
          <textarea
            value={note}
            onChange={(e) => saveNote(date, e.target.value)}
            placeholder="Write a reflection or daily note..."
            className="w-full min-h-[90px] bg-surface-2/40 border border-border rounded-lg p-3 text-sm text-foreground/90 placeholder:text-foreground/30 outline-none focus:border-foreground/30 transition-colors resize-none"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}