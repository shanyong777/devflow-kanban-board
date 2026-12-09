import { AlertCircle, CheckCircle2, Clock, Layers } from "lucide-react";
import { COLUMNS, PRIORITY_META, type Priority, type Task } from "../types/kanban";

interface AnalyticsViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

export function AnalyticsView({ tasks, onSelectTask }: AnalyticsViewProps) {
  const totalTasks = tasks.length;
  const doneCount = tasks.filter((t) => t.columnId === "done").length;
  const completionPct = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

  const totalSubtasks = tasks.reduce((sum, t) => sum + t.subtasks.length, 0);
  const doneSubtasks = tasks.reduce(
    (sum, t) => sum + t.subtasks.filter((s) => s.completed).length,
    0
  );
  const subtaskPct = totalSubtasks > 0 ? Math.round((doneSubtasks / totalSubtasks) * 100) : 0;

  const today = new Date().toISOString().slice(0, 10);
  const overdueTasks = tasks.filter(
    (t) => Boolean(t.dueDate) && t.dueDate < today && t.columnId !== "done"
  );

  const colCounts = COLUMNS.map((col) => ({
    ...col,
    count: tasks.filter((t) => t.columnId === col.id).length,
  }));
  const maxColCount = Math.max(1, ...colCounts.map((c) => c.count));

  const priorityOrder: Priority[] = ["urgent", "high", "medium", "low"];
  const priorityCounts = priorityOrder.map((p) => ({
    id: p,
    ...PRIORITY_META[p],
    count: tasks.filter((t) => t.priority === p).length,
  }));

  const tagMap = new Map<string, number>();
  for (const t of tasks) {
    for (const tag of t.tags) {
      tagMap.set(tag, (tagMap.get(tag) ?? 0) + 1);
    }
  }
  const topTags = [...tagMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  const upcomingTasks = tasks
    .filter((t) => Boolean(t.dueDate) && t.columnId !== "done")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Sprint Tasks</span>
            <Layers className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{totalTasks}</div>
          <p className="mt-1 text-xs text-slate-500">{doneCount} completed across all columns</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Board Completion Rate</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {completionPct}%
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${completionPct}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Subtask Checklist Progress</span>
            <Clock className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{subtaskPct}%</div>
          <p className="mt-1 text-xs text-slate-500">
            {doneSubtasks} / {totalSubtasks} checklist items finished
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Overdue Tasks</span>
            <AlertCircle className="h-4 w-4 text-rose-500" />
          </div>
          <div
            className={`mt-2 text-3xl font-bold ${
              overdueTasks.length > 0 ? "text-rose-500" : "text-slate-900 dark:text-white"
            }`}
          >
            {overdueTasks.length}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {overdueTasks.length > 0 ? "Needs immediate attention" : "All active deadlines on track"}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Column Distribution Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Tasks by Workflow Stage
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live work-in-progress distribution across board columns
          </p>

          <div className="mt-6 flex h-52 items-end justify-around gap-4 px-2">
            {colCounts.map((col) => {
              const heightPct = Math.max(8, Math.round((col.count / maxColCount) * 100));
              return (
                <div key={col.id} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {col.count}
                  </span>
                  <div className="w-full max-w-[68px] flex-1 flex items-end rounded-xl bg-slate-100/80 dark:bg-slate-800/60 overflow-hidden">
                    <div
                      className={`w-full rounded-t-xl transition-all duration-500 ${col.dotColor}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-center text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    {col.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Priority Breakdown
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Share of work categorized by urgency tier
          </p>

          <div className="mt-6 space-y-4">
            {priorityCounts.map((p) => {
              const pct = totalTasks > 0 ? Math.round((p.count / totalTasks) * 100) : 0;
              return (
                <div key={p.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200">{p.label}</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {p.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: p.chartColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Tags & Deadlines */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Workload by Tag
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {topTags.length === 0 ? (
              <p className="text-xs text-slate-500">No tags assigned yet.</p>
            ) : (
              topTags.map(([tag, count]) => (
                <div
                  key={tag}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950"
                >
                  <span className="font-medium text-slate-700 dark:text-slate-200">#{tag}</span>
                  <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Upcoming & Overdue Deadlines
          </h3>
          <div className="mt-4 space-y-2">
            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-slate-500">No open tasks with due dates.</p>
            ) : (
              upcomingTasks.map((task) => {
                const overdue = task.dueDate < today;
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onSelectTask(task)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-left text-xs hover:border-indigo-400 dark:border-slate-800 dark:hover:border-indigo-500 transition-colors"
                  >
                    <div className="truncate">
                      <span className="mr-2 font-mono text-slate-400">{task.key}</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {task.title}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        overdue
                          ? "bg-rose-500/15 text-rose-500"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {overdue ? `Overdue · ${task.dueDate}` : task.dueDate}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
