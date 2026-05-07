import { getStorage } from '../storage/storageFactory';
import type { CreateProjectDto, UpdateProjectDto } from '@dots/shared-types';

export const projectService = {
  getAll: (userId?: string) => getStorage(userId).getAllProjects(),

  getById: (id: string, userId?: string) => getStorage(userId).getProjectById(id),

  create: (dto: CreateProjectDto, userId?: string) => getStorage(userId).createProject(dto),

  update: (id: string, dto: UpdateProjectDto, userId?: string) => getStorage(userId).updateProject(id, dto),

  remove: (id: string, userId?: string) => getStorage(userId).deleteProject(id),
};
