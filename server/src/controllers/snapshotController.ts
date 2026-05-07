import type { Request, Response } from 'express';
import { snapshotService } from '../services/snapshotService';

export const snapshotController = {
  create: async (req: Request, res: Response): Promise<void> => {
    const { projectId, message, tags } = req.body as Record<string, unknown>;
    if (!projectId || typeof projectId !== 'string') {
      res.status(400).json({ error: 'projectId is required' });
      return;
    }
    try {
      const snapshot = await snapshotService.create({
        projectId,
        message: typeof message === 'string' ? message : undefined,
        tags: Array.isArray(tags) ? (tags as string[]) : [],
        files: [],
      });
      res.status(201).json(snapshot);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(404).json({ error: message });
    }
  },

  getOne: async (req: Request, res: Response): Promise<void> => {
    const snapshot = await snapshotService.getById(req.params['id']!);
    if (!snapshot) { res.status(404).json({ error: 'Snapshot not found' }); return; }
    res.json(snapshot);
  },

  remove: async (req: Request, res: Response): Promise<void> => {
    const deleted = await snapshotService.remove(req.params['id']!);
    if (!deleted) { res.status(404).json({ error: 'Snapshot not found' }); return; }
    res.status(204).send();
  },
};
