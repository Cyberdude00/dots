import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SnapshotService } from '../../services/snapshot.service';
import { ProjectService } from '../../services/project.service';
import type { Snapshot } from '../../models/snapshot.model';

@Component({
  selector: 'dots-history',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container history-page">
      <div class="history-header">
        <a routerLink="/dashboard" class="back-link">← Dashboard</a>
        <h1>Version History</h1>
        @if (projectName) {
          <p class="text-secondary text-sm mt-1">{{ projectName }}</p>
        }
      </div>

      @if (snapshotService.loading()) {
        <p class="text-secondary">Loading history…</p>
      } @else if (snapshotService.snapshots().length === 0) {
        <div class="empty-state card">
          <p>No snapshots yet for this project.</p>
          <a routerLink="/dashboard" class="btn btn-primary mt-3">Go save the first one</a>
        </div>
      } @else {
        <div class="timeline">
          @for (snapshot of snapshotService.snapshots(); track snapshot.id; let first = $first) {
            <div class="timeline-item" [class.latest]="first">
              <div class="timeline-dot"></div>
              <div class="snapshot-card card">
                <div class="snapshot-top">
                  <div>
                    <p class="snapshot-message">{{ snapshot.message }}</p>
                    <p class="text-secondary text-xs mt-1">
                      {{ formatDate(snapshot.createdAt) }}
                      · Branch: {{ snapshot.metadata.branchName }}
                      · ID: {{ snapshot.id.slice(0, 8) }}…
                    </p>
                  </div>
                  @if (first) {
                    <span class="badge badge-latest">Latest</span>
                  }
                </div>

                @if (snapshot.metadata.tags.length > 0) {
                  <div class="tags mt-2">
                    @for (tag of snapshot.metadata.tags; track tag) {
                      <span class="badge">{{ tag }}</span>
                    }
                  </div>
                }

                <div class="snapshot-actions mt-3">
                  <button
                    class="btn btn-secondary"
                    (click)="restore(snapshot)"
                    [disabled]="first"
                    [title]="first ? 'This is already the latest version' : 'Restore this version'"
                  >
                    ⏪ Restore
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .history-page { padding: 2.5rem 1.5rem; max-width: 740px; }
    .history-header { margin-bottom: 2rem; }
    .back-link { font-size: 0.85rem; color: var(--color-text-secondary); }
    .back-link:hover { color: var(--color-text-primary); }
    .history-header h1 { font-size: 1.5rem; font-weight: 700; margin-top: 0.5rem; }

    .timeline { display: flex; flex-direction: column; gap: 0; }
    .timeline-item {
      display: flex;
      gap: 1rem;
      position: relative;
      padding-bottom: 1.25rem;
    }
    .timeline-item::before {
      content: '';
      position: absolute;
      left: 9px;
      top: 20px;
      bottom: 0;
      width: 2px;
      background: var(--color-border);
    }
    .timeline-item:last-child::before { display: none; }
    .timeline-dot {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--color-surface-raised);
      border: 2px solid var(--color-border);
      flex-shrink: 0;
      margin-top: 1.25rem;
      z-index: 1;
    }
    .timeline-item.latest .timeline-dot {
      background: var(--color-accent);
      border-color: var(--color-accent);
    }
    .snapshot-card { flex: 1; }
    .snapshot-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; }
    .snapshot-message { font-size: 0.95rem; font-weight: 500; }
    .badge-latest {
      background: rgba(88,166,255,0.15);
      color: var(--color-accent);
      border-color: var(--color-accent);
    }
    .tags { display: flex; gap: 0.3rem; flex-wrap: wrap; }
    .snapshot-actions { display: flex; gap: 0.75rem; }

    .empty-state { text-align: center; padding: 3rem; }
  `],
})
export class HistoryComponent implements OnInit {
  projectName = '';
  private projectId = '';

  constructor(
    private route: ActivatedRoute,
    public snapshotService: SnapshotService,
    private projectService: ProjectService,
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('projectId') ?? '';
    this.loadData();
  }

  private async loadData(): Promise<void> {
    await this.snapshotService.loadHistory(this.projectId);
    const project = await this.projectService.getById(this.projectId);
    if (project) this.projectName = project.name;
  }

  restore(snapshot: Snapshot): void {
    this.snapshotService.restoreSnapshot(snapshot);
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
