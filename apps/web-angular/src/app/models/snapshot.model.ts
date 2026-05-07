/** Local snapshot model for the Angular app */
export interface Snapshot {
  id: string;
  projectId: string;
  message: string;
  authorId: string | null;
  createdAt: string;
  files: FileEntry[];
  parentSnapshotId: string | null;
  metadata: SnapshotMetadata;
}

export interface FileEntry {
  path: string;
  mimeType: string;
  sizeBytes: number;
  checksum: string;
  storageRef: string;
}

export interface SnapshotMetadata {
  projectName: string;
  tags: string[];
  branchName: string;
  deviceInfo?: string;
}

export interface CreateSnapshotDto {
  projectId: string;
  message?: string;
  tags?: string[];
}
