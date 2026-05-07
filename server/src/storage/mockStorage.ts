/**
 * In-memory mock storage.
 *
 * Implements the full StorageAdapter interface.
 * All data lives in process memory — it resets on every server restart.
 *
 * Architecture note: this module is the ONLY place that knows about
 * the underlying storage mechanism. Controllers and services never
 * touch storage directly; they use the service layer, which calls this.
 *
 * Swapping to Google Drive or a database in Phase 2/3 means:
 *   1. Create a new file implementing StorageAdapter
 *   2. Change the one import in each service
 *   → Zero changes to routes, controllers, or types
 */

import { v4 as uuidv4 } from 'uuid';
import type {
  Project,
  CreateProjectDto,
  UpdateProjectDto,
  Snapshot,
  CreateSnapshotDto,
  StorageAdapter,
} from '@visual-git/shared-types';

class MockStorage implements StorageAdapter {
  private projects = new Map<string, Project>();
  private snapshots = new Map<string, Snapshot>();

  // ── Projects ──────────────────────────────────────────────────────────────

  async getAllProjects(): Promise<Project[]> {
    return Array.from(this.projects.values()).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getProjectById(id: string): Promise<Project | null> {
    return this.projects.get(id) ?? null;
  }

  async createProject(dto: CreateProjectDto): Promise<Project> {
    const now = new Date().toISOString();
    const project: Project = {
      id: uuidv4(),
      name: dto.name,
      description: dto.description ?? '',
      createdAt: now,
      updatedAt: now,
      ownerId: null,
      tags: dto.tags ?? [],
      snapshotCount: 0,
    };
    this.projects.set(project.id, project);
    return project;
  }

  async updateProject(id: string, dto: UpdateProjectDto): Promise<Project | null> {
    const existing = this.projects.get(id);
    if (!existing) return null;
    const updated: Project = {
      ...existing,
      ...dto,
      updatedAt: new Date().toISOString(),
    };
    this.projects.set(id, updated);
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    return this.projects.delete(id);
  }

  // ── Snapshots ─────────────────────────────────────────────────────────────

  async getSnapshotsByProject(projectId: string): Promise<Snapshot[]> {
    return Array.from(this.snapshots.values())
      .filter((s) => s.projectId === projectId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getSnapshotById(id: string): Promise<Snapshot | null> {
    return this.snapshots.get(id) ?? null;
  }

  async createSnapshot(dto: CreateSnapshotDto, projectName: string): Promise<Snapshot> {
    const now = new Date().toISOString();
    const snapshot: Snapshot = {
      id: uuidv4(),
      projectId: dto.projectId,
      message: dto.message ?? 'Snapshot saved',
      authorId: null,
      createdAt: now,
      files: dto.files ?? [],
      parentSnapshotId: null,
      metadata: {
        projectName,
        tags: dto.tags ?? [],
        branchName: 'main',
      },
    };
    this.snapshots.set(snapshot.id, snapshot);

    // Update project's snapshot count and updatedAt
    const project = this.projects.get(dto.projectId);
    if (project) {
      this.projects.set(dto.projectId, {
        ...project,
        snapshotCount: project.snapshotCount + 1,
        updatedAt: now,
      });
    }

    return snapshot;
  }

  async deleteSnapshot(id: string): Promise<boolean> {
    return this.snapshots.delete(id);
  }
}

// Export a singleton — the entire server shares one in-memory store
export const storage = new MockStorage();
