import type { AppState } from "@/types";
import { useStore } from "@/lib/store";

export function exportJSON(): string {
  const { habits, logs, notes } = useStore.getState();
  const payload: AppState = { habits, logs, notes };
  return JSON.stringify(payload, null, 2);
}

export function downloadJSON(): void {
  const blob = new Blob([exportJSON()], { type: "application/json" });
  triggerDownload(blob, `Cadence-${stamp()}.json`);
}

export function importJSON(raw: string): void {
  const parsed = JSON.parse(raw) as Partial<AppState>;
  if (!parsed.habits || !parsed.logs || !parsed.notes) {
    throw new Error("Invalid Cadence backup file.");
  }
  useStore.getState().importState({
    habits: parsed.habits,
    logs: parsed.logs,
    notes: parsed.notes,
  });
}

export function exportCSV(habitId: string): void {
  const { habits, logs } = useStore.getState();
  const habit = habits.find((h) => h.id === habitId);
  if (!habit) return;
  const rows: string[] = ["date,value"];
  const dates = Object.keys(logs).sort();
  for (const d of dates) {
    const v = logs[d]?.[habitId];
    if (v === undefined) continue;
    rows.push(`${d},${typeof v === "boolean" ? (v ? 1 : 0) : v}`);
  }
  const blob = new Blob([rows.join("\n")], { type: "text/csv" });
  triggerDownload(blob, `Cadence-${slug(habit.name)}-${stamp()}.csv`);
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function stamp(): string {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}