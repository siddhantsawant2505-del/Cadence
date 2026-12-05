import { useMemo } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import IconHome from "@tabler/icons-react/dist/esm/icons/IconHome.mjs";
import IconCalendar from "@tabler/icons-react/dist/esm/icons/IconCalendar.mjs";
import IconChartBar from "@tabler/icons-react/dist/esm/icons/IconChartBar.mjs";
import IconTarget from "@tabler/icons-react/dist/esm/icons/IconTarget.mjs";
import IconSparkles from "@tabler/icons-react/dist/esm/icons/IconSparkles.mjs";
import IconSettings from "@tabler/icons-react/dist/esm/icons/IconSettings.mjs";
import IconFlame from "@tabler/icons-react/dist/esm/icons/IconFlame.mjs";
import { useStore, todayKey, isHabitDone } from "@/lib/store";
import { useHydrated } from "@/hooks/useHydrated";

const NAV = [
  { to: "/", label: "Home", Icon: IconHome },
  { to: "/history", label: "History", Icon: IconCalendar },
  { to: "/stats", label: "Stats", Icon: IconChartBar },
  { to: "/goals", label: "Goals", Icon: IconTarget },
  { to: "/insights", label: "Insights", Icon: IconSparkles },
  { to: "/settings", label: "Settings", Icon: IconSettings },
] as const;

export function Sidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const rawHabits = useStore((s) => s.habits);
  const logs = useStore((s) => s.logs);
  const hydrated = useHydrated();

  const habits = useMemo(() => rawHabits.filter((h) => !h.archived), [rawHabits]);
  const today = useMemo(() => logs[todayKey()] ?? {}, [logs, todayKey()]);

  const doneCount = useMemo(() => habits.filter((h) => isHabitDone(h, today[h.id])).length, [habits, today]);

  const total = habits.length;

  return (
    <>
      {/* Desktop */}
      <aside className="hidden md:flex md:flex-col w-60 shrink-0 bg-sidebar border-r border-sidebar-border h-screen sticky top-0 px-4 py-6">
        <Link to="/" className="flex items-center gap-2 px-2 mb-10">
          <span className="grid place-items-center h-8 w-8 rounded-md bg-[var(--color-streak)]/15 text-[var(--color-done)]">
            <IconFlame size={18} stroke={2} />
          </span>
          <span className="font-serif text-2xl tracking-tight text-cream">Cadence</span>
        </Link>

        <nav className="flex-1 flex flex-col gap-1">
          {NAV.map(({ to, label, Icon }) => {
            const active = path === to;
            return (
              <Link
                key={to}
                to={to}
                className={[
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent text-cream"
                    : "text-cream/60 hover:text-cream hover:bg-sidebar-accent/60",
                ].join(" ")}
              >
                <Icon size={18} stroke={1.75} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-sidebar-border pt-4 px-2">
          <div className="text-[10px] uppercase tracking-[0.18em] text-cream/40">Today</div>
          {hydrated ? (
            <div className="mt-1 flex items-baseline gap-1">
              <span className="num text-2xl text-cream">{doneCount}</span>
              <span className="num text-sm text-cream/40">/ {total}</span>
              <span className="ml-2 text-xs text-cream/50">completed</span>
            </div>
          ) : (
            <div className="mt-2.5 h-6 w-24 bg-sidebar-accent/60 rounded animate-pulse" />
          )}
        </div>
      </aside>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-sidebar border-t border-sidebar-border px-2 py-2 grid grid-cols-6 gap-1">
        {NAV.map(({ to, label, Icon }) => {
          const active = path === to;
          return (
            <Link
              key={to}
              to={to}
              className={[
                "flex flex-col items-center justify-center gap-1 py-1 rounded-md text-[10px]",
                active ? "text-cream" : "text-cream/50",
              ].join(" ")}
            >
              <Icon size={20} stroke={1.75} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}