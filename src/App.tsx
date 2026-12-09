import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Download,
  Filter,
  KanbanSquare,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sun,
  Upload,
  X,
} from "lucide-react";
import { AnalyticsView } from "./components/AnalyticsView";
import { TaskCard } from "./components/TaskCard";
import { TaskModal } from "./components/TaskModal";
import { createSeedTasks } from "./data/seedTasks";
import { COLUMNS, type ColumnId, type Priority, type Task } from "./types/kanban";

const STORAGE_KEY = "devflow_kanban_tasks_v1";
const THEME_KEY = "devflow_kanban_theme";

function loadInitialTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedTasks();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as Task[];
  } catch {
    // Fallback to seed tasks if localStorage is corrupt
  }
  return createSeedTasks();
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadInitialTasks);
  const [view, setView] = useState<"board" | "analytics">("board");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved ? saved === "dark" : true;
  });

  // Search & filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [overdueOnly, setOverdueOnly] = useState(false);

  // Drag-and-drop state
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ColumnId | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultColumn, setDefaultColumn] = useState<ColumnId>("backlog");

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2800);
  };

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    window.localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
  }, [darkMode]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((t) => t.tags.forEach((tag) => set.add(tag)));
    return [...set].sort();
  }, [tasks]);

  const nextTaskNumber = useMemo(() => {
    let maxNum = 100;
    for (const t of tasks) {
      const m = t.key.match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, Number(m[1]));
    }
    return maxNum + 1;
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const today = new Date().toISOString().slice(0, 10);

    return tasks.filter((t) => {
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (tagFilter !== "all" && !t.tags.includes(tagFilter)) return false;
      if (overdueOnly && !(t.dueDate && t.dueDate < today && t.columnId !== "done")) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.key.toLowerCase().includes(q) ||
        t.assignee.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        t.subtasks.some((st) => st.title.toLowerCase().includes(q))
      );
    });
  }, [tasks, searchQuery, priorityFilter, tagFilter, overdueOnly]);

  const hasActiveFilters =
    Boolean(searchQuery) || priorityFilter !== "all" || tagFilter !== "all" || overdueOnly;

  const openNewTask = (col: ColumnId = "backlog") => {
    setEditingTask(null);
    setDefaultColumn(col);
    setModalOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setDefaultColumn(task.columnId);
    setModalOpen(true);
  };

  const handleSaveTask = (saved: Task) => {
    setTasks((prev) => {
      const exists = prev.some((t) => t.id === saved.id);
      return exists ? prev.map((t) => (t.id === saved.id ? saved : t)) : [saved, ...prev];
    });
    setModalOpen(false);
    showToast(editingTask ? `Updated ${saved.key}` : `Created ${saved.key}`);
  };

  const handleDeleteTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setModalOpen(false);
    if (target) showToast(`Deleted ${target.key}`);
  };

  const handleMoveTask = (taskId: string, targetColumn: ColumnId) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, columnId: targetColumn } : t))
    );
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDropOnColumn = (e: React.DragEvent<HTMLElement>, targetColumn: ColumnId) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain") || draggedTaskId;
    if (id) {
      handleMoveTask(id, targetColumn);
    }
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  const handleExportJson = () => {
    const payload = {
      app: "devflow-kanban-board",
      exportedAt: new Date().toISOString(),
      tasks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devflow-board-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${tasks.length} tasks to JSON`);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = Array.isArray(parsed) ? parsed : parsed.tasks;
        if (!Array.isArray(incoming)) throw new Error("Invalid format");
        const valid = incoming.every(
          (item) => typeof item.id === "string" && typeof item.title === "string" && typeof item.columnId === "string"
        );
        if (!valid) throw new Error("Missing required task fields");
        setTasks(incoming as Task[]);
        showToast(`Imported ${incoming.length} tasks successfully`);
      } catch {
        showToast("Import failed: invalid DevFlow JSON file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleResetDemo = () => {
    const seeded = createSeedTasks();
    setTasks(seeded);
    setSearchQuery("");
    setPriorityFilter("all");
    setTagFilter("all");
    setOverdueOnly(false);
    showToast("Demo sprint data restored");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand + View Switch */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25">
                <KanbanSquare className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                  DevFlow
                </h1>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Sprint Kanban & Telemetry
                </p>
              </div>
            </div>

            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setView("board")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  view === "board"
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <KanbanSquare className="h-3.5 w-3.5" />
                Board
              </button>
              <button
                type="button"
                onClick={() => setView("analytics")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  view === "analytics"
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Analytics
              </button>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              title="Restore default demo tasks"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            </button>
            <button
              type="button"
              onClick={() => openNewTask("backlog")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
            >
              <Plus className="h-4 w-4" />
              New Task
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6 space-y-5">
        {/* Search & Filter Bar (Board View) */}
        {view === "board" && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1 max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks, keys, tags, assignees..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as Priority | "all")}
                  aria-label="Filter by priority"
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                >
                  <option value="all">All Priorities</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                <select
                  value={tagFilter}
                  onChange={(e) => setTagFilter(e.target.value)}
                  aria-label="Filter by tag"
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                >
                  <option value="all">All Tags</option>
                  {allTags.map((tag) => (
                    <option key={tag} value={tag}>
                      #{tag}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setOverdueOnly((v) => !v)}
                  className={`h-9 rounded-xl border px-3 text-xs font-medium transition-colors ${
                    overdueOnly
                      ? "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                  }`}
                >
                  Overdue Only
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Showing <strong className="text-slate-800 dark:text-slate-200">{filteredTasks.length}</strong> of{" "}
                {tasks.length}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setPriorityFilter("all");
                    setTagFilter("all");
                    setOverdueOnly(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                >
                  <X className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active View */}
        {view === "board" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4 items-start">
            {COLUMNS.map((col) => {
              const colTasks = filteredTasks.filter((t) => t.columnId === col.id);
              const isDropTarget = dragOverColumn === col.id;
              return (
                <section
                  key={col.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (dragOverColumn !== col.id) setDragOverColumn(col.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverColumn === col.id) setDragOverColumn(null);
                  }}
                  onDrop={(e) => handleDropOnColumn(e, col.id)}
                  className={`flex min-h-[480px] flex-col rounded-2xl border p-3 transition-all ${
                    isDropTarget
                      ? "border-indigo-500 bg-indigo-500/5 ring-2 ring-indigo-500/20"
                      : "border-slate-200 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/50"
                  }`}
                >
                  {/* Column Header */}
                  <div className={`mb-3 flex items-center justify-between border-b pb-2.5 ${col.accent}`}>
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${col.dotColor}`} />
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        {col.title}
                      </h2>
                      <span className="rounded-full bg-slate-200/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {colTasks.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openNewTask(col.id)}
                      title={`Add task to ${col.title}`}
                      className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Cards Stack */}
                  <div className="flex-1 space-y-2.5">
                    {colTasks.length === 0 ? (
                      <div className="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 p-4 text-center dark:border-slate-700/80">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {isDropTarget ? "Drop task here" : "No tasks in this column"}
                        </p>
                        <button
                          type="button"
                          onClick={() => openNewTask(col.id)}
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add a task
                        </button>
                      </div>
                    ) : (
                      colTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onDragStart={handleDragStart}
                          onEdit={openEditTask}
                          onDelete={handleDeleteTask}
                          onQuickMove={handleMoveTask}
                        />
                      ))
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <AnalyticsView tasks={tasks} onSelectTask={openEditTask} />
        )}
      </main>

      {/* Task CRUD Modal */}
      {modalOpen && (
        <TaskModal
          initialTask={editingTask}
          defaultColumn={defaultColumn}
          nextTaskNumber={nextTaskNumber}
          onSave={handleSaveTask}
          onDelete={editingTask ? handleDeleteTask : undefined}
          onClose={() => setModalOpen(false)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-indigo-500/30 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl dark:bg-indigo-600">
          {toast}
        </div>
      )}
    </div>
  );
}
