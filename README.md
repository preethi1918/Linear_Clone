# Linear Clone — Project Management & Issue Tracking

**Linear Clone** is a keyboard-first project management and issue-tracking platform inspired by [Linear](https://linear.app), built by hackathon team **TriNex**.

## Features Implemented

- **Authentication flows**: Sign in, sign up, forgot/reset password, logout, protected routes, and one-click sample workspace access.
- **Multi-workspace isolation**: Create, switch, and configure workspaces with independent projects, issues, cycles, labels, notifications, and members.
- **Dashboard overview**: Live KPI metrics, assigned issues queue, project progress bars, active cycle summary, upcoming deadlines, and recent activity feed.
- **Project management**: Create, edit, and delete projects (with confirmation), grid and list views, and project detail pages with List, Kanban Board, and Activity tabs.
- **Issue management**: Full CRUD with sequential workspace identifiers (e.g., `TRI-001`), inline editing drawer, status/priority/assignee/project/cycle/due-date/label controls, duplicate, delete with confirmation, comments, and activity history.
- **Interactive Kanban & List views**: Drag-and-drop board across 5 columns (`Backlog`, `Todo`, `In Progress`, `Done`, `Cancelled`) using `@dnd-kit/core`, sortable responsive list view, saved triage presets, multi-facet filtering, and CSV export.
- **Cycles**: Active, upcoming, and completed sprints with create/edit/delete, completion tracking, and quick issue assignment.
- **Notifications & activity**: Unread badge count, notification popover with mark-read and mark-all-read, and workspace activity tracking.
- **Team & Settings**: Member directory with Owner/Admin/Member role management, invite/remove flows, profile editor, Light/Dark/System theme switching, workspace details, and custom label management.
- **Keyboard shortcuts**: `/` or `Cmd/Ctrl+K` for global command search, `C` to create an issue, `G` then `P` for Projects, `G` then `I` for Views, and `Escape` to close modals/drawers.

## Current Persistence Status

Because Firebase setup was declined during provisioning, **all application data, user accounts, and sessions currently persist locally in the browser (`localStorage`)** with automatic cross-tab synchronization via the `storage` event.

Not yet connected:
- Firebase Authentication (Email/Password & Google Sign-In)
- Cloud Firestore database & real-time cloud listeners
- Firestore Security Rules & Indexes
- Firebase Hosting deployment

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
