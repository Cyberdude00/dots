# Snapshot Format

A snapshot is the atomic unit of Visual Git. It represents a complete, self-contained description of a project's state at a given point in time.

---

## Design Goals

- **Human-readable** — Snapshots are JSON. A developer can open one and understand it immediately.
- **Portable** — A snapshot file contains everything needed to understand what was saved, regardless of what the server knows.
- **Extensible** — Fields added in future phases (`parentSnapshotId`, `branchName`) are present but nullable/defaulted in Phase 1. No breaking changes required.
- **Storage-agnostic** — File references use `storageRef` which is an opaque string. In Phase 1 it's empty. In Phase 2 it becomes a Google Drive file ID. The schema doesn't change.

---

## Full Schema

```ts
interface Snapshot {
  id: string;                    // UUID v4 — globally unique
  projectId: string;             // Reference to parent project
  message: string;               // User-written note (like a commit message)
  authorId: string | null;       // null in Phase 1; user ID in Phase 3+
  createdAt: string;             // ISO 8601 timestamp
  files: FileEntry[];            // Manifest of all files in this snapshot
  parentSnapshotId: string | null; // null for first snapshot; enables history chain
  metadata: SnapshotMetadata;
}

interface FileEntry {
  path: string;        // Relative path within the project, e.g. "assets/logo.png"
  mimeType: string;    // IANA media type, e.g. "image/png"
  sizeBytes: number;   // File size in bytes
  checksum: string;    // SHA-256 of file contents — for integrity verification
  storageRef: string;  // Phase 1: empty string. Phase 2+: Google Drive file ID
}

interface SnapshotMetadata {
  projectName: string;    // Denormalized for readability without a project lookup
  tags: string[];         // User-defined labels
  branchName: string;     // "main" in Phase 1; branch name in Phase 4+
  deviceInfo?: string;    // Optional: "chrome-extension", "web-app", "cli"
}
```

---

## Example Snapshot (Phase 1 — Mock)

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "projectId": "mock-1",
  "message": "Initial brand board layout",
  "authorId": null,
  "createdAt": "2025-05-07T14:32:00.000Z",
  "files": [],
  "parentSnapshotId": null,
  "metadata": {
    "projectName": "Brand Identity 2025",
    "tags": ["design", "branding"],
    "branchName": "main",
    "deviceInfo": "web-app"
  }
}
```

---

## Example Snapshot (Phase 2 — With File Manifest)

```json
{
  "id": "b2c3d4e5-f6a7-8901-bcde-f01234567891",
  "projectId": "proj-abc123",
  "message": "Revised logo — rounded corners, new color palette",
  "authorId": null,
  "createdAt": "2025-06-15T09:14:00.000Z",
  "files": [
    {
      "path": "logo/primary.ai",
      "mimeType": "application/illustrator",
      "sizeBytes": 2483200,
      "checksum": "sha256:3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f",
      "storageRef": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
    },
    {
      "path": "brand-guidelines.pdf",
      "mimeType": "application/pdf",
      "sizeBytes": 512000,
      "checksum": "sha256:4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a",
      "storageRef": "1CyiNWt1YSB6oGNLlcCcAkhnVVrqumlct85PhWF3vqnt"
    }
  ],
  "parentSnapshotId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "metadata": {
    "projectName": "Brand Identity 2025",
    "tags": ["design", "branding", "logo"],
    "branchName": "main",
    "deviceInfo": "chrome-extension"
  }
}
```

---

## History Chain

Snapshots form a singly-linked list via `parentSnapshotId`:

```
null ← Snapshot A ← Snapshot B ← Snapshot C  (latest)
```

In Phase 4, branches will be named head pointers into this chain:

```
null ← A ← B ← C  (main)
              ↑
              └─ D ← E  (branch: "new-layout-idea")
```

No structural changes to the snapshot format are required for this — branches are a separate model.

---

## Checksum Strategy

- Algorithm: **SHA-256**
- Encoding: **hex string**, prefixed with `sha256:`
- In Phase 1: `checksum` is an empty string (no real files)
- In Phase 2: computed client-side using the Web Crypto API before upload
- In Phase 5+: checksums enable efficient diffing (unchanged files have identical checksums)

---

## Versioning

The snapshot format itself is not versioned in Phase 1. If a breaking schema change is needed in the future, a `schemaVersion` field will be added and a migration path will be documented here.
