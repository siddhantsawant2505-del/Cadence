import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { useRouterState, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, Outlet, createFileRoute, lazyRouteComponent, createRouter } from "@tanstack/react-router";
import { jsxs, Fragment, jsx } from "react/jsx-runtime";
import { useState, useEffect, useMemo } from "react";
import { IconFlame, IconHome, IconCalendar, IconChartBar, IconTarget, IconSparkles, IconSettings } from "@tabler/icons-react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
const appCss = "/assets/styles-B74X_3Zp.css";
function reportLovableError(error, context = {}) {
  if (typeof window === "undefined") return;
  window.__lovableEvents?.captureException?.(
    error,
    {
      source: "react_error_boundary",
      route: window.location.pathname,
      ...context
    },
    {
      mechanism: "react_error_boundary",
      handled: false,
      severity: "error"
    }
  );
}
const DEFAULT_HABITS = [
  {
    id: "seed-workout",
    name: "Workout",
    category: "fitness",
    checkStyle: "boolean",
    weeklyGoal: 5,
    color: "#22C55E",
    icon: "barbell",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    order: 0,
    archived: false
  },
  {
    id: "seed-dsa",
    name: "DSA practice",
    category: "coding",
    checkStyle: "numeric",
    numericTarget: 3,
    numericUnit: "problems",
    weeklyGoal: 6,
    color: "#6366F1",
    icon: "code",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    order: 1,
    archived: false
  },
  {
    id: "seed-reading",
    name: "Reading",
    category: "reading",
    checkStyle: "numeric",
    numericTarget: 30,
    numericUnit: "minutes",
    weeklyGoal: 7,
    color: "#F59E0B",
    icon: "book",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    order: 2,
    archived: false
  },
  {
    id: "seed-diet",
    name: "Clean eating",
    category: "diet",
    checkStyle: "boolean",
    weeklyGoal: 6,
    color: "#EF4444",
    icon: "salad",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    order: 3,
    archived: false
  },
  {
    id: "seed-sleep",
    name: "Sleep 8hrs",
    category: "sleep",
    checkStyle: "boolean",
    weeklyGoal: 7,
    color: "#3B82F6",
    icon: "moon",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    order: 4,
    archived: false
  },
  {
    id: "seed-projects",
    name: "Project work",
    category: "projects",
    checkStyle: "numeric",
    numericTarget: 60,
    numericUnit: "minutes",
    weeklyGoal: 5,
    color: "#8B5CF6",
    icon: "briefcase",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    order: 5,
    archived: false
  }
];
const CATEGORY_LABELS = {
  fitness: "Fitness",
  coding: "Coding",
  reading: "Reading",
  diet: "Diet",
  sleep: "Sleep",
  projects: "Projects",
  custom: "Other"
};
const COLOR_SWATCHES = [
  "#22C55E",
  "#16A34A",
  "#3B82F6",
  "#6366F1",
  "#8B5CF6",
  "#F59E0B",
  "#EF4444",
  "#EC4899",
  "#14B8A6",
  "#F97316"
];
const ICON_OPTIONS = [
  "barbell",
  "code",
  "book",
  "salad",
  "moon",
  "briefcase",
  "run",
  "brain",
  "coffee",
  "music",
  "pencil",
  "heart",
  "droplet",
  "leaf",
  "sun",
  "target",
  "flame",
  "yoga",
  "bike",
  "walk"
];
const initialState = {
  habits: DEFAULT_HABITS,
  logs: {},
  notes: {},
  workoutActivities: {},
  theme: "obsidian"
};
const useStore = create()(
  persist(
    (set) => ({
      ...initialState,
      logHabit: (date, habitId, value) => set((s) => {
        const day = { ...s.logs[date] ?? {} };
        if (value === false || value === 0) {
          delete day[habitId];
        } else {
          day[habitId] = value;
        }
        return { logs: { ...s.logs, [date]: day } };
      }),
      saveNote: (date, note) => set((s) => {
        const notes = { ...s.notes };
        if (note.trim() === "") delete notes[date];
        else notes[date] = note;
        return { notes };
      }),
      addHabit: (habit) => set((s) => ({
        habits: [
          ...s.habits,
          {
            ...habit,
            id: crypto.randomUUID(),
            createdAt: (/* @__PURE__ */ new Date()).toISOString(),
            order: s.habits.length,
            archived: false
          }
        ]
      })),
      updateHabit: (id, patch) => set((s) => ({
        habits: s.habits.map((h) => h.id === id ? { ...h, ...patch } : h)
      })),
      deleteHabit: (id) => set((s) => {
        const logs = {};
        for (const [d, day] of Object.entries(s.logs)) {
          const copy = { ...day };
          delete copy[id];
          logs[d] = copy;
        }
        return {
          habits: s.habits.filter((h) => h.id !== id),
          logs
        };
      }),
      archiveHabit: (id, archived) => set((s) => ({
        habits: s.habits.map((h) => h.id === id ? { ...h, archived } : h)
      })),
      reorderHabits: (orderedIds) => set((s) => {
        const map = new Map(s.habits.map((h) => [h.id, h]));
        const reordered = orderedIds.map((id, i) => {
          const h = map.get(id);
          return h ? { ...h, order: i } : null;
        }).filter((h) => h !== null);
        const missing = s.habits.filter((h) => !orderedIds.includes(h.id));
        return { habits: [...reordered, ...missing] };
      }),
      resetAll: () => set(() => ({ ...initialState, habits: DEFAULT_HABITS })),
      importState: (state) => set(() => ({ ...state, theme: state.theme ?? "obsidian" })),
      setTheme: (theme) => set(() => ({ theme })),
      addWorkoutActivity: (date, habitId, activity) => set((s) => {
        const dayActivities = [...s.workoutActivities[date] ?? []];
        const newActivity = { ...activity, id: crypto.randomUUID() };
        dayActivities.push(newActivity);
        const day = { ...s.logs[date] ?? {}, [habitId]: true };
        return {
          workoutActivities: { ...s.workoutActivities, [date]: dayActivities },
          logs: { ...s.logs, [date]: day }
        };
      }),
      removeWorkoutActivity: (date, habitId, activityId) => set((s) => {
        const dayActivities = (s.workoutActivities[date] ?? []).filter((a) => a.id !== activityId);
        const logs = { ...s.logs };
        if (dayActivities.length === 0) {
          const day = { ...s.logs[date] ?? {} };
          delete day[habitId];
          logs[date] = day;
        }
        return {
          workoutActivities: { ...s.workoutActivities, [date]: dayActivities },
          logs
        };
      })
    }),
    {
      name: "Cadence-storage",
      version: 1
    }
  )
);
const todayKey = (d = /* @__PURE__ */ new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
const isHabitDone = (habit, value) => {
  if (value === void 0) return false;
  if (habit.checkStyle === "boolean") return value === true;
  const target = habit.numericTarget ?? 1;
  return typeof value === "number" && value >= target;
};
function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  return hydrated;
}
const NAV = [
  { to: "/", label: "Home", Icon: IconHome },
  { to: "/history", label: "History", Icon: IconCalendar },
  { to: "/stats", label: "Stats", Icon: IconChartBar },
  { to: "/goals", label: "Goals", Icon: IconTarget },
  { to: "/insights", label: "Insights", Icon: IconSparkles },
  { to: "/settings", label: "Settings", Icon: IconSettings }
];
function Sidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const rawHabits = useStore((s) => s.habits);
  const logs = useStore((s) => s.logs);
  const hydrated = useHydrated();
  const habits = useMemo(() => rawHabits.filter((h) => !h.archived), [rawHabits]);
  const today = useMemo(() => logs[todayKey()] ?? {}, [logs, todayKey()]);
  const doneCount = useMemo(() => habits.filter((h) => isHabitDone(h, today[h.id])).length, [habits, today]);
  const total = habits.length;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("aside", { className: "hidden md:flex md:flex-col w-60 shrink-0 bg-sidebar border-r border-sidebar-border h-screen sticky top-0 px-4 py-6", children: [
      /* @__PURE__ */ jsxs(Link, { to: "/", className: "flex items-center gap-2 px-2 mb-10", children: [
        /* @__PURE__ */ jsx("span", { className: "grid place-items-center h-8 w-8 rounded-md bg-[var(--color-streak)]/15 text-[var(--color-done)]", children: /* @__PURE__ */ jsx(IconFlame, { size: 18, stroke: 2 }) }),
        /* @__PURE__ */ jsx("span", { className: "font-serif text-2xl tracking-tight text-cream", children: "Cadence" })
      ] }),
      /* @__PURE__ */ jsx("nav", { className: "flex-1 flex flex-col gap-1", children: NAV.map(({ to, label, Icon }) => {
        const active = path === to;
        return /* @__PURE__ */ jsxs(
          Link,
          {
            to,
            className: [
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
              active ? "bg-sidebar-accent text-cream" : "text-cream/60 hover:text-cream hover:bg-sidebar-accent/60"
            ].join(" "),
            children: [
              /* @__PURE__ */ jsx(Icon, { size: 18, stroke: 1.75 }),
              /* @__PURE__ */ jsx("span", { children: label })
            ]
          },
          to
        );
      }) }),
      /* @__PURE__ */ jsxs("div", { className: "mt-6 border-t border-sidebar-border pt-4 px-2", children: [
        /* @__PURE__ */ jsx("div", { className: "text-[10px] uppercase tracking-[0.18em] text-cream/40", children: "Today" }),
        hydrated ? /* @__PURE__ */ jsxs("div", { className: "mt-1 flex items-baseline gap-1", children: [
          /* @__PURE__ */ jsx("span", { className: "num text-2xl text-cream", children: doneCount }),
          /* @__PURE__ */ jsxs("span", { className: "num text-sm text-cream/40", children: [
            "/ ",
            total
          ] }),
          /* @__PURE__ */ jsx("span", { className: "ml-2 text-xs text-cream/50", children: "completed" })
        ] }) : /* @__PURE__ */ jsx("div", { className: "mt-2.5 h-6 w-24 bg-sidebar-accent/60 rounded animate-pulse" })
      ] })
    ] }),
    /* @__PURE__ */ jsx("nav", { className: "md:hidden fixed bottom-0 inset-x-0 z-40 bg-sidebar border-t border-sidebar-border px-2 py-2 grid grid-cols-6 gap-1", children: NAV.map(({ to, label, Icon }) => {
      const active = path === to;
      return /* @__PURE__ */ jsxs(
        Link,
        {
          to,
          className: [
            "flex flex-col items-center justify-center gap-1 py-1 rounded-md text-[10px]",
            active ? "text-cream" : "text-cream/50"
          ].join(" "),
          children: [
            /* @__PURE__ */ jsx(Icon, { size: 20, stroke: 1.75 }),
            /* @__PURE__ */ jsx("span", { children: label })
          ]
        },
        to
      );
    }) })
  ] });
}
function NotFoundComponent() {
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsx("h1", { className: "text-7xl font-bold text-foreground", children: "404" }),
    /* @__PURE__ */ jsx("h2", { className: "mt-4 text-xl font-semibold text-foreground", children: "Page not found" }),
    /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "The page you're looking for doesn't exist or has been moved." }),
    /* @__PURE__ */ jsx("div", { className: "mt-6", children: /* @__PURE__ */ jsx(
      Link,
      {
        to: "/",
        className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
        children: "Go home"
      }
    ) })
  ] }) });
}
function ErrorComponent({ error, reset }) {
  console.error(error);
  const router2 = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsx("h1", { className: "text-xl font-semibold tracking-tight text-foreground", children: "This page didn't load" }),
    /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "Something went wrong on our end. You can try refreshing or head back home." }),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 flex flex-wrap justify-center gap-2", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => {
            router2.invalidate();
            reset();
          },
          className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
          children: "Try again"
        }
      ),
      /* @__PURE__ */ jsx(
        "a",
        {
          href: "/",
          className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
          children: "Go home"
        }
      )
    ] })
  ] }) });
}
const Route$6 = createRootRouteWithContext()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Cadence — your daily ritual, tracked" },
      { name: "description", content: "A calm, premium habit tracker for the chapter ahead. Track fitness, coding, reading, diet, sleep and projects." },
      { property: "og:title", content: "Cadence" },
      { property: "og:description", content: "A calm, premium habit tracker for the chapter ahead." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap"
      }
    ]
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent
});
function RootShell({ children }) {
  return /* @__PURE__ */ jsxs("html", { lang: "en", children: [
    /* @__PURE__ */ jsxs("head", { children: [
      /* @__PURE__ */ jsx(HeadContent, {}),
      /* @__PURE__ */ jsx(
        "script",
        {
          dangerouslySetInnerHTML: {
            __html: `
              try {
                var stored = localStorage.getItem('Cadence-storage');
                if (stored) {
                  var parsed = JSON.parse(stored);
                  if (parsed && parsed.state && parsed.state.theme) {
                    document.documentElement.className = 'theme-' + parsed.state.theme;
                  }
                }
              } catch (e) {}
            `
          }
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("body", { children: [
      children,
      /* @__PURE__ */ jsx(Scripts, {})
    ] })
  ] });
}
function RootComponent() {
  const { queryClient } = Route$6.useRouteContext();
  return /* @__PURE__ */ jsx(QueryClientProvider, { client: queryClient, children: /* @__PURE__ */ jsx(AppLayout, {}) });
}
function AppLayout() {
  const theme = useStore((s) => s.theme ?? "obsidian");
  useEffect(() => {
    document.documentElement.className = `theme-${theme}`;
  }, [theme]);
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen flex flex-col md:flex-row bg-background text-foreground", children: [
    /* @__PURE__ */ jsx(Sidebar, {}),
    /* @__PURE__ */ jsx("main", { className: "flex-1 min-w-0 pb-24 md:pb-0", children: /* @__PURE__ */ jsx(Outlet, {}) })
  ] });
}
const $$splitComponentImporter$5 = () => import("./stats-Cf03Crw4.js");
const Route$5 = createFileRoute("/stats")({
  head: () => ({
    meta: [{
      title: "Stats — Cadence"
    }, {
      name: "description",
      content: "Heatmaps, streaks, and weekly trends."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
const $$splitComponentImporter$4 = () => import("./settings-Nc4GNyhF.js");
const Route$4 = createFileRoute("/settings")({
  head: () => ({
    meta: [{
      title: "Settings — Cadence"
    }, {
      name: "description",
      content: "Manage habits, import or export your data."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
const $$splitComponentImporter$3 = () => import("./insights-D8IjyHOR.js");
const Route$3 = createFileRoute("/insights")({
  head: () => ({
    meta: [{
      title: "Insights — Cadence"
    }, {
      name: "description",
      content: "Honest patterns from your daily logs."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
const $$splitComponentImporter$2 = () => import("./history-Btn9wNnm.js");
const Route$2 = createFileRoute("/history")({
  head: () => ({
    meta: [{
      title: "History — Cadence"
    }, {
      name: "description",
      content: "Every day so far, at a glance."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
const $$splitComponentImporter$1 = () => import("./goals-LQDSdL-1.js");
const Route$1 = createFileRoute("/goals")({
  head: () => ({
    meta: [{
      title: "Goals — Cadence"
    }, {
      name: "description",
      content: "Weekly targets and momentum."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
const $$splitComponentImporter = () => import("./index-C37a5CLB.js");
const Route = createFileRoute("/")({
  head: () => ({
    meta: [{
      title: "Today — Cadence"
    }, {
      name: "description",
      content: "Your habits for today. Log, reflect, and keep your streak alive."
    }, {
      property: "og:title",
      content: "Today — Cadence"
    }, {
      property: "og:description",
      content: "Your habits for today."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter, "component")
});
const StatsRoute = Route$5.update({
  id: "/stats",
  path: "/stats",
  getParentRoute: () => Route$6
});
const SettingsRoute = Route$4.update({
  id: "/settings",
  path: "/settings",
  getParentRoute: () => Route$6
});
const InsightsRoute = Route$3.update({
  id: "/insights",
  path: "/insights",
  getParentRoute: () => Route$6
});
const HistoryRoute = Route$2.update({
  id: "/history",
  path: "/history",
  getParentRoute: () => Route$6
});
const GoalsRoute = Route$1.update({
  id: "/goals",
  path: "/goals",
  getParentRoute: () => Route$6
});
const IndexRoute = Route.update({
  id: "/",
  path: "/",
  getParentRoute: () => Route$6
});
const rootRouteChildren = {
  IndexRoute,
  GoalsRoute,
  HistoryRoute,
  InsightsRoute,
  SettingsRoute,
  StatsRoute
};
const routeTree = Route$6._addFileChildren(rootRouteChildren)._addFileTypes();
const getRouter = () => {
  const queryClient = new QueryClient();
  const router2 = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0
  });
  return router2;
};
const router = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  getRouter
}, Symbol.toStringTag, { value: "Module" }));
export {
  CATEGORY_LABELS as C,
  ICON_OPTIONS as I,
  COLOR_SWATCHES as a,
  useStore as b,
  isHabitDone as i,
  router as r,
  todayKey as t,
  useHydrated as u
};
