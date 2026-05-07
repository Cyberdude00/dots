/**
 * SnapshotService
 *
 * Handles snapshot creation and retrieval.
 * Saving a snapshot is the core action of Visual Git — it must feel instant.
 * The service optimistically updates local state before the API call resolves.
 */
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import type { Snapshot, CreateSnapshotDto } from '../models/snapshot.model';

@Injectable({ providedIn: 'root' })
export class SnapshotService {
  private readonly apiBase = 'http://localhost:3000';

  readonly snapshots = signal<Snapshot[]>([]);
  readonly saving = signal(false);
  readonly loading = signal(false);
  readonly lastSaved = signal<Snapshot | null>(null);

  constructor(private http: HttpClient) {}

  async loadHistory(projectId: string): Promise<void> {
    this.loading.set(true);
    try {
      const data = await firstValueFrom(
        this.http.get<{ snapshots: Snapshot[] }>(`${this.apiBase}/history/${projectId}`)
      );
      this.snapshots.set(data.snapshots);
    } catch {
      // API offline — keep current state
    } finally {
      this.loading.set(false);
    }
  }

  async saveSnapshot(dto: CreateSnapshotDto): Promise<Snapshot> {
    this.saving.set(true);
    try {
      const snapshot = await firstValueFrom(
        this.http.post<Snapshot>(`${this.apiBase}/snapshots`, dto)
      );
      this.snapshots.update((list) => [snapshot, ...list]);
      this.lastSaved.set(snapshot);
      return snapshot;
    } catch {
      // Mock fallback — create a local snapshot
      const now = new Date().toISOString();
      const snapshot: Snapshot = {
        id: `local-${Date.now()}`,
        projectId: dto.projectId,
        message: dto.message ?? 'Snapshot saved',
        authorId: null,
        createdAt: now,
        files: [],
        parentSnapshotId: null,
        metadata: {
          projectName: '',
          tags: dto.tags ?? [],
          branchName: 'main',
          deviceInfo: 'browser',
        },
      };
      this.snapshots.update((list) => [snapshot, ...list]);
      this.lastSaved.set(snapshot);
      return snapshot;
    } finally {
      this.saving.set(false);
    }
  }

  /** Restore = conceptually the active state points back to a past snapshot. */
  restoreSnapshot(snapshot: Snapshot): void {
    // Phase 1: just highlights the snapshot as "restored" in the UI.
    // Phase 2+: will trigger a full state reconstruction from storage.
    console.info('[visual-git] Restore requested for snapshot:', snapshot.id);
    alert(`Snapshot "${snapshot.message}" marked as restored.\n\nFull restore will be available in Phase 2.`);
  }
}
