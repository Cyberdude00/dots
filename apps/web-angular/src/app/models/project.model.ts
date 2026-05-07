/** Local project model for the Angular app */
export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string | null;
  tags: string[];
  snapshotCount: number;
}

export interface CreateProjectDto {
  name: string;
  description?: string;
  tags?: string[];
}
