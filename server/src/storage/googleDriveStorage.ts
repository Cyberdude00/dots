/**
 * GoogleDriveStorage
 *
 * Implements StorageAdapter using Google Drive as the backend.
 *
 * Folder structure in the user's Drive:
 *   dots/
 *     index.json                    ← list of all project IDs
 *     <projectId>/
 *       project.json                ← project metadata
 *       snapshots/
 *         index.json                ← list of snapshot IDs for this project
 *         <snapshotId>.json         ← one file per snapshot
 *
 * All files are stored as JSON in appDataFolder scope (hidden from user's
 * main Drive view) OR in a visible "Dots" folder depending on config.
 */

import { google, type drive_v3 } from 'googleapis';
import { v4 as uuidv4 } from 'uuid';
import type {
  Project,
  CreateProjectDto,
  UpdateProjectDto,
  Snapshot,
  CreateSnapshotDto,
  StorageAdapter,
} from '@dots/shared-types';

const DOTS_ROOT_NAME = 'Dots';
const MIME_FOLDER = 'application/vnd.google-apps.folder';
const MIME_JSON = 'application/json';

export class GoogleDriveStorage implements StorageAdapter {
  private drive: drive_v3.Drive;
  private rootFolderId: string | null = null;

  constructor(tokens: Record<string, unknown>) {
    const oauth2 = new google.auth.OAuth2(
      process.env['GOOGLE_CLIENT_ID'],
      process.env['GOOGLE_CLIENT_SECRET'],
      process.env['GOOGLE_REDIRECT_URI'],
    );
    oauth2.setCredentials(tokens);
    this.drive = google.drive({ version: 'v3', auth: oauth2 });
  }

  // ── Internal Drive helpers ───────────────────────────────────────────────

  private async getRootFolder(): Promise<string> {
    if (this.rootFolderId) return this.rootFolderId;

    const res = await this.drive.files.list({
      q: `name='${DOTS_ROOT_NAME}' and mimeType='${MIME_FOLDER}' and trashed=false`,
      fields: 'files(id)',
      spaces: 'drive',
    });

    if (res.data.files?.length) {
      this.rootFolderId = res.data.files[0]!.id!;
      return this.rootFolderId;
    }

    const created = await this.drive.files.create({
      requestBody: { name: DOTS_ROOT_NAME, mimeType: MIME_FOLDER },
      fields: 'id',
    });
    this.rootFolderId = created.data.id!;
    return this.rootFolderId;
  }

  private async getOrCreateFolder(name: string, parentId: string): Promise<string> {
    const res = await this.drive.files.list({
      q: `name='${name}' and mimeType='${MIME_FOLDER}' and '${parentId}' in parents and trashed=false`,
      fields: 'files(id)',
    });
    if (res.data.files?.length) return res.data.files[0]!.id!;

    const created = await this.drive.files.create({
      requestBody: { name, mimeType: MIME_FOLDER, parents: [parentId] },
      fields: 'id',
    });
    return created.data.id!;
  }

