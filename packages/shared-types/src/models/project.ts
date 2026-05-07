/**
 * Project model.
 * A project is the top-level container — equivalent to a repository in Git.
 */
export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;       // ISO 8601
  updatedAt: string;       // ISO 8601
  ownerId: string | null;  // null until auth is implemented (Phase 3)
  tags: string[];
  snapshotCount: number;
}

/** Payload to create a new project */
export interface CreateProjectDto {
  name: string;
  description?: string;
  tags?: string[];
}

/** Payload to update project metadata */
export interface UpdateProjectDto {
  name?: string;
  description?: string;
  tags?: string[];
}
