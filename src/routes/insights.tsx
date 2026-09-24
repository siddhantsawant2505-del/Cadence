import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { useStore } from "@/lib/store";
import { generateInsights, type InsightKind } from "@/lib/insights";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights — Cadence" },
      { name: "description", content: "Honest patterns from your daily logs." },
    ],
  }),
  component: InsightsPage,
});

const KIND_LABEL: Record<InsightKind, string> = {
  streak: "Streak",
  pattern: "Pattern",
  comparison: "Trend",
  encourage: "Note",
};

function InsightsPage() {
  const habits = useStore((s) => s.habits);
  const logs = useStore((s) => s.logs);
  const items = generateInsights(habits, logs);

  return (
    <PageShell title="Insights" eyebrow="What your days say">
      <div className="grid md:grid-cols-2 gap-3">
        {items.map((insight, i) => (
          <motion.article
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.35, ease: "easeOut" }}
            className="relative rounded-2xl border border-border bg-surface p-6 overflow-hidden"
          >
            <div
              className="absolute inset-x-0 top-0 h-px"
              style={{ backgroundColor: insight.color }}
            />
            <div
              className="absolute -right-12 -top-12 h-32 w-32 rounded-full blur-3xl opacity-20"
              style={{ backgroundColor: insight.color }}
            />
            <div className="relative">
              <div
                className="text-[10px] uppercase tracking-[0.22em] mb-3"
                style={{ color: insight.color }}
              >
                {KIND_LABEL[insight.kind]}
              </div>
              <h3 className="font-serif text-2xl text-cream leading-tight">
                {insight.title}
              </h3>
              <p className="mt-3 text-sm text-foreground/60 leading-relaxed">
                {insight.body}
              </p>
            </div>
          </motion.article>
        ))}
      </div>
    </PageShell>
  );
}