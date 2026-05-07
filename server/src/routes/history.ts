/**
 * History route.
 *
 * Returns the snapshot history for a given project.
 * Kept as a dedicated route (separate from /snapshots) so that
 * future phases can enrich it with diff data, branch info, etc.
 * without touching the base snapshot endpoint.
 */
import { Router } from 'express';
import type { Request, Response } from 'express';
import { snapshotService } from '../services/snapshotService';
import { projectService } from '../services/projectService';

const router = Router();

// GET /history/:projectId — full version history for a project
router.get('/:projectId', async (req: Request, res: Response): Promise<void> => {
  const { projectId } = req.params;
  const project = await projectService.getById(projectId!);
  if (!project) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  const snapshots = await snapshotService.getByProject(projectId!);
  res.json({ project, snapshots });
});

export default router;
