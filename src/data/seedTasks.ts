import type { Task } from "../types/kanban";

function offsetDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().slice(0, 10);
}

export function createSeedTasks(): Task[] {
  return [
    {
      id: "tsk-101",
      key: "DEV-101",
      title: "Implement WebSocket live telemetry reconnection backoff",
      description:
        "Add exponential backoff with jitter when WebSocket disconnects, plus a visible reconnecting banner in the header.",
      columnId: "in_progress",
      priority: "urgent",
      dueDate: offsetDate(1),
      tags: ["frontend", "realtime", "resilience"],
      assignee: "Alex",
      subtasks: [
        { id: "st-1", title: "Add backoff utility with max 30s cap", completed: true },
        { id: "st-2", title: "Display reconnecting status badge", completed: true },
        { id: "st-3", title: "Write unit tests for disconnect recovery", completed: false },
      ],
      createdAt: offsetDate(-4),
    },
    {
      id: "tsk-102",
      key: "DEV-102",
      title: "Migrate Postgres connection pooling to PgBouncer transaction mode",
      description:
        "Reduce idle connection overhead during peak webhook bursts and verify prepared statement compatibility.",
      columnId: "code_review",
      priority: "high",
      dueDate: offsetDate(2),
      tags: ["backend", "database", "infra"],
      assignee: "Maya",
      subtasks: [
        { id: "st-4", title: "Configure transaction pooling in staging", completed: true },
        { id: "st-5", title: "Run k6 load test at 2,500 req/s", completed: true },
        { id: "st-6", title: "Complete DBA sign-off review", completed: false },
      ],
      createdAt: offsetDate(-6),
    },
    {
      id: "tsk-103",
      key: "DEV-103",
      title: "Design keyboard command palette (Cmd+K) for quick navigation",
      description:
        "Allow users to jump between boards, create tasks, and toggle theme using keyboard shortcuts.",
      columnId: "backlog",
      priority: "medium",
      dueDate: offsetDate(6),
      tags: ["ux", "frontend"],
      assignee: "Sam",
      subtasks: [
        { id: "st-7", title: "Spec shortcut bindings & focus trap", completed: true },
        { id: "st-8", title: "Build fuzzy command matcher", completed: false },
      ],
      createdAt: offsetDate(-3),
    },
    {
      id: "tsk-104",
      key: "DEV-104",
      title: "Audit RBAC tenant isolation on invoice export endpoints",
      description:
        "Verify every org-scoped query enforces session.orgId and add regression integration tests against IDOR.",
      columnId: "in_progress",
      priority: "urgent",
      dueDate: offsetDate(-1),
      tags: ["security", "backend"],
      assignee: "Jordan",
      subtasks: [
        { id: "st-9", title: "Review all /api/v1/invoices route handlers", completed: true },
        { id: "st-10", title: "Add cross-tenant 403 test assertions", completed: false },
      ],
      createdAt: offsetDate(-5),
    },
    {
      id: "tsk-105",
      key: "DEV-105",
      title: "Optimize Docker multi-stage build cache for CI runners",
      description:
        "Split dependency installation layer from app source copy so GitHub Actions builds finish under 90 seconds.",
      columnId: "done",
      priority: "medium",
      dueDate: offsetDate(-2),
      tags: ["devops", "ci"],
      assignee: "Maya",
      subtasks: [
        { id: "st-11", title: "Enable BuildKit registry cache", completed: true },
        { id: "st-12", title: "Benchmark cold vs warm build duration", completed: true },
      ],
      createdAt: offsetDate(-8),
    },
    {
      id: "tsk-106",
      key: "DEV-106",
      title: "Add CSV & JSON export to analytics summary view",
      description:
        "Enable product managers to download sprint completion snapshots directly from the browser.",
      columnId: "code_review",
      priority: "low",
      dueDate: offsetDate(4),
      tags: ["frontend", "analytics"],
      assignee: "Alex",
      subtasks: [
        { id: "st-13", title: "Implement JSON serializer & file trigger", completed: true },
        { id: "st-14", title: "Verify Safari download compatibility", completed: true },
      ],
      createdAt: offsetDate(-4),
    },
    {
      id: "tsk-107",
      key: "DEV-107",
      title: "Set up automated Playwright smoke tests for checkout flow",
      description:
        "Run headless Chromium tests on every PR targeting main to catch broken payment forms early.",
      columnId: "backlog",
      priority: "high",
      dueDate: offsetDate(5),
      tags: ["testing", "ci"],
      assignee: "Sam",
      subtasks: [
        { id: "st-15", title: "Create Stripe test-mode fixture helpers", completed: false },
        { id: "st-16", title: "Wire Playwright HTML report artifact", completed: false },
      ],
      createdAt: offsetDate(-2),
    },
    {
      id: "tsk-108",
      key: "DEV-108",
      title: "Ship dark mode theme persistence with zero FOUC",
      description:
        "Synchronize Tailwind dark class with localStorage on initial render and add accessible toggle control.",
      columnId: "done",
      priority: "low",
      dueDate: offsetDate(-3),
      tags: ["ux", "frontend"],
      assignee: "Jordan",
      subtasks: [
        { id: "st-17", title: "Persist preference in localStorage", completed: true },
        { id: "st-18", title: "Verify WCAG AA contrast on dark surfaces", completed: true },
      ],
      createdAt: offsetDate(-9),
    },
    {
      id: "tsk-109",
      key: "DEV-109",
      title: "Integrate rate limiting middleware on public AI endpoints",
      description:
        "Add sliding-window token bucket limiter (60 req/min per API key) with standard Retry-After headers.",
      columnId: "done",
      priority: "high",
      dueDate: offsetDate(-1),
      tags: ["security", "backend", "api"],
      assignee: "Maya",
      subtasks: [
        { id: "st-19", title: "Implement Redis sliding window script", completed: true },
        { id: "st-20", title: "Return structured 429 JSON error body", completed: true },
      ],
      createdAt: offsetDate(-7),
    },
    {
      id: "tsk-110",
      key: "DEV-110",
      title: "Document webhook signature verification SDK examples",
      description:
        "Provide copy-paste TypeScript and Python HMAC-SHA256 verification snippets in developer docs.",
      columnId: "backlog",
      priority: "low",
      dueDate: offsetDate(9),
      tags: ["docs", "api"],
      assignee: "Alex",
      subtasks: [],
      createdAt: offsetDate(-1),
    },
  ];
}
