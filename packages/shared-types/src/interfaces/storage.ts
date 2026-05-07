/**
 * Storage adapter interface.
 *
 * All storage implementations (mock in-memory, Google Drive, database)
 * must satisfy this contract. This is the key abstraction that allows
 * Phase 1 mock storage to be swapped in Phase 2 without changing any
 * business logic.
 */
import type { Project, CreateProjectDto, UpdateProjectDto } from '../models/project.js';
import type { Snapshot, CreateSnapshotDto } from '../models/snapshot.js';

export interface ProjectStorageAdapter {
  getAllProjects(): Promise<Project[]>;
  getProjectById(id: string): Promise<Project | null>;
  createProject(dto: CreateProjectDto): Promise<Project>;
  updateProject(id: string, dto: UpdateProjectDto): Promise<Project | null>;
  deleteProject(id: string): Promise<boolean>;
}

export interface SnapshotStorageAdapter {
  getSnapshotsByProject(projectId: string): Promise<Snapshot[]>;
  getSnapshotById(id: string): Promise<Snapshot | null>;
  createSnapshot(dto: CreateSnapshotDto, projectName: string): Promise<Snapshot>;
  deleteSnapshot(id: string): Promise<boolean>;
}

/** Unified storage adapter combining both concerns */
export interface StorageAdapter
  extends ProjectStorageAdapter,
    SnapshotStorageAdapter {}
