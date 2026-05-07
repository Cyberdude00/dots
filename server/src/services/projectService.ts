import { storage } from '../storage/mockStorage';
import type { CreateProjectDto, UpdateProjectDto } from '@visual-git/shared-types';

export const projectService = {
  getAll: () => storage.getAllProjects(),

  getById: (id: string) => storage.getProjectById(id),

  create: (dto: CreateProjectDto) => storage.createProject(dto),

  update: (id: string, dto: UpdateProjectDto) => storage.updateProject(id, dto),

  remove: (id: string) => storage.deleteProject(id),
};
