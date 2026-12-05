import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, useMemo } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import IconArchive from "@tabler/icons-react/dist/esm/icons/IconArchive.mjs";
import IconArchiveOff from "@tabler/icons-react/dist/esm/icons/IconArchiveOff.mjs";
import IconDownload from "@tabler/icons-react/dist/esm/icons/IconDownload.mjs";
import IconGripVertical from "@tabler/icons-react/dist/esm/icons/IconGripVertical.mjs";
import IconPencil from "@tabler/icons-react/dist/esm/icons/IconPencil.mjs";
import IconPlus from "@tabler/icons-react/dist/esm/icons/IconPlus.mjs";
import IconTrash from "@tabler/icons-react/dist/esm/icons/IconTrash.mjs";
import IconUpload from "@tabler/icons-react/dist/esm/icons/IconUpload.mjs";
import IconX from "@tabler/icons-react/dist/esm/icons/IconX.mjs";
import IconAlertTriangle from "@tabler/icons-react/dist/esm/icons/IconAlertTriangle.mjs";
import { PageShell } from "@/components/layout/PageShell";
import { HabitIcon } from "@/components/HabitIcon";
import { useStore } from "@/lib/store";
import { COLOR_SWATCHES, ICON_OPTIONS, CATEGORY_LABELS } from "@/constants/defaultHabits";
import { downloadJSON, exportCSV, importJSON } from "@/lib/export";
import type { Category, CheckStyle, Habit, AppTheme } from "@/types";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Cadence" },
      { name: "description", content: "Manage habits, import or export your data." },
    ],
  }),
  component: SettingsPage,
});

const THEMES: { id: AppTheme; label: string; primary: string; bg: string; desc: string }[] = [
  { id: "obsidian", label: "Obsidian", primary: "#22C55E", bg: "#0F0F0F", desc: "Classic pitch-dark with vibrant green accents" },
  { id: "nord", label: "Nordic Frost", primary: "#38BDF8", bg: "#0B0F19", desc: "Cool slate and cold frost sky blue" },
  { id: "forest", label: "Forest Sanctuary", primary: "#10B981", bg: "#06110D", desc: "Deep organic emerald sanctuary" },
  { id: "royal", label: "Amethyst", primary: "#A78BFA", bg: "#0C071C", desc: "Warm imperial purples" },
  { id: "crimson", label: "Crimson Velvet", primary: "#FB7185", bg: "#14050A", desc: "Elegant burgundy and velvet red" },
  { id: "amber", label: "Amber Sepia", primary: "#F59E0B", bg: "#140E0A", desc: "Nostalgic warm golden sepia" },
];

