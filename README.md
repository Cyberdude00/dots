# Dots

> Collaborative snapshot-based versioning for creative teams — no Git knowledge required.

---

## Vision

Creative teams — designers, photographers, video editors, directors — work with large files and fast-moving projects. They need version control, but they don't need Git. Dots gives them the *feeling* of Git (save a version, go back in time, branch ideas) through a dead-simple visual interface.

The core insight: **creative professionals think in snapshots, not commits.** Dots speaks their language.

---

## MVP Goals (Phase 1)

The MVP focuses exclusively on proving the core loop:

1. **Create a project** — name it, describe it
2. **Save a snapshot** — one click, with an optional message
3. **Browse history** — see all saved versions in a timeline
4. **Restore a version** — return the project to any past snapshot
5. **Local mock storage** — no backend dependencies, works offline

---

## Repository Structure

```
dots/
├── apps/
│   ├── web-angular/        # Angular 17+ PWA — main user interface
│   └── extension/          # Chrome Extension MV3 — quick-save from browser
├── server/                 # Node.js + Express API (TypeScript)
├── packages/
│   └── shared-types/       # Shared TypeScript interfaces & schemas
├── docs/                   # Architecture, roadmap, snapshot format docs
├── .env.example
├── tsconfig.base.json      # Base TS config inherited by all packages
└── package.json            # npm workspaces root
```

---

## Tech Stack

| Layer       | Technology                    |
|-------------|-------------------------------|
| Frontend    | Angular 17+ (standalone components) |
| Backend     | Node.js + Express + TypeScript |
| Shared      | TypeScript interfaces (npm workspace package) |
| Extension   | Chrome Extension Manifest V3  |
| Storage     | In-memory mock → Google Drive (Phase 2) |
| Monorepo    | npm workspaces                |

---

## Getting Started

### Prerequisites
- Node.js 20+
- npm 10+

### Install

```bash
git clone https://github.com/your-org/dots.git
cd dots
npm install
```

### Run (development)

```bash
# Start backend + frontend simultaneously
npm run dev

# Or individually:
npm run dev:server     # Express API on http://localhost:3000
npm run dev:web        # Angular app on http://localhost:4200
```

### Build

```bash
npm run build
```

---

## Architecture Overview

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for a detailed breakdown.

### Key Decisions

**Monorepo with npm workspaces** — Keeps shared types in sync without a separate publish step. The `packages/shared-types` package is the single source of truth for all data schemas.

**Standalone Angular components** — Avoids NgModules. Each component declares its own imports. Easier to reason about, easier to lazy-load.

**Mock storage first** — The `server` uses in-memory storage behind a `StorageAdapter` interface. Swapping to Google Drive (Phase 2) or a database (Phase 3) requires only implementing the interface, not rewriting business logic.

**Express over NestJS** — Deliberate simplicity for MVP. The controller/service split is already in place to migrate to NestJS if the project scales.

---

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md) for detailed phases.

| Phase | Focus | Status |
|-------|-------|--------|
| 1 | Snapshots, restore, local history | ✅ Done |
| 2 | Google Drive sync | 🔄 In progress |
| 3 | Users, teams, invites | Planned |
| 4 | Branches | Planned |
| 5 | Visual compare | Planned |
| 6 | Intelligent visual merges | Planned |
| 7 | Media & video workflows | Planned |

---

## Why Snapshots First?

Branches and merges are powerful but complex. For a creative team saving a Figma project or a video cut, the most valuable feature is simply: *"I can go back."* Snapshots solve this with zero learning curve.

Once users trust the system, branches become natural: *"I want to try this layout idea without losing my current version."* But that trust must come first.

---

## Snapshot Format

See [docs/SNAPSHOT_FORMAT.md](docs/SNAPSHOT_FORMAT.md).

A snapshot is intentionally simple:
- Unique ID (UUID)
- Timestamp
- Author (future: user ID)
- Message (optional commit-style note)
- Project ID reference
- File manifest (list of files + their state)
- Metadata (project name, tags)

---

## Google Drive Strategy

In Phase 2, snapshots are serialized to JSON and stored in a dedicated `Dots/` folder inside the user's Google Drive. Each project gets a subfolder. Each snapshot is a JSON file.

**Already implemented:**
- `GoogleDriveStorage` — full `StorageAdapter` implementation backed by Drive
- `storageFactory` — automatically routes each request to Drive (if connected) or mock storage
- OAuth 2.0 flow — connect / disconnect from the Chrome extension popup
- Config validation — server warns on startup if credentials are missing
- Chrome extension — "Connect Drive" button with live status indicator

**Setup:** See [docs/GOOGLE_OAUTH_SETUP.md](docs/GOOGLE_OAUTH_SETUP.md) for step-by-step Google Cloud Console instructions.

This approach:
- Requires no custom cloud infrastructure
- Works offline with sync-on-reconnect
- Gives users full ownership of their data
- Is trivially auditable (they can open the JSON files)

---

## Future: Media & Video Workflows

Phase 7 will extend snapshots to support:
- Binary file references (video, PSD, AI files)
- Delta compression for large media
- Preview thumbnails stored alongside snapshots
- Integration with frame.io / Adobe workflows

The architecture is designed to accommodate this: the `StorageAdapter` interface and `FileManifest` type are file-type agnostic from day one.

---

## Contributing

This project is in early MVP stage. Architecture discussions and PRs welcome.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before submitting significant changes.

---

## License

MIT
