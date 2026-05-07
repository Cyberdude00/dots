# Architecture

## Overview

Visual Git is a monorepo structured around three pillars:

1. **A thin backend** that owns data and enforces the storage contract
2. **An Angular SPA** that provides the full user experience
3. **A Chrome extension** that lets users save snapshots from anywhere

Everything is connected by **shared TypeScript types** in `packages/shared-types`, which is the single source of truth for all data schemas.

---

## Monorepo Structure

```
visual-git/
├── apps/
│   ├── web-angular/        # Angular 17+ SPA
│   └── extension/          # Chrome Extension MV3
├── server/                 # Node.js + Express API
├── packages/
│   └── shared-types/       # Shared TS interfaces (npm workspace pkg)
├── docs/                   # This folder
├── tsconfig.base.json      # Inherited by all packages
└── package.json            # npm workspaces root
```

npm workspaces are used to link packages locally without publishing. `@visual-git/shared-types` is imported by both `server` and `apps/web-angular` and always reflects the latest type definitions.

---

## Backend Architecture

```
server/src/
├── index.ts              # Entry point — starts HTTP server
├── app.ts                # Express app, middleware, route mounting
├── routes/
│   ├── projects.ts       # CRUD for projects
│   ├── snapshots.ts      # Create/read/delete snapshots
│   └── history.ts        # Enriched history view per project
├── controllers/
│   ├── projectController.ts
│   └── snapshotController.ts
├── services/
│   ├── projectService.ts
│   └── snapshotService.ts
└── storage/
    └── mockStorage.ts    # In-memory StorageAdapter implementation
```

### Layering Rules

| Layer | Knows about | Does NOT know about |
|-------|-------------|---------------------|
| Route | HTTP (req/res) | Business logic |
| Controller | HTTP parsing + response shaping | Storage |
| Service | Business logic | HTTP |
| Storage | Data persistence | Business logic |

Controllers delegate all logic to services. Services delegate all persistence to the storage adapter. This layering makes it trivial to unit test services in isolation.

### StorageAdapter Pattern

```ts
interface StorageAdapter {
  getAllProjects(): Promise<Project[]>
  getProjectById(id: string): Promise<Project | null>
  createProject(dto: CreateProjectDto): Promise<Project>
  // ... etc
}
```

`MockStorage` implements this interface and stores data in Maps. In Phase 2, a `GoogleDriveStorage` class will implement the same interface and plug in without any other changes.

---

## Frontend Architecture

```
apps/web-angular/src/app/
├── app.component.ts        # Root component — router outlet + navbar
├── app.config.ts           # App-level providers (router, http, animations)
├── app.routes.ts           # Lazy-loaded route definitions
├── components/
│   └── navbar/
├── models/                 # Local TS types (mirrors shared-types)
├── services/
│   ├── project.service.ts  # Project state + API calls
│   └── snapshot.service.ts # Snapshot state + API calls
└── pages/
    ├── landing/            # Marketing/intro page
    ├── dashboard/          # Project list + Save Snapshot
    └── history/            # Version timeline for a project
```

### Key Decisions

**Standalone components** — No NgModules anywhere. Every component declares its own imports. This is the Angular 17 recommended approach and dramatically reduces boilerplate.

**Signals for state** — Services expose `signal()` for reactive state instead of BehaviorSubjects. Components read signals directly in templates via Angular's signal-based change detection.

**Mock fallback in services** — If the API is unreachable, services fall back to in-memory mock data. This means the UI is always usable during development without needing the backend running.

**Lazy-loaded routes** — All pages use `loadComponent()` for code splitting. The landing page loads independently from the dashboard and history pages.

---

## Extension Architecture

```
apps/extension/
├── manifest.json     # Chrome Extension MV3 manifest
├── background.js     # Service worker — lifecycle events, future messaging
├── popup.html        # Extension popup UI
├── popup.js          # Popup logic — loads projects, posts snapshots
└── popup.css         # Popup styles
```

The extension communicates directly with the local API (`http://localhost:3000`). In Phase 2, it will use OAuth to authenticate against the cloud API.

---

## Data Flow

### Save Snapshot (web)

```
User clicks "Save Snapshot"
  → DashboardComponent.saveSnapshot()
  → SnapshotService.saveSnapshot(dto)
  → POST /snapshots { projectId, message }
  → snapshotController.create()
  → snapshotService.create(dto)
  → storage.createSnapshot(dto, projectName)
  ← Snapshot returned and added to signal
```

### Save Snapshot (extension)

```
User selects project, clicks save
  → popup.js fetch POST /snapshots
  → Same backend path as above
  ← Status feedback shown in popup
```

---

## Future Architecture Considerations

### Google Drive (Phase 2)

A `GoogleDriveStorage` class will implement `StorageAdapter`. Snapshots will be serialized to JSON and stored in `visual-git/<projectId>/<snapshotId>.json` inside the user's Drive. The `StorageAdapter` interface already accommodates async operations throughout, so no interface changes are needed.

### Auth (Phase 3)

JWT middleware will be added to Express routes. The Angular app will store tokens via an `AuthService`. No existing route logic changes — just middleware insertion.

### Branches (Phase 4)

The `Snapshot.parentSnapshotId` field is already present and nullable. A branch is just a named pointer to a snapshot. The history chain is already a linked list — branches require only a `Branch` model and updated history traversal.

### Real-time (Phase 5+)

Socket.io or Server-Sent Events will be layered on top of the existing Express app. The Angular services will subscribe to events alongside their existing HTTP calls.
