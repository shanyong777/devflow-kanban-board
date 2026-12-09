import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckSquare,
  GripVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { COLUMNS, PRIORITY_META, type ColumnId, type Task } from "../types/kanban";

interface TaskCardProps {
  task: Task;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onQuickMove: (taskId: string, nextCol: ColumnId) => void;
}

export function TaskCard({
  task,
  onDragStart,
  onEdit,
  onDelete,
  onQuickMove,
}: TaskCardProps) {
  const colIndex = COLUMNS.findIndex((c) => c.id === task.columnId);
  const prevCol = colIndex > 0 ? COLUMNS[colIndex - 1].id : null;
  const nextCol = colIndex < COLUMNS.length - 1 ? COLUMNS[colIndex + 1].id : null;

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = task.subtasks.length;
  const subtaskPct = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  const today = new Date().toISOString().slice(0, 10);
  const isOverdue = Boolean(task.dueDate) && task.dueDate < today && task.columnId !== "done";

  const priorityInfo = PRIORITY_META[task.priority];

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      className="group relative rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all hover:border-indigo-500/50 hover:shadow-md active:cursor-grabbing cursor-grab dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Top Row: Key + Priority + Actions */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <GripVertical className="h-3.5 w-3.5 text-slate-400 opacity-60 group-hover:opacity-100" />
          <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {task.key}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${priorityInfo.badgeClass}`}
          >
            {priorityInfo.label}
          </span>
        </div>

        <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Edit task"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            title="Delete task"
            className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <button
        type="button"
        onClick={() => onEdit(task)}
        className="mt-2 block w-full text-left"
      >
        <h3 className="text-sm font-semibold leading-snug text-slate-900 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-300 transition-colors">
          {task.title}
        </h3>
        {task.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {task.description}
          </p>
        )}
      </button>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {task.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Subtask Progress */}
      {totalSubtasks > 0 && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <CheckSquare className="h-3 w-3 text-indigo-500" />
              {completedSubtasks}/{totalSubtasks} subtasks
            </span>
            <span className="font-mono text-[10px]">{subtaskPct}%</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                subtaskPct === 100 ? "bg-emerald-500" : "bg-indigo-500"
              }`}
              style={{ width: `${subtaskPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Footer: Due date, Assignee, Quick-Move Arrows */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
        <div className="flex items-center gap-2 text-[11px]">
          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono ${
                isOverdue
                  ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 font-semibold"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <Calendar className="h-3 w-3" />
              {task.dueDate}
            </span>
          )}
          {task.assignee && (
            <span
              title={`Assigned to ${task.assignee}`}
              className="inline-flex h-5 items-center rounded-full bg-indigo-500/15 px-2 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300"
            >
              {task.assignee}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!prevCol}
            onClick={() => prevCol && onQuickMove(task.id, prevCol)}
            title={prevCol ? `Move left to ${prevCol.replace("_", " ")}` : "Already in first column"}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-30 disabled:pointer-events-none dark:border-slate-700 dark:text-slate-400 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
          >
            <ArrowLeft className="h-3 w-3" />
          </button>
          <button
            type="button"
            disabled={!nextCol}
            onClick={() => nextCol && onQuickMove(task.id, nextCol)}
            title={nextCol ? `Move right to ${nextCol.replace("_", " ")}` : "Already in Done"}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-30 disabled:pointer-events-none dark:border-slate-700 dark:text-slate-400 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
          >
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
