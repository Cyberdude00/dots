import { getStorage } from '../storage/storageFactory';
import { projectService } from './projectService';
import type { CreateSnapshotDto } from '@dots/shared-types';

export const snapshotService = {
  getByProject: (projectId: string, userId?: string) => getStorage(userId).getSnapshotsByProject(projectId),

  getById: (id: string, userId?: string) => getStorage(userId).getSnapshotById(id),

  create: async (dto: CreateSnapshotDto, userId?: string) => {
    const project = await projectService.getById(dto.projectId, userId);
    if (!project) throw new Error(`Project ${dto.projectId} not found`);
    return getStorage(userId).createSnapshot(dto, project.name);
  },

  remove: (id: string, userId?: string) => getStorage(userId).deleteSnapshot(id),
};
