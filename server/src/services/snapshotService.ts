import { storage } from '../storage/mockStorage';
import { projectService } from './projectService';
import type { CreateSnapshotDto } from '@visual-git/shared-types';

export const snapshotService = {
  getByProject: (projectId: string) => storage.getSnapshotsByProject(projectId),

  getById: (id: string) => storage.getSnapshotById(id),

  create: async (dto: CreateSnapshotDto) => {
    const project = await projectService.getById(dto.projectId);
    if (!project) throw new Error(`Project ${dto.projectId} not found`);
    return storage.createSnapshot(dto, project.name);
  },

  remove: (id: string) => storage.deleteSnapshot(id),
};
