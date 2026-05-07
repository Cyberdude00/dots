/**
 * Snapshot model.
 *
 * A snapshot is a point-in-time save of a project's state.
 * Think of it as a Git commit, but with no diff engine — it captures
 * the complete declared state of a project at a given moment.
 *
 * Future: snapshots will reference actual file blobs stored in Google Drive.
 * For now, `files` holds a mock manifest.
 */

/** Represents a single file entry inside a snapshot */
export interface FileEntry {
  path: string;          // Relative path within the project
  mimeType: string;      // e.g. "image/png", "application/json"
  sizeBytes: number;
  checksum: string;      // SHA-256 of file contents (mock: empty string)
  storageRef: string;    // Future: Google Drive file ID or URL
}

/** The full snapshot schema */
export interface Snapshot {
  id: string;            // UUID v4
  projectId: string;
  message: string;       // User-written note, like a commit message
  authorId: string | null;
  createdAt: string;     // ISO 8601
  files: FileEntry[];
  metadata: SnapshotMetadata;
  parentSnapshotId: string | null; // Future: enables branch/history chains
}

/** Additional metadata attached to a snapshot */
export interface SnapshotMetadata {
  projectName: string;
  tags: string[];
  branchName: string;    // Default: "main" — reserved for Phase 4
  deviceInfo?: string;   // Optional: where snapshot was taken from
}

/** Payload to create a snapshot */
export interface CreateSnapshotDto {
  projectId: string;
  message?: string;
  files?: FileEntry[];
  tags?: string[];
}
