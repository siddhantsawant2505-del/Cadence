# ✦ Cadence

> A premium, high-fidelity habit tracking and momentum engine built for focus. Designed with a **"paper-planner-meets-data-dashboard"** aesthetic, Cadence runs dark-by-default, emphasizing tactile typography and elegant visual metrics.

---

## 🎨 Design Philosophy
* **Tactile Minimalism**: Emphasizes a raw, high-contrast palette of pitch ink, dark paper surfaces, warm cream accents, and vivid functional colors.
* **Typographic Focus**: Headings use the classical serifs of **DM Serif Display**, body copy flows in clean **Geist Sans**, and all statistical indices render in **Geist Mono** with strict tabular alignment.
* **Fluid Feedback**: Built with subtle page-load translations and micro-animations via **Framer Motion**, including celebratory particle physics from **Canvas Confetti** on streak milestones.

---

## 🚀 Key Features

* **📅 Today's Dashboard (`/`)**: A clean interface for logging habits. Includes intuitive boolean checkboxes and numeric input controls, real-time completion rings, and collapsible daily note-taking.
* **🎯 Weekly Goals (`/goals`)**: A progress center tracking target completion days per week. Computes live pacing alerts (e.g., *Crushed*, *On track*, *Behind*) and displays a 4-week consistency timeline.
* **📊 Analytics Center (`/stats`)**: Detailed breakdown of completion rates, featuring interactive heatmaps (Year-at-a-Glance) and Recharts-powered 8-week comparative bar graphs.
* **💡 Smart Insights (`/insights`)**: A local analytic generator that scans logs for trends, streaks, and correlations, outputting readable, contextual insights.
* **📜 Interactive History (`/history`)**: A monthly calendar showing full log breakdowns, notes, and metrics for past dates with modal overlays.
* **⚙️ Data Controller (`/settings`)**: Interface to manage, create, archive, reorder, and color-code habits. Features complete JSON import/export and state resetting.

---

## 🛠️ Technology Stack

Cadence is built using a modern, performant, and type-safe front-end architecture:

* **Framework**: [TanStack Start](https://tanstack.com/router/v1/docs/start/overview) (File-based routing with full TypeScript safety)
* **Bundler**: [Vite](https://vitejs.dev/) with [@lovable.dev/vite-tanstack-config](https://lovable.dev)
* **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (Featuring inline theme configuration and modern CSS nesting)
* **State Management**: [Zustand](https://github.com/pmndrs/zustand) (With persistent LocalStorage middleware)
* **Animations**: [Framer Motion](https://www.framer.com/motion/) & [tw-animate-css](https://github.com/sandiprasad/tw-animate-css)
* **Charts & Analytics**: [Recharts](https://recharts.org/) & [date-fns](https://date-fns.org/)
* **Icons**: [Tabler Icons React](https://tabler.io/icons) & [Lucide React](https://lucide.dev)

---

## 📂 Directory Layout

```
Cadence/
├── src/
│   ├── components/
│   │   ├── layout/       # PageShell and Sidebar navigation components
│   │   ├── ui/           # Custom, accessible base components (Alerts, Cards, Calendar, etc.)
│   │   └── HabitIcon.tsx # Dynamic habit icon renderer
│   ├── constants/        # Default habits, swatches, and label categories
│   ├── hooks/            # Shared React hooks
│   ├── lib/              # State store, streaks calculations, insights engine, and utility files
│   ├── routes/           # File-based routes (Today, Goals, Stats, Insights, History, Settings)
│   ├── types/            # TypeScript models for Habits, Logs, and AppState
│   ├── styles.css        # Custom Tailwind v4 theme and typography variables
│   ├── server.ts         # Nitro/Vite entrypoint wrapper
│   └── start.ts          # SSR hydrate handler
├── package.json          # Node scripts and dependencies
├── tsconfig.json         # TypeScript rules
└── vite.config.ts        # Vite custom configuration
```

---

## ⚡ Getting Started

Ensure you have [Bun](https://bun.sh/) or [Node.js](https://nodejs.org/) installed.

### 1. Install Dependencies
```bash
# Using bun (recommended)
bun install

# Or using npm
npm install
```

### 2. Start the Development Server
```bash
bun run dev
# or
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

### 3. Build for Production
```bash
bun run build
# or
npm run build
```

### 4. Code Quality and Formatting
```bash
# Run linting
npm run lint

# Format codebase
npm run format
```

---

## 💾 Local Storage Schema

All user data remains private and local to the browser:

```typescript
interface AppState {
  habits: Habit[];
  logs: Record<string, Record<string, LogValue>>; // DateKey -> HabitId -> Value
  notes: Record<string, string>;                   // DateKey -> DailyNoteText
}
```
State is saved locally under the LocalStorage key `"Cadence-storage"`.
