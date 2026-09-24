export type CheckStyle = "boolean" | "numeric";
export type Category =
  | "fitness"
  | "coding"
  | "reading"
  | "diet"
  | "sleep"
  | "projects"
  | "custom";

export interface Habit {
  id: string;
  name: string;
  category: Category;
  checkStyle: CheckStyle;
  numericTarget?: number;
  numericUnit?: string;
  weeklyGoal?: number;
  icon: string;
  color: string;
  createdAt: string;
  order: number;
  archived: boolean;
}

export type LogValue = boolean | number;

export type AppTheme = "obsidian" | "nord" | "forest" | "royal" | "crimson" | "amber";

export interface AppState {
  habits: Habit[];
  logs: { [date: string]: { [habitId: string]: LogValue } };
  notes: { [date: string]: string };
  workoutActivities: { [date: string]: { id: string; name: string; duration?: number; unit?: string }[] };
  theme?: AppTheme;
}