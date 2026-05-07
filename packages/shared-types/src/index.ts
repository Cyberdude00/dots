/**
 * Public API of @visual-git/shared-types
 *
 * Import everything from this barrel file, never from deep paths.
 * This gives us freedom to reorganize internals without breaking consumers.
 */
export type {
  Project,
  CreateProjectDto,
  UpdateProjectDto,
} from './models/project.js';

export type {
  Snapshot,
  SnapshotMetadata,
  FileEntry,
  CreateSnapshotDto,
} from './models/snapshot.js';

export type {
  ProjectStorageAdapter,
  SnapshotStorageAdapter,
  StorageAdapter,
} from './interfaces/storage.js';