function SettingsPage() {
  const rawHabits = useStore((s) => s.habits);
  const habits = useMemo(() => [...rawHabits].sort((a, b) => a.order - b.order), [rawHabits]);
  const reorderHabits = useStore((s) => s.reorderHabits);
  const archiveHabit = useStore((s) => s.archiveHabit);
  const deleteHabit = useStore((s) => s.deleteHabit);
  const resetAll = useStore((s) => s.resetAll);
  const importState = useStore((s) => s.importState);
  const theme = useStore((s) => s.theme ?? "obsidian");
  const setTheme = useStore((s) => s.setTheme);

  const [editing, setEditing] = useState<Habit | "new" | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const ids = habits.map((h) => h.id);
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;
    reorderHabits(arrayMove(ids, oldIndex, newIndex));
  };

  const handleImport = async (file: File) => {
    const text = await file.text();
    try {
      if (!confirm("Importing will REPLACE all current data. Continue?")) return;
      importJSON(text);
      alert("Imported successfully.");
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleDeleteHabit = (h: Habit) => {
    if (confirm(`Delete "${h.name}" and all its logs? This cannot be undone.`)) {
      deleteHabit(h.id);
    }
  };

  const handleReset = () => {
    if (!confirm("Reset all habits, logs, and notes? This cannot be undone.")) return;
    if (!confirm("Are you absolutely sure? Everything will be gone.")) return;
    resetAll();
  };

  return (
    <PageShell
      title="Settings"
      eyebrow="Configuration"
      action={
        <button
          onClick={() => setEditing("new")}
          className="inline-flex items-center gap-2 h-9 px-4 rounded-md bg-cream text-ink text-sm font-medium hover:bg-cream/90"
        >
          <IconPlus size={16} /> Add habit
        </button>
      }
    >
      <div className="flex flex-col gap-10">
        <section>
          <h2 className="text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-3">
            Habits — drag to reorder
          </h2>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={habits.map((h) => h.id)} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-2">
                {habits.map((h) => (
                  <SortableHabitRow
                    key={h.id}
                    habit={h}
                    onEdit={() => setEditing(h)}
                    onArchive={() => archiveHabit(h.id, !h.archived)}
                    onDelete={() => handleDeleteHabit(h)}
                    onExport={() => exportCSV(h.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </section>

        <section>
          <h2 className="text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-3">
            Interface Theme
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {THEMES.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={[
                    "flex flex-col p-4 rounded-xl border text-left transition-all cursor-pointer",
                    active
                      ? "border-cream/40 bg-surface-2"
                      : "border-border bg-surface hover:bg-surface-2/40 hover:border-foreground/20",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/10 shrink-0"
                      style={{ backgroundColor: t.primary }}
                    />
                    <span className="text-sm font-medium text-cream">{t.label}</span>
                  </div>
                  <p className="text-[11px] text-foreground/40 leading-normal">{t.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-3">
            Data
          </h2>
          <div className="grid md:grid-cols-2 gap-3">
            <button
              onClick={() => downloadJSON()}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-surface text-left hover:bg-surface-2"
            >
              <IconDownload size={18} className="text-foreground/60" />
              <div>
                <div className="text-sm text-cream">Export JSON</div>
                <div className="text-xs text-foreground/50">Full backup of every log and note.</div>
              </div>
            </button>
            <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-surface text-left hover:bg-surface-2 cursor-pointer">
              <IconUpload size={18} className="text-foreground/60" />
              <div>
                <div className="text-sm text-cream">Import JSON</div>
                <div className="text-xs text-foreground/50">Replaces all current data.</div>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImport(f);
                  e.target.value = "";
                }}
              />
            </label>
            <button
              onClick={handleReset}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-[var(--color-missed)]/40 bg-[var(--color-missed)]/5 text-left hover:bg-[var(--color-missed)]/10 md:col-span-2"
            >
              <IconAlertTriangle size={18} className="text-[var(--color-missed)]" />
              <div>
                <div className="text-sm text-cream">Reset all data</div>
                <div className="text-xs text-foreground/50">
                  Erase every habit, log, and note. Cannot be undone.
                </div>
              </div>
            </button>
          </div>
        </section>
      </div>

      {editing && (
        <HabitFormModal
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </PageShell>
  );
}

function SortableHabitRow({
  habit,
  onEdit,
  onArchive,
  onDelete,
  onExport,
}: {
  habit: Habit;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
  onExport: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: habit.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 px-3 py-3 rounded-xl border border-border bg-surface ${habit.archived ? "opacity-50" : ""}`}
    >
      <button
        {...attributes}
        {...listeners}
        className="text-foreground/30 hover:text-foreground/70 cursor-grab active:cursor-grabbing"
        aria-label="Drag to reorder"
      >
        <IconGripVertical size={16} />
      </button>
      <div
        className="h-9 w-9 rounded-lg grid place-items-center"
        style={{ backgroundColor: `${habit.color}1f`, color: habit.color }}
      >
        <HabitIcon name={habit.icon} size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm text-cream truncate">{habit.name}</div>
        <div className="text-xs text-foreground/50">
          {CATEGORY_LABELS[habit.category]} ·{" "}
          {habit.checkStyle === "boolean"
            ? "yes/no"
            : `${habit.numericTarget ?? 1} ${habit.numericUnit ?? ""}/day`}
          {habit.weeklyGoal && <> · goal <span className="num">{habit.weeklyGoal}</span>/wk</>}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <IconBtn onClick={onExport} label="Export CSV"><IconDownload size={15} /></IconBtn>
        <IconBtn onClick={onEdit} label="Edit"><IconPencil size={15} /></IconBtn>
        <IconBtn onClick={onArchive} label={habit.archived ? "Unarchive" : "Archive"}>
          {habit.archived ? <IconArchiveOff size={15} /> : <IconArchive size={15} />}
        </IconBtn>
        <IconBtn onClick={onDelete} label="Delete" danger>
          <IconTrash size={15} />
        </IconBtn>
      </div>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  label,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`h-8 w-8 rounded-md grid place-items-center ${danger ? "text-foreground/50 hover:text-[var(--color-missed)] hover:bg-[var(--color-missed)]/10" : "text-foreground/50 hover:text-cream hover:bg-surface-2"}`}
    >
      {children}
    </button>
  );
}

const CATEGORIES: Category[] = ["fitness", "coding", "reading", "diet", "sleep", "projects", "custom"];

function HabitFormModal({
  initial,
  onClose,
}: {
  initial: Habit | null;
  onClose: () => void;
}) {
  const addHabit = useStore((s) => s.addHabit);
  const updateHabit = useStore((s) => s.updateHabit);

  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState<Category>(initial?.category ?? "custom");
  const [checkStyle, setCheckStyle] = useState<CheckStyle>(initial?.checkStyle ?? "boolean");
  const [numericTarget, setNumericTarget] = useState<number>(initial?.numericTarget ?? 1);
  const [numericUnit, setNumericUnit] = useState(initial?.numericUnit ?? "");
  const [weeklyGoal, setWeeklyGoal] = useState<number | "">(initial?.weeklyGoal ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "target");
  const [color, setColor] = useState(initial?.color ?? COLOR_SWATCHES[0]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      category,
      checkStyle,
      numericTarget: checkStyle === "numeric" ? numericTarget : undefined,
      numericUnit: checkStyle === "numeric" ? numericUnit || undefined : undefined,
      weeklyGoal: weeklyGoal === "" ? undefined : Number(weeklyGoal),
      icon,
      color,
    };
    if (initial) updateHabit(initial.id, payload);
    else addHabit(payload);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-surface border border-border rounded-2xl p-6 shadow-2xl my-8"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-2xl text-cream">
            {initial ? "Edit habit" : "New habit"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 grid place-items-center rounded-md hover:bg-surface-2 text-foreground/60"
          >
            <IconX size={16} />
          </button>
        </div>

        <div className="flex flex-col gap-5">
          <Field label="Name">
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Morning walk"
              className="w-full h-10 px-3 bg-ink border border-border rounded-md text-cream outline-none focus:border-foreground/40"
            />
          </Field>

          <Field label="Category">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full h-10 px-3 bg-ink border border-border rounded-md text-cream outline-none focus:border-foreground/40"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Check style">
            <div className="grid grid-cols-2 gap-2">
              {(["boolean", "numeric"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setCheckStyle(s)}
                  className={`h-10 rounded-md border text-sm transition-colors ${
                    checkStyle === s
                      ? "border-cream/60 bg-surface-2 text-cream"
                      : "border-border text-foreground/60 hover:text-cream"
                  }`}
                >
                  {s === "boolean" ? "Yes / No" : "Numeric"}
                </button>
              ))}
            </div>
          </Field>

          {checkStyle === "numeric" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Daily target">
                <input
                  type="number"
                  min={1}
                  value={numericTarget}
                  onChange={(e) => setNumericTarget(Math.max(1, Number(e.target.value) || 1))}
                  className="num w-full h-10 px-3 bg-ink border border-border rounded-md text-cream outline-none focus:border-foreground/40"
                />
              </Field>
              <Field label="Unit">
                <input
                  value={numericUnit}
                  onChange={(e) => setNumericUnit(e.target.value)}
                  placeholder="minutes, pages…"
                  className="w-full h-10 px-3 bg-ink border border-border rounded-md text-cream outline-none focus:border-foreground/40"
                />
              </Field>
            </div>
          )}

          <Field label="Weekly goal (days)">
            <input
              type="number"
              min={1}
              max={7}
              value={weeklyGoal}
              onChange={(e) =>
                setWeeklyGoal(e.target.value === "" ? "" : Math.max(1, Math.min(7, Number(e.target.value))))
              }
              placeholder="optional"
              className="num w-full h-10 px-3 bg-ink border border-border rounded-md text-cream outline-none focus:border-foreground/40"
            />
          </Field>

          <Field label="Color">
            <div className="flex flex-wrap gap-2">
              {COLOR_SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-8 w-8 rounded-md transition-transform ${color === c ? "ring-2 ring-cream scale-110" : ""}`}
                  style={{ backgroundColor: c }}
                  aria-label={c}
                />
              ))}
            </div>
          </Field>

          <Field label="Icon">
            <div className="grid grid-cols-10 gap-1.5">
              {ICON_OPTIONS.map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIcon(i)}
                  className={`h-9 rounded-md grid place-items-center border transition-colors ${
                    icon === i
                      ? "border-cream/60 bg-surface-2 text-cream"
                      : "border-border text-foreground/50 hover:text-cream"
                  }`}
                >
                  <HabitIcon name={i} size={16} />
                </button>
              ))}
            </div>
          </Field>
        </div>

        <div className="mt-7 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-md text-foreground/70 hover:text-cream"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-10 px-5 rounded-md bg-cream text-ink text-sm font-medium hover:bg-cream/90"
          >
            {initial ? "Save" : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[11px] uppercase tracking-[0.18em] text-foreground/40 mb-2">
        {label}
      </div>
      {children}
    </label>
  );
}