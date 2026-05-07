/**
 * ProjectService
 *
 * Handles all project CRUD operations.
 * In MVP, this calls the Express API. The `apiBase` can be swapped
 * to a mock or a different cloud endpoint with one config change.
 *
 * Mock fallback: if the API is unreachable, the service falls back
 * to an in-memory store so the UI remains usable during development.
 */
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import type { Project, CreateProjectDto } from '../models/project.model';

const MOCK_PROJECTS: Project[] = [
  {
    id: 'mock-1',
    name: 'Brand Identity 2025',
    description: 'Logo, color system, and guidelines for the new rebrand',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    ownerId: null,
    tags: ['design', 'branding'],
    snapshotCount: 5,
  },
  {
    id: 'mock-2',
    name: 'Campaign – Summer Drop',
    description: 'Visual assets for the summer collection campaign',
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    ownerId: null,
    tags: ['campaign', 'photography'],
    snapshotCount: 12,
  },
];

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly apiBase = 'http://localhost:3000';

  // Reactive state — components subscribe via signal()
  readonly projects = signal<Project[]>(MOCK_PROJECTS);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor(private http: HttpClient) {}

  async loadProjects(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await firstValueFrom(
        this.http.get<Project[]>(`${this.apiBase}/projects`)
      );
      this.projects.set(data);
    } catch {
      // API not available — keep mock data, show soft warning
      this.error.set('Using local mock data (API offline)');
    } finally {
      this.loading.set(false);
    }
  }

  async getById(id: string): Promise<Project | undefined> {
    try {
      return await firstValueFrom(
        this.http.get<Project>(`${this.apiBase}/projects/${id}`)
      );
    } catch {
      return this.projects().find((p) => p.id === id);
    }
  }

  async createProject(dto: CreateProjectDto): Promise<Project> {
    try {
      const project = await firstValueFrom(
        this.http.post<Project>(`${this.apiBase}/projects`, dto)
      );
      this.projects.update((list) => [project, ...list]);
      return project;
    } catch {
      // Mock fallback
      const now = new Date().toISOString();
      const project: Project = {
        id: `mock-${Date.now()}`,
        name: dto.name,
        description: dto.description ?? '',
        createdAt: now,
        updatedAt: now,
        ownerId: null,
        tags: dto.tags ?? [],
        snapshotCount: 0,
      };
      this.projects.update((list) => [project, ...list]);
      return project;
    }
  }
}
