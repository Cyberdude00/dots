import { Component, OnInit, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../services/project.service';
import { SnapshotService } from '../../services/snapshot.service';
import type { Project } from '../../models/project.model';

@Component({
  selector: 'dots-dashboard',
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <div class="container dashboard">
      <!-- Header -->
      <div class="dash-header">
        <div>
          <h1>Dashboard</h1>
          <p class="text-secondary text-sm mt-1">Manage your projects and snapshots.</p>
        </div>
        <button class="btn btn-primary" (click)="showNewProject.set(true)">
          + New Project
        </button>
      </div>

      <!-- API status banner -->
      @if (projectService.error()) {
        <div class="banner-warning">
          ⚠ {{ projectService.error() }}
        </div>
      }

      <!-- New project form -->
      @if (showNewProject()) {
        <div class="card new-project-form">
          <h3>Create Project</h3>
          <input
            class="input"
            [(ngModel)]="newName"
            placeholder="Project name"
            (keydown.enter)="createProject()"
          />
          <input
            class="input mt-2"
            [(ngModel)]="newDesc"
            placeholder="Short description (optional)"
          />
          <div class="form-actions mt-3">
            <button class="btn btn-primary" (click)="createProject()" [disabled]="!newName.trim()">
              Create
            </button>
            <button class="btn btn-secondary" (click)="cancelNew()">Cancel</button>
          </div>
        </div>
      }

      <!-- Projects list -->
      @if (projectService.loading()) {
        <p class="text-secondary">Loading projects…</p>
      } @else if (projectService.projects().length === 0) {
        <div class="empty-state card">
          <p>No projects yet.</p>
          <button class="btn btn-primary mt-3" (click)="showNewProject.set(true)">Create your first project</button>
        </div>
      } @else {
        <div class="projects-grid">
          @for (project of projectService.projects(); track project.id) {
            <div class="project-card card">
              <div class="project-card-top">
                <h3 class="project-name">{{ project.name }}</h3>
                @if (project.tags.length > 0) {
                  <div class="tags">
                    @for (tag of project.tags; track tag) {
                      <span class="badge">{{ tag }}</span>
                    }
                  </div>
                }
              </div>
              <p class="text-secondary text-sm mt-1">{{ project.description || 'No description' }}</p>
              <div class="project-meta text-xs text-secondary mt-2">
                <span>{{ project.snapshotCount }} snapshot{{ project.snapshotCount !== 1 ? 's' : '' }}</span>
                <span>Updated {{ formatDate(project.updatedAt) }}</span>
              </div>
              @if (savingProjectId() === project.id) {
                <div class="snapshot-form mt-3">
                  <input
                    class="input"
                    [(ngModel)]="snapshotMessage"
                    placeholder="Describe this snapshot (optional)"
                    (keydown.enter)="confirmSnapshot(project)"
                    (keydown.escape)="cancelSnapshot()"
                    autofocus
                  />
                  <div class="project-actions mt-2">
                    <button class="btn btn-primary" (click)="confirmSnapshot(project)" [disabled]="snapshotService.saving()">
                      {{ snapshotService.saving() ? 'Saving…' : '✓ Save' }}
                    </button>
                    <button class="btn btn-secondary" (click)="cancelSnapshot()">Cancel</button>
                  </div>
                </div>
              } @else {
                <div class="project-actions mt-3">
                  <button
                    class="btn btn-primary"
                    (click)="startSnapshot(project.id)"
                  >
                    📸 Save Snapshot
                  </button>
                  <a [routerLink]="['/history', project.id]" class="btn btn-secondary">
                    History
                  </a>
                </div>
              }
              @if (lastSavedProjectId() === project.id) {
                <p class="save-success text-sm mt-2">✅ Snapshot saved!</p>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard { padding: 2.5rem 1.5rem; }
    .dash-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .dash-header h1 { font-size: 1.5rem; font-weight: 700; }

    .banner-warning {
      background: rgba(210, 153, 34, 0.12);
      border: 1px solid var(--color-warning);
      border-radius: var(--radius-sm);
      padding: 0.6rem 1rem;
      font-size: 0.85rem;
      color: var(--color-warning);
      margin-bottom: 1.25rem;
    }

    .new-project-form { margin-bottom: 1.5rem; }
    .new-project-form h3 { margin-bottom: 0.75rem; }
    .input {
      width: 100%;
      background: var(--color-bg);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-sm);
      padding: 0.55rem 0.9rem;
      color: var(--color-text-primary);
      font-family: var(--font-family);
      font-size: 0.9rem;
      outline: none;
      transition: border-color 0.15s;
    }
    .input:focus { border-color: var(--color-accent); }
    .form-actions { display: flex; gap: 0.75rem; }

    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.25rem;
    }
    .project-card { display: flex; flex-direction: column; }
    .project-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.5rem; }
    .project-name { font-size: 1rem; font-weight: 600; }
    .tags { display: flex; gap: 0.3rem; flex-wrap: wrap; }
    .project-meta { display: flex; justify-content: space-between; }
    .project-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: auto; }
    .snapshot-form .input { width: 100%; }
    .save-success { color: #4caf50; font-weight: 500; }

    .empty-state { text-align: center; padding: 3rem; }
  `],
})
export class DashboardComponent implements OnInit {
  readonly showNewProject = signal(false);
  readonly savingProjectId = signal<string | null>(null);
  readonly lastSavedProjectId = signal<string | null>(null);
  newName = '';
  newDesc = '';
  snapshotMessage = '';

  constructor(
    public projectService: ProjectService,
    public snapshotService: SnapshotService,
  ) {}

  ngOnInit(): void {
    this.projectService.loadProjects();
  }

  async createProject(): Promise<void> {
    if (!this.newName.trim()) return;
    await this.projectService.createProject({
      name: this.newName.trim(),
      description: this.newDesc.trim() || undefined,
    });
    this.cancelNew();
  }

  cancelNew(): void {
    this.newName = '';
    this.newDesc = '';
    this.showNewProject.set(false);
  }

  startSnapshot(projectId: string): void {
    this.snapshotMessage = '';
    this.lastSavedProjectId.set(null);
    this.savingProjectId.set(projectId);
  }

  cancelSnapshot(): void {
    this.savingProjectId.set(null);
    this.snapshotMessage = '';
  }

  async confirmSnapshot(project: Project): Promise<void> {
    await this.snapshotService.saveSnapshot({
      projectId: project.id,
      message: this.snapshotMessage.trim() || undefined,
    });
    this.savingProjectId.set(null);
    this.snapshotMessage = '';
    this.lastSavedProjectId.set(project.id);
    setTimeout(() => this.lastSavedProjectId.set(null), 3000);
    await this.projectService.loadProjects();
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  }
}
