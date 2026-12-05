import { useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import IconX from "@tabler/icons-react/dist/esm/icons/IconX.mjs";
import IconPlus from "@tabler/icons-react/dist/esm/icons/IconPlus.mjs";
import IconTrash from "@tabler/icons-react/dist/esm/icons/IconTrash.mjs";
import IconRun from "@tabler/icons-react/dist/esm/icons/IconRun.mjs";
import IconBarbell from "@tabler/icons-react/dist/esm/icons/IconBarbell.mjs";
import IconBike from "@tabler/icons-react/dist/esm/icons/IconBike.mjs";
import IconSwimming from "@tabler/icons-react/dist/esm/icons/IconSwimming.mjs";
import IconMountain from "@tabler/icons-react/dist/esm/icons/IconMountain.mjs";
import IconTrophy from "@tabler/icons-react/dist/esm/icons/IconTrophy.mjs";
import IconYoga from "@tabler/icons-react/dist/esm/icons/IconYoga.mjs";
import IconWalk from "@tabler/icons-react/dist/esm/icons/IconWalk.mjs";
import IconFlame from "@tabler/icons-react/dist/esm/icons/IconFlame.mjs";
import { useStore, todayKey } from "@/lib/store";
import type { Habit } from "@/types";

const QUICK_ACTIVITIES = [
  { name: "Running", icon: IconRun, defaultDuration: 30, unit: "min" },
  { name: "Gym session", icon: IconBarbell, defaultDuration: 60, unit: "min" },
  { name: "Cycling", icon: IconBike, defaultDuration: 45, unit: "min" },
  { name: "Swimming", icon: IconSwimming, defaultDuration: 30, unit: "min" },
  { name: "Hiking", icon: IconMountain, defaultDuration: 60, unit: "min" },
  { name: "Sport", icon: IconTrophy, defaultDuration: 60, unit: "min" },
  { name: "Yoga", icon: IconYoga, defaultDuration: 30, unit: "min" },
  { name: "Walking", icon: IconWalk, defaultDuration: 30, unit: "min" },
  { name: "HIIT", icon: IconFlame, defaultDuration: 20, unit: "min" },
];

interface WorkoutModalProps {
  habit: Habit;
  date: string;
  onClose: () => void;
}

export function WorkoutModal({ habit, date, onClose }: WorkoutModalProps) {
  const workoutActivities = useStore((s) => s.workoutActivities);
  const addWorkoutActivity = useStore((s) => s.addWorkoutActivity);
  const removeWorkoutActivity = useStore((s) => s.removeWorkoutActivity);

  const activities = useMemo(
    () => workoutActivities[date] ?? [],
    [workoutActivities, date]
  );

  const [customName, setCustomName] = useState("");
  const [customDuration, setCustomDuration] = useState<number | "">(30);
  const [customUnit, setCustomUnit] = useState("min");
  const [tab, setTab] = useState<"quick" | "custom">("quick");
  const inputRef = useRef<HTMLInputElement>(null);

  const totalMinutes = useMemo(() => {
    return activities.reduce((sum, a) => {
      if (a.unit === "min" && typeof a.duration === "number") return sum + a.duration;
      return sum;
    }, 0);
  }, [activities]);

  const handleQuickAdd = (activity: (typeof QUICK_ACTIVITIES)[0]) => {
    addWorkoutActivity(date, habit.id, {
      name: activity.name,
      duration: activity.defaultDuration,
      unit: activity.unit,
    });
  };

  const handleCustomAdd = () => {
    if (!customName.trim()) {
      inputRef.current?.focus();
      return;
    }
    addWorkoutActivity(date, habit.id, {
      name: customName.trim(),
      duration: customDuration === "" ? undefined : Number(customDuration),
      unit: customDuration !== "" ? customUnit : undefined,
    });
    setCustomName("");
    setCustomDuration(30);
    setCustomUnit("min");
  };

  const done = activities.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm grid place-items-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div
          className="relative px-6 pt-6 pb-5"
          style={{ borderBottom: `1px solid rgba(255,255,255,0.07)` }}
        >
          <div
            className="absolute inset-0 opacity-5"
            style={{ background: `linear-gradient(135deg, ${habit.color}, transparent)` }}
          />
          <div className="relative flex items-start justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-1">
                Workout Log — Today
              </div>
              <h2 className="font-serif text-2xl text-cream leading-tight">{habit.name}</h2>
              {done && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1.5 flex items-center gap-2"
                >
                  <span
                    className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium"
                    style={{ backgroundColor: `${habit.color}22`, color: habit.color }}
                  >
                    ✓ Completed · {activities.length} {activities.length === 1 ? "activity" : "activities"}
                    {totalMinutes > 0 && ` · ${totalMinutes} min`}
                  </span>
                </motion.div>
              )}
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 grid place-items-center rounded-lg hover:bg-surface-2 text-foreground/50 hover:text-cream transition-colors shrink-0 mt-0.5"
            >
              <IconX size={16} />
            </button>
          </div>
        </div>

        {/* Logged activities */}
        <AnimatePresence mode="popLayout">
          {activities.length > 0 && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-6 pt-4 pb-2 flex flex-col gap-2 max-h-[180px] overflow-y-auto scrollbar-thin">
                {activities.map((activity) => (
                  <motion.div
                    key={activity.id}
                    layout
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg bg-surface-2/60 group"
                  >
                    <div
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: habit.color }}
                    />
                    <span className="flex-1 text-sm text-cream truncate">{activity.name}</span>
                    {activity.duration && (
                      <span className="num text-xs text-foreground/40 shrink-0">
                        {activity.duration} {activity.unit}
                      </span>
                    )}
                    <button
                      onClick={() => removeWorkoutActivity(date, habit.id, activity.id)}
                      className="opacity-0 group-hover:opacity-100 h-6 w-6 grid place-items-center rounded-md text-foreground/40 hover:text-[var(--color-missed)] hover:bg-[var(--color-missed)]/10 transition-all"
                      aria-label="Remove activity"
                    >
                      <IconTrash size={13} />
                    </button>
                  </motion.div>
                ))}
              </div>
              <div className="mx-6 mb-3 mt-1 h-px bg-border" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tab selector */}
        <div className="px-6 pt-3 flex gap-2">
          <button
            onClick={() => setTab("quick")}
            className={`flex-1 h-8 rounded-md text-xs font-medium transition-colors ${
              tab === "quick"
                ? "bg-surface-2 text-cream"
                : "text-foreground/50 hover:text-cream"
            }`}
          >
            Quick add
          </button>
          <button
            onClick={() => setTab("custom")}
            className={`flex-1 h-8 rounded-md text-xs font-medium transition-colors ${
              tab === "custom"
                ? "bg-surface-2 text-cream"
                : "text-foreground/50 hover:text-cream"
            }`}
          >
            Custom
          </button>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 pt-3">
          <AnimatePresence mode="wait">
            {tab === "quick" ? (
              <motion.div
                key="quick"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-3 gap-2"
              >
                {QUICK_ACTIVITIES.map((activity) => {
                  const Icon = activity.icon;
                  const alreadyAdded = activities.some((a) => a.name === activity.name);
                  return (
                    <button
                      key={activity.name}
                      onClick={() => handleQuickAdd(activity)}
                      className={[
                        "flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition-all cursor-pointer",
                        alreadyAdded
                          ? "border-opacity-50 opacity-60"
                          : "border-border bg-surface hover:bg-surface-2 hover:border-foreground/20 hover:scale-[1.03]",
                      ].join(" ")}
                      style={alreadyAdded ? { borderColor: `${habit.color}50`, backgroundColor: `${habit.color}0d` } : {}}
                    >
                      <Icon size={20} stroke={1.6} className="text-foreground/60" style={alreadyAdded ? { color: habit.color } : {}} />
                      <span className="text-[11px] text-foreground/70 leading-tight">{activity.name}</span>
                      <span className="num text-[10px] text-foreground/30">
                        {activity.defaultDuration} {activity.unit}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key="custom"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-3"
              >
                <div>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-foreground/40 mb-1.5">
                    Activity name
                  </div>
                  <input
                    ref={inputRef}
                    autoFocus
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCustomAdd()}
                    placeholder="e.g. Rock climbing, Football…"
                    className="w-full h-10 px-3 bg-ink border border-border rounded-lg text-cream text-sm placeholder:text-foreground/25 outline-none focus:border-foreground/40 transition-colors"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-foreground/40 mb-1.5">
                      Duration
                    </div>
                    <input
                      type="number"
                      min={1}
                      value={customDuration}
                      onChange={(e) => setCustomDuration(e.target.value === "" ? "" : Math.max(1, Number(e.target.value)))}
                      placeholder="optional"
                      className="num w-full h-10 px-3 bg-ink border border-border rounded-lg text-cream text-sm placeholder:text-foreground/25 outline-none focus:border-foreground/40 [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield] transition-colors"
                    />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-foreground/40 mb-1.5">
                      Unit
                    </div>
                    <select
                      value={customUnit}
                      onChange={(e) => setCustomUnit(e.target.value)}
                      className="w-full h-10 px-3 bg-ink border border-border rounded-lg text-cream text-sm outline-none focus:border-foreground/40 transition-colors"
                    >
                      <option value="min">minutes</option>
                      <option value="hr">hours</option>
                      <option value="km">km</option>
                      <option value="mi">miles</option>
                      <option value="sets">sets</option>
                    </select>
                  </div>
                </div>
                <button
                  onClick={handleCustomAdd}
                  className="w-full h-10 rounded-lg flex items-center justify-center gap-2 text-sm font-medium text-ink transition-opacity hover:opacity-90"
                  style={{ backgroundColor: habit.color }}
                >
                  <IconPlus size={16} />
                  Add activity
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
