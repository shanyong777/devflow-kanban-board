# DevFlow — Interactive Engineering Kanban Board

**Live Demo:** https://shanyong777.github.io/devflow-kanban-board/

A fast, zero-backend, Linear/Trello-inspired project & sprint management web app built with **React 19, TypeScript, Vite, Tailwind CSS v4, and Lucide Icons**. Runs 100% in the browser with automatic `localStorage` persistence, drag-and-drop workflow management, live sprint analytics, and portable JSON import/export.

## Interactive Features

- **Drag-and-Drop + Quick-Move Columns:** Drag tasks smoothly across `Backlog`, `In Progress`, `Code Review`, and `Done`, or use one-click `←` / `→` quick-move controls on every card.
- **Full Task CRUD & Subtask Checklists:** Create, edit, and delete tasks with auto-incrementing keys (`DEV-101`), priority badges (`Urgent`, `High`, `Medium`, `Low`), due dates with overdue warnings, assignees, tag chips, and interactive subtask progress bars.
- **Real-Time Search & Multi-Facet Filtering:** Filter instantaneously by title, key, description, subtask text, priority, tag, or overdue status.
- **Live Sprint Analytics View:** Switch to the **Analytics** tab for live-computed completion rate, workflow stage distribution bar chart, priority breakdown, tag workload, and clickable upcoming/overdue deadlines.
- **JSON Import / Export & Reset Demo Data:** Back up or share board states as JSON files, import saved snapshots, or restore the seeded 10-task engineering sprint anytime.
- **Dark & Light Mode:** Persistent dark-first UI with instant theme switching.

## Architecture Notes

- **Zero External State Library Overhead:** Clean unidirectional React 19 state synchronized to `localStorage` (`devflow_kanban_tasks_v1`) with resilient JSON parsing fallback.
- **Static GitHub Pages Ready:** Configured with relative asset base (`base: "./"`) in `vite.config.ts` and automatic CI/CD deployment via `.github/workflows/deploy.yml`.

## Local Development

```bash
git clone https://github.com/shanyong777/devflow-kanban-board.git
cd devflow-kanban-board
npm install
npm run dev
```

### Typecheck & Production Build
```bash
npm run typecheck
npm run build
npm run preview
```

## License

MIT — see [LICENSE](./LICENSE).
