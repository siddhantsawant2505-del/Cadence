import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import { useMemo, useState, useRef } from "react";
import { useSensors, useSensor, PointerSensor, DndContext, closestCenter } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IconDownload, IconUpload, IconAlertTriangle, IconPlus, IconGripVertical, IconPencil, IconArchiveOff, IconArchive, IconTrash, IconX } from "@tabler/icons-react";
import { P as PageShell } from "./PageShell-B53o5okO.js";
import { H as HabitIcon } from "./HabitIcon-ClunN573.js";
import { b as useStore, C as CATEGORY_LABELS, a as COLOR_SWATCHES, I as ICON_OPTIONS } from "./router-DWxXUZaw.js";
import "@tanstack/react-query";
import "@tanstack/react-router";
import "zustand";
import "zustand/middleware";
function exportJSON() {
  const { habits, logs, notes } = useStore.getState();
  const payload = { habits, logs, notes };
  return JSON.stringify(payload, null, 2);
}
function downloadJSON() {
  const blob = new Blob([exportJSON()], { type: "application/json" });
  triggerDownload(blob, `Cadence-${stamp()}.json`);
}
function importJSON(raw) {
  const parsed = JSON.parse(raw);
  if (!parsed.habits || !parsed.logs || !parsed.notes) {
    throw new Error("Invalid Cadence backup file.");
  }
  useStore.getState().importState({
    habits: parsed.habits,
    logs: parsed.logs,
    notes: parsed.notes
  });
}
function exportCSV(habitId) {
  const { habits, logs } = useStore.getState();
  const habit = habits.find((h) => h.id === habitId);
  if (!habit) return;
  const rows = ["date,value"];
  const dates = Object.keys(logs).sort();
  for (const d of dates) {
    const v = logs[d]?.[habitId];
    if (v === void 0) continue;
    rows.push(`${d},${typeof v === "boolean" ? v ? 1 : 0 : v}`);
  }
  const blob = new Blob([rows.join("\n")], { type: "text/csv" });
  triggerDownload(blob, `Cadence-${slug(habit.name)}-${stamp()}.csv`);
}
function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function stamp() {
  const d = /* @__PURE__ */ new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
}
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
const THEMES = [{
  id: "obsidian",
  label: "Obsidian",
  primary: "#22C55E",
  bg: "#0F0F0F",
  desc: "Classic pitch-dark with vibrant green accents"
}, {
  id: "nord",
  label: "Nordic Frost",
  primary: "#38BDF8",
  bg: "#0B0F19",
  desc: "Cool slate and cold frost sky blue"
}, {
  id: "forest",
  label: "Forest Sanctuary",
  primary: "#10B981",
  bg: "#06110D",
  desc: "Deep organic emerald sanctuary"
}, {
  id: "royal",
  label: "Amethyst",
  primary: "#A78BFA",
  bg: "#0C071C",
  desc: "Warm imperial purples"
}, {
  id: "crimson",
  label: "Crimson Velvet",
  primary: "#FB7185",
  bg: "#14050A",
  desc: "Elegant burgundy and velvet red"
}, {
  id: "amber",
  label: "Amber Sepia",
  primary: "#F59E0B",
  bg: "#140E0A",
  desc: "Nostalgic warm golden sepia"
}];
function SettingsPage() {
  const rawHabits = useStore((s) => s.habits);
  const habits = useMemo(() => [...rawHabits].sort((a, b) => a.order - b.order), [rawHabits]);
  const reorderHabits = useStore((s) => s.reorderHabits);
  const archiveHabit = useStore((s) => s.archiveHabit);
  const deleteHabit = useStore((s) => s.deleteHabit);
  const resetAll = useStore((s) => s.resetAll);
  useStore((s) => s.importState);
  const theme = useStore((s) => s.theme ?? "obsidian");
  const setTheme = useStore((s) => s.setTheme);
  const [editing, setEditing] = useState(null);
  const fileRef = useRef(null);
  const sensors = useSensors(useSensor(PointerSensor, {
    activationConstraint: {
      distance: 5
    }
  }));
  const handleDragEnd = (e) => {
    const {
      active,
      over
    } = e;
    if (!over || active.id === over.id) return;
    const ids = habits.map((h) => h.id);
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;
    reorderHabits(arrayMove(ids, oldIndex, newIndex));
  };
  const handleImport = async (file) => {
    const text = await file.text();
    try {
      if (!confirm("Importing will REPLACE all current data. Continue?")) return;
      importJSON(text);
      alert("Imported successfully.");
    } catch (err) {
      alert(err.message);
    }
  };
  const handleDeleteHabit = (h) => {
    if (confirm(`Delete "${h.name}" and all its logs? This cannot be undone.`)) {
      deleteHabit(h.id);
    }
  };
  const handleReset = () => {
    if (!confirm("Reset all habits, logs, and notes? This cannot be undone.")) return;
    if (!confirm("Are you absolutely sure? Everything will be gone.")) return;
    resetAll();
  };
  return /* @__PURE__ */ jsxs(PageShell, { title: "Settings", eyebrow: "Configuration", action: /* @__PURE__ */ jsxs("button", { onClick: () => setEditing("new"), className: "inline-flex items-center gap-2 h-9 px-4 rounded-md bg-cream text-ink text-sm font-medium hover:bg-cream/90", children: [
    /* @__PURE__ */ jsx(IconPlus, { size: 16 }),
    " Add habit"
  ] }), children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-10", children: [
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-3", children: "Habits — drag to reorder" }),
        /* @__PURE__ */ jsx(DndContext, { sensors, collisionDetection: closestCenter, onDragEnd: handleDragEnd, children: /* @__PURE__ */ jsx(SortableContext, { items: habits.map((h) => h.id), strategy: verticalListSortingStrategy, children: /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-2", children: habits.map((h) => /* @__PURE__ */ jsx(SortableHabitRow, { habit: h, onEdit: () => setEditing(h), onArchive: () => archiveHabit(h.id, !h.archived), onDelete: () => handleDeleteHabit(h), onExport: () => exportCSV(h.id) }, h.id)) }) }) })
      ] }),
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-3", children: "Interface Theme" }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 gap-3", children: THEMES.map((t) => {
          const active = theme === t.id;
          return /* @__PURE__ */ jsxs("button", { onClick: () => setTheme(t.id), className: ["flex flex-col p-4 rounded-xl border text-left transition-all cursor-pointer", active ? "border-cream/40 bg-surface-2" : "border-border bg-surface hover:bg-surface-2/40 hover:border-foreground/20"].join(" "), children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-2", children: [
              /* @__PURE__ */ jsx("span", { className: "h-3.5 w-3.5 rounded-full border border-white/10 shrink-0", style: {
                backgroundColor: t.primary
              } }),
              /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-cream", children: t.label })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "text-[11px] text-foreground/40 leading-normal", children: t.desc })
          ] }, t.id);
        }) })
      ] }),
      /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-3", children: "Data" }),
        /* @__PURE__ */ jsxs("div", { className: "grid md:grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxs("button", { onClick: () => downloadJSON(), className: "flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-surface text-left hover:bg-surface-2", children: [
            /* @__PURE__ */ jsx(IconDownload, { size: 18, className: "text-foreground/60" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-sm text-cream", children: "Export JSON" }),
              /* @__PURE__ */ jsx("div", { className: "text-xs text-foreground/50", children: "Full backup of every log and note." })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-surface text-left hover:bg-surface-2 cursor-pointer", children: [
            /* @__PURE__ */ jsx(IconUpload, { size: 18, className: "text-foreground/60" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-sm text-cream", children: "Import JSON" }),
              /* @__PURE__ */ jsx("div", { className: "text-xs text-foreground/50", children: "Replaces all current data." })
            ] }),
            /* @__PURE__ */ jsx("input", { ref: fileRef, type: "file", accept: "application/json", className: "hidden", onChange: (e) => {
              const f = e.target.files?.[0];
              if (f) handleImport(f);
              e.target.value = "";
            } })
          ] }),
          /* @__PURE__ */ jsxs("button", { onClick: handleReset, className: "flex items-center gap-3 px-4 py-3 rounded-xl border border-[var(--color-missed)]/40 bg-[var(--color-missed)]/5 text-left hover:bg-[var(--color-missed)]/10 md:col-span-2", children: [
            /* @__PURE__ */ jsx(IconAlertTriangle, { size: 18, className: "text-[var(--color-missed)]" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-sm text-cream", children: "Reset all data" }),
              /* @__PURE__ */ jsx("div", { className: "text-xs text-foreground/50", children: "Erase every habit, log, and note. Cannot be undone." })
            ] })
          ] })
        ] })
      ] })
    ] }),
    editing && /* @__PURE__ */ jsx(HabitFormModal, { initial: editing === "new" ? null : editing, onClose: () => setEditing(null) })
  ] });
}
function SortableHabitRow({
  habit,
  onEdit,
  onArchive,
  onDelete,
  onExport
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: habit.id
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1
  };
  return /* @__PURE__ */ jsxs("div", { ref: setNodeRef, style, className: `flex items-center gap-3 px-3 py-3 rounded-xl border border-border bg-surface ${habit.archived ? "opacity-50" : ""}`, children: [
    /* @__PURE__ */ jsx("button", { ...attributes, ...listeners, className: "text-foreground/30 hover:text-foreground/70 cursor-grab active:cursor-grabbing", "aria-label": "Drag to reorder", children: /* @__PURE__ */ jsx(IconGripVertical, { size: 16 }) }),
    /* @__PURE__ */ jsx("div", { className: "h-9 w-9 rounded-lg grid place-items-center", style: {
      backgroundColor: `${habit.color}1f`,
      color: habit.color
    }, children: /* @__PURE__ */ jsx(HabitIcon, { name: habit.icon, size: 16 }) }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsx("div", { className: "text-sm text-cream truncate", children: habit.name }),
      /* @__PURE__ */ jsxs("div", { className: "text-xs text-foreground/50", children: [
        CATEGORY_LABELS[habit.category],
        " ·",
        " ",
        habit.checkStyle === "boolean" ? "yes/no" : `${habit.numericTarget ?? 1} ${habit.numericUnit ?? ""}/day`,
        habit.weeklyGoal && /* @__PURE__ */ jsxs(Fragment, { children: [
          " · goal ",
          /* @__PURE__ */ jsx("span", { className: "num", children: habit.weeklyGoal }),
          "/wk"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ jsx(IconBtn, { onClick: onExport, label: "Export CSV", children: /* @__PURE__ */ jsx(IconDownload, { size: 15 }) }),
      /* @__PURE__ */ jsx(IconBtn, { onClick: onEdit, label: "Edit", children: /* @__PURE__ */ jsx(IconPencil, { size: 15 }) }),
      /* @__PURE__ */ jsx(IconBtn, { onClick: onArchive, label: habit.archived ? "Unarchive" : "Archive", children: habit.archived ? /* @__PURE__ */ jsx(IconArchiveOff, { size: 15 }) : /* @__PURE__ */ jsx(IconArchive, { size: 15 }) }),
      /* @__PURE__ */ jsx(IconBtn, { onClick: onDelete, label: "Delete", danger: true, children: /* @__PURE__ */ jsx(IconTrash, { size: 15 }) })
    ] })
  ] });
}
function IconBtn({
  children,
  onClick,
  label,
  danger
}) {
  return /* @__PURE__ */ jsx("button", { onClick, "aria-label": label, title: label, className: `h-8 w-8 rounded-md grid place-items-center ${danger ? "text-foreground/50 hover:text-[var(--color-missed)] hover:bg-[var(--color-missed)]/10" : "text-foreground/50 hover:text-cream hover:bg-surface-2"}`, children });
}
const CATEGORIES = ["fitness", "coding", "reading", "diet", "sleep", "projects", "custom"];
function HabitFormModal({
  initial,
  onClose
}) {
  const addHabit = useStore((s) => s.addHabit);
  const updateHabit = useStore((s) => s.updateHabit);
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "custom");
  const [checkStyle, setCheckStyle] = useState(initial?.checkStyle ?? "boolean");
  const [numericTarget, setNumericTarget] = useState(initial?.numericTarget ?? 1);
  const [numericUnit, setNumericUnit] = useState(initial?.numericUnit ?? "");
  const [weeklyGoal, setWeeklyGoal] = useState(initial?.weeklyGoal ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "target");
  const [color, setColor] = useState(initial?.color ?? COLOR_SWATCHES[0]);
  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      category,
      checkStyle,
      numericTarget: checkStyle === "numeric" ? numericTarget : void 0,
      numericUnit: checkStyle === "numeric" ? numericUnit || void 0 : void 0,
      weeklyGoal: weeklyGoal === "" ? void 0 : Number(weeklyGoal),
      icon,
      color
    };
    if (initial) updateHabit(initial.id, payload);
    else addHabit(payload);
    onClose();
  };
  return /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto", onClick: onClose, children: /* @__PURE__ */ jsxs("form", { onSubmit: submit, onClick: (e) => e.stopPropagation(), className: "w-full max-w-lg bg-surface border border-border rounded-2xl p-6 shadow-2xl my-8", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-5", children: [
      /* @__PURE__ */ jsx("h2", { className: "font-serif text-2xl text-cream", children: initial ? "Edit habit" : "New habit" }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: onClose, className: "h-8 w-8 grid place-items-center rounded-md hover:bg-surface-2 text-foreground/60", children: /* @__PURE__ */ jsx(IconX, { size: 16 }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-5", children: [
      /* @__PURE__ */ jsx(Field, { label: "Name", children: /* @__PURE__ */ jsx("input", { autoFocus: true, value: name, onChange: (e) => setName(e.target.value), placeholder: "e.g. Morning walk", className: "w-full h-10 px-3 bg-ink border border-border rounded-md text-cream outline-none focus:border-foreground/40" }) }),
      /* @__PURE__ */ jsx(Field, { label: "Category", children: /* @__PURE__ */ jsx("select", { value: category, onChange: (e) => setCategory(e.target.value), className: "w-full h-10 px-3 bg-ink border border-border rounded-md text-cream outline-none focus:border-foreground/40", children: CATEGORIES.map((c) => /* @__PURE__ */ jsx("option", { value: c, children: CATEGORY_LABELS[c] }, c)) }) }),
      /* @__PURE__ */ jsx(Field, { label: "Check style", children: /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: ["boolean", "numeric"].map((s) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setCheckStyle(s), className: `h-10 rounded-md border text-sm transition-colors ${checkStyle === s ? "border-cream/60 bg-surface-2 text-cream" : "border-border text-foreground/60 hover:text-cream"}`, children: s === "boolean" ? "Yes / No" : "Numeric" }, s)) }) }),
      checkStyle === "numeric" && /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsx(Field, { label: "Daily target", children: /* @__PURE__ */ jsx("input", { type: "number", min: 1, value: numericTarget, onChange: (e) => setNumericTarget(Math.max(1, Number(e.target.value) || 1)), className: "num w-full h-10 px-3 bg-ink border border-border rounded-md text-cream outline-none focus:border-foreground/40" }) }),
        /* @__PURE__ */ jsx(Field, { label: "Unit", children: /* @__PURE__ */ jsx("input", { value: numericUnit, onChange: (e) => setNumericUnit(e.target.value), placeholder: "minutes, pages…", className: "w-full h-10 px-3 bg-ink border border-border rounded-md text-cream outline-none focus:border-foreground/40" }) })
      ] }),
      /* @__PURE__ */ jsx(Field, { label: "Weekly goal (days)", children: /* @__PURE__ */ jsx("input", { type: "number", min: 1, max: 7, value: weeklyGoal, onChange: (e) => setWeeklyGoal(e.target.value === "" ? "" : Math.max(1, Math.min(7, Number(e.target.value)))), placeholder: "optional", className: "num w-full h-10 px-3 bg-ink border border-border rounded-md text-cream outline-none focus:border-foreground/40" }) }),
      /* @__PURE__ */ jsx(Field, { label: "Color", children: /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: COLOR_SWATCHES.map((c) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setColor(c), className: `h-8 w-8 rounded-md transition-transform ${color === c ? "ring-2 ring-cream scale-110" : ""}`, style: {
        backgroundColor: c
      }, "aria-label": c }, c)) }) }),
      /* @__PURE__ */ jsx(Field, { label: "Icon", children: /* @__PURE__ */ jsx("div", { className: "grid grid-cols-10 gap-1.5", children: ICON_OPTIONS.map((i) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setIcon(i), className: `h-9 rounded-md grid place-items-center border transition-colors ${icon === i ? "border-cream/60 bg-surface-2 text-cream" : "border-border text-foreground/50 hover:text-cream"}`, children: /* @__PURE__ */ jsx(HabitIcon, { name: i, size: 16 }) }, i)) }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-7 flex items-center justify-end gap-2", children: [
      /* @__PURE__ */ jsx("button", { type: "button", onClick: onClose, className: "h-10 px-4 rounded-md text-foreground/70 hover:text-cream", children: "Cancel" }),
      /* @__PURE__ */ jsx("button", { type: "submit", className: "h-10 px-5 rounded-md bg-cream text-ink text-sm font-medium hover:bg-cream/90", children: initial ? "Save" : "Create" })
    ] })
  ] }) });
}
function Field({
  label,
  children
}) {
  return /* @__PURE__ */ jsxs("label", { className: "block", children: [
    /* @__PURE__ */ jsx("div", { className: "text-[11px] uppercase tracking-[0.18em] text-foreground/40 mb-2", children: label }),
    children
  ] });
}
export {
  SettingsPage as component
};
