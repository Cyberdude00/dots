# Roadmap

Visual Git is designed to grow from a simple snapshot tool into a full visual collaboration platform for creative teams. Each phase is self-contained and delivers standalone value.

---

## Phase 1 — Snapshots & Local History ✅ Current

**Goal:** Prove the core loop. Make it feel magical to save and restore.

- [x] Create projects
- [x] Save snapshots with optional message
- [x] Browse version history (timeline view)
- [x] Restore a version (Phase 1: UI acknowledgment; Phase 2: full restore)
- [x] In-memory mock storage
- [x] Chrome extension skeleton
- [x] Angular SPA with landing, dashboard, history pages
- [x] Express API with clean controller/service/storage layering
- [x] Shared TypeScript types across all packages

---

## Phase 2 — Google Drive Integration

**Goal:** Snapshots persist across sessions and devices. Zero infrastructure cost.

- [ ] OAuth 2.0 flow for Google Drive
- [ ] `GoogleDriveStorage` implementing `StorageAdapter`
- [ ] Snapshot JSON serialization → Drive folder structure
- [ ] Offline detection + sync-on-reconnect
- [ ] File manifest with binary asset references (Drive file IDs)
- [ ] Chrome extension OAuth token management
- [ ] Drive folder picker for project root

**Storage structure in Drive:**
```
visual-git/
  <projectId>/
    project.json          ← project metadata
    snapshots/
      <snapshotId>.json   ← one file per snapshot
```

---

## Phase 3 — Users, Projects & Teams

**Goal:** Multiple people can collaborate on the same project.

- [ ] User accounts (email + password, then OAuth)
- [ ] JWT-based auth on all API endpoints
- [ ] Project ownership model
- [ ] Team invites (email-based)
- [ ] Role system: Owner / Editor / Viewer
- [ ] Activity feed per project
- [ ] Notifications (new snapshot, team invite)

---

## Phase 4 — Branches

**Goal:** Explore ideas in parallel without risk.

- [ ] `Branch` model — named pointer to a snapshot
- [ ] Create branch from any snapshot
- [ ] Switch active branch
- [ ] Branch list view in dashboard
- [ ] `branchName` shown in history timeline
- [ ] Delete branch (with confirmation)

**Architecture note:** The foundation is already in place. `Snapshot.parentSnapshotId` forms a linked list. A branch is just a named head pointer.

---

## Phase 5 — Visual Compare

**Goal:** See exactly what changed between any two versions.

- [ ] Select two snapshots to compare
- [ ] Side-by-side diff view for text/JSON files
- [ ] Image overlay diff (opacity slider) for image files
- [ ] File list diff (added / removed / modified)
- [ ] Highlight changed regions

---

## Phase 6 — Intelligent Visual Merges

**Goal:** Combine changes from two branches with visual conflict resolution.

- [ ] Three-way snapshot merge UI
- [ ] Conflict detection (file-level, then region-level)
- [ ] Visual conflict resolver (choose left / right / both)
- [ ] Merge commit snapshot
- [ ] Merge history in timeline

---

## Phase 7 — Media & Video Workflows

**Goal:** First-class support for binary creative assets.

- [ ] Binary file delta compression (for large PSDs, AI files)
- [ ] Preview thumbnail generation per snapshot
- [ ] Video timeline integration (in/out points per version)
- [ ] frame.io / Adobe workflow hooks
- [ ] Large file chunked upload to Drive
- [ ] Media viewer with version scrubbing

---

## Non-Goals (Intentional Scope Limits)

These are explicitly out of scope to maintain focus:

- **Full Git compatibility** — Visual Git is not a Git wrapper. It does not use `.git` internals.
- **Code review workflows** — This is for creative files, not source code.
- **Self-hosted infrastructure** — Google Drive is the storage layer. No S3, no custom object storage (until later phases).
- **Mobile apps** — Web + extension first. Mobile is Phase 8+.
