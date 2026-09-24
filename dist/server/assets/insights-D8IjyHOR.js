import { jsx, jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { P as PageShell } from "./PageShell-B53o5okO.js";
import { b as useStore } from "./router-DWxXUZaw.js";
import { g as generateInsights } from "./insights-ClBaz-Rh.js";
import "@tanstack/react-query";
import "@tanstack/react-router";
import "react";
import "@tabler/icons-react";
import "zustand";
import "zustand/middleware";
import "./streaks-Bsl0fTiF.js";
const KIND_LABEL = {
  streak: "Streak",
  pattern: "Pattern",
  comparison: "Trend",
  encourage: "Note"
};
function InsightsPage() {
  const habits = useStore((s) => s.habits);
  const logs = useStore((s) => s.logs);
  const items = generateInsights(habits, logs);
  return /* @__PURE__ */ jsx(PageShell, { title: "Insights", eyebrow: "What your days say", children: /* @__PURE__ */ jsx("div", { className: "grid md:grid-cols-2 gap-3", children: items.map((insight, i) => /* @__PURE__ */ jsxs(motion.article, { initial: {
    opacity: 0,
    y: 12
  }, animate: {
    opacity: 1,
    y: 0
  }, transition: {
    delay: i * 0.06,
    duration: 0.35,
    ease: "easeOut"
  }, className: "relative rounded-2xl border border-border bg-surface p-6 overflow-hidden", children: [
    /* @__PURE__ */ jsx("div", { className: "absolute inset-x-0 top-0 h-px", style: {
      backgroundColor: insight.color
    } }),
    /* @__PURE__ */ jsx("div", { className: "absolute -right-12 -top-12 h-32 w-32 rounded-full blur-3xl opacity-20", style: {
      backgroundColor: insight.color
    } }),
    /* @__PURE__ */ jsxs("div", { className: "relative", children: [
      /* @__PURE__ */ jsx("div", { className: "text-[10px] uppercase tracking-[0.22em] mb-3", style: {
        color: insight.color
      }, children: KIND_LABEL[insight.kind] }),
      /* @__PURE__ */ jsx("h3", { className: "font-serif text-2xl text-cream leading-tight", children: insight.title }),
      /* @__PURE__ */ jsx("p", { className: "mt-3 text-sm text-foreground/60 leading-relaxed", children: insight.body })
    ] })
  ] }, i)) }) });
}
export {
  InsightsPage as component
};
