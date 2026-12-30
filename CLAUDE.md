@AGENTS.md

# my-planner

Personal daily planner web app. Session-only state (no database, no persistence — resets on refresh).

## Intake Flow

1. **Habits** (step 1) — toggle Gym / Reading. Selecting creates real tasks under the "habit" category. Reading creates two tasks: "Reading — 30 min" and "Reading — 15 min". After first selection, subsequent visits skip to step 2.
2. **Tasks** (step 2) — add tasks by category with deadline (none/soft/hard), event type tags (productive/social/flexible), and optional notes.
3. "Start My Day" → redirects to `/checklist`.

## State Management

All state lives in `PlannerContext` (`src/components/planner/PlannerContext.tsx`) — a React context provider mounted in `AppShell`. No persistence. Timer state uses `startedAt` timestamps so it survives tab navigation (but not refresh).

## Layout

- `AppShell` (`src/components/layout/AppShell.tsx`) — flex row: sidebar + main content
- `Sidebar` (`src/components/layout/Sidebar.tsx`) — 14rem, 7 nav links, active state via `usePathname()`
- Theme: light, Structured.app-inspired. Design tokens in `src/app/globals.css`.

## Key Patterns

- Page files are thin server components that import a single `'use client'` view component
- All interactivity is in client components
- Drag & drop (Eisenhower matrix) uses `@dnd-kit/core` with `useDraggable`/`useDroppable`
- Deep Focus Timer is a stopwatch (counts up), break = 20% of work time
- Activity Log tracks task switches and warns when context-switching is high (>6 switches)
