export type ColumnId = "backlog" | "in_progress" | "code_review" | "done";

export type Priority = "urgent" | "high" | "medium" | "low";

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  key: string;
  title: string;
  description: string;
  columnId: ColumnId;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD or ""
  tags: string[];
  assignee: string;
  subtasks: Subtask[];
  createdAt: string;
}

export interface ColumnDef {
  id: ColumnId;
  title: string;
  accent: string;
  dotColor: string;
}

export const COLUMNS: ColumnDef[] = [
  { id: "backlog", title: "Backlog", accent: "border-slate-500/40", dotColor: "bg-slate-400" },
  { id: "in_progress", title: "In Progress", accent: "border-indigo-500/50", dotColor: "bg-indigo-500" },
  { id: "code_review", title: "Code Review", accent: "border-amber-500/50", dotColor: "bg-amber-500" },
  { id: "done", title: "Done", accent: "border-emerald-500/50", dotColor: "bg-emerald-500" },
];

export const PRIORITY_META: Record<
  Priority,
  { label: string; badgeClass: string; chartColor: string }
> = {
  urgent: {
    label: "Urgent",
    badgeClass: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30",
    chartColor: "#f43f5e",
  },
  high: {
    label: "High",
    badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30",
    chartColor: "#f59e0b",
  },
  medium: {
    label: "Medium",
    badgeClass: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30",
    chartColor: "#6366f1",
  },
  low: {
    label: "Low",
    badgeClass: "bg-slate-500/15 text-slate-600 dark:text-slate-400 border border-slate-500/30",
    chartColor: "#64748b",
  },
};