  private async readJson<T>(fileId: string): Promise<T> {
    const res = await this.drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'json' },
    );
    return res.data as T;
  }

  private async writeJson(
    name: string,
    parentId: string,
    data: unknown,
    existingFileId?: string,
  ): Promise<string> {
    const body = JSON.stringify(data, null, 2);
    const media = { mimeType: MIME_JSON, body };

    if (existingFileId) {
      await this.drive.files.update({ fileId: existingFileId, media });
      return existingFileId;
    }

    const created = await this.drive.files.create({
      requestBody: { name, parents: [parentId], mimeType: MIME_JSON },
      media,
      fields: 'id',
    });
    return created.data.id!;
  }

  private async findFile(name: string, parentId: string): Promise<string | null> {
    const res = await this.drive.files.list({
      q: `name='${name}' and '${parentId}' in parents and trashed=false`,
      fields: 'files(id)',
    });
    return res.data.files?.[0]?.id ?? null;
  }

  private async readIndex(parentId: string, fileName = 'index.json'): Promise<string[]> {
    const fileId = await this.findFile(fileName, parentId);
    if (!fileId) return [];
    try {
      return await this.readJson<string[]>(fileId);
    } catch {
      return [];
    }
  }

  private async writeIndex(parentId: string, ids: string[], fileName = 'index.json'): Promise<void> {
    const existingId = await this.findFile(fileName, parentId);
    await this.writeJson(fileName, parentId, ids, existingId ?? undefined);
  }

  // ── Projects ──────────────────────────────────────────────────────────────

  async getAllProjects(): Promise<Project[]> {
    const rootId = await this.getRootFolder();
    const projectIds = await this.readIndex(rootId);

    const projects = await Promise.all(
      projectIds.map(async (id) => {
        try {
          const projectFolder = await this.getOrCreateFolder(id, rootId);
          const fileId = await this.findFile('project.json', projectFolder);
          if (!fileId) return null;
          return await this.readJson<Project>(fileId);
        } catch {
          return null;
        }
      }),
    );

    return (projects.filter(Boolean) as Project[]).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }

  async getProjectById(id: string): Promise<Project | null> {
    try {
      const rootId = await this.getRootFolder();
      const projectFolder = await this.getOrCreateFolder(id, rootId);
      const fileId = await this.findFile('project.json', projectFolder);
      if (!fileId) return null;
      return await this.readJson<Project>(fileId);
    } catch {
      return null;
    }
  }

  async createProject(dto: CreateProjectDto): Promise<Project> {
    const rootId = await this.getRootFolder();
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

    const projectFolder = await this.getOrCreateFolder(project.id, rootId);
    await this.writeJson('project.json', projectFolder, project);

    const ids = await this.readIndex(rootId);
    await this.writeIndex(rootId, [...ids, project.id]);

    return project;
  }

  async updateProject(id: string, dto: UpdateProjectDto): Promise<Project | null> {
    const existing = await this.getProjectById(id);
    if (!existing) return null;

    const updated: Project = {
      ...existing,
      ...dto,
      updatedAt: new Date().toISOString(),
    };

    const rootId = await this.getRootFolder();
    const projectFolder = await this.getOrCreateFolder(id, rootId);
    const fileId = await this.findFile('project.json', projectFolder);
    await this.writeJson('project.json', projectFolder, updated, fileId ?? undefined);

    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    try {
      const rootId = await this.getRootFolder();
      const res = await this.drive.files.list({
        q: `name='${id}' and mimeType='${MIME_FOLDER}' and '${rootId}' in parents and trashed=false`,
        fields: 'files(id)',
      });
      if (!res.data.files?.length) return false;
      await this.drive.files.delete({ fileId: res.data.files[0]!.id! });

      const ids = await this.readIndex(rootId);
      await this.writeIndex(rootId, ids.filter((i) => i !== id));
      return true;
    } catch {
      return false;
    }
  }

  // ── Snapshots ─────────────────────────────────────────────────────────────

  async getSnapshotsByProject(projectId: string): Promise<Snapshot[]> {
    try {
      const rootId = await this.getRootFolder();
      const projectFolder = await this.getOrCreateFolder(projectId, rootId);
      const snapshotsFolder = await this.getOrCreateFolder('snapshots', projectFolder);
      const snapshotIds = await this.readIndex(snapshotsFolder);

      const snapshots = await Promise.all(
        snapshotIds.map(async (id) => {
          const fileId = await this.findFile(`${id}.json`, snapshotsFolder);
          if (!fileId) return null;
          return await this.readJson<Snapshot>(fileId);
        }),
      );

      return (snapshots.filter(Boolean) as Snapshot[]).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    } catch {
      return [];
    }
  }

  async getSnapshotById(id: string): Promise<Snapshot | null> {
    // Search by filename across all project folders — used for direct lookups
    try {
      const res = await this.drive.files.list({
        q: `name='${id}.json' and trashed=false`,
        fields: 'files(id)',
      });
      if (!res.data.files?.length) return null;
      return await this.readJson<Snapshot>(res.data.files[0]!.id!);
    } catch {
      return null;
    }
  }

  async createSnapshot(dto: CreateSnapshotDto, projectName: string): Promise<Snapshot> {
    const rootId = await this.getRootFolder();
    const projectFolder = await this.getOrCreateFolder(dto.projectId, rootId);
    const snapshotsFolder = await this.getOrCreateFolder('snapshots', projectFolder);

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

    await this.writeJson(`${snapshot.id}.json`, snapshotsFolder, snapshot);

    const ids = await this.readIndex(snapshotsFolder);
    await this.writeIndex(snapshotsFolder, [...ids, snapshot.id]);

    // Update project snapshotCount and updatedAt
    const project = await this.getProjectById(dto.projectId);
    if (project) {
      await this.updateProject(dto.projectId, {
        name: project.name,
        description: project.description,
        tags: project.tags,
      });
      // Patch snapshotCount manually since updateProject only takes name/desc/tags
      const pFileId = await this.findFile('project.json', projectFolder);
      await this.writeJson('project.json', projectFolder, {
        ...project,
        snapshotCount: project.snapshotCount + 1,
        updatedAt: now,
      }, pFileId ?? undefined);
    }

    return snapshot;
  }

  async deleteSnapshot(id: string): Promise<boolean> {
    try {
      const res = await this.drive.files.list({
        q: `name='${id}.json' and trashed=false`,
        fields: 'files(id)',
      });
      if (!res.data.files?.length) return false;
      await this.drive.files.delete({ fileId: res.data.files[0]!.id! });
      return true;
    } catch {
      return false;
    }
  }
}
