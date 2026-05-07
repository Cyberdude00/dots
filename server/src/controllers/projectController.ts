import type { Request, Response } from 'express';
import { projectService } from '../services/projectService';

function uid(req: Request): string | undefined {
  const v = req.query['userId'];
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

export const projectController = {
  list: async (req: Request, res: Response): Promise<void> => {
    const projects = await projectService.getAll(uid(req));
    res.json(projects);
  },

  getOne: async (req: Request, res: Response): Promise<void> => {
    const project = await projectService.getById(req.params['id']!, uid(req));
    if (!project) { res.status(404).json({ error: 'Project not found' }); return; }
    res.json(project);
  },

  create: async (req: Request, res: Response): Promise<void> => {
    const { name, description, tags } = req.body as Record<string, unknown>;
    if (!name || typeof name !== 'string') {
      res.status(400).json({ error: 'name is required' });
      return;
    }
    const project = await projectService.create({
      name,
      description: typeof description === 'string' ? description : undefined,
      tags: Array.isArray(tags) ? (tags as string[]) : [],
    }, uid(req));
    res.status(201).json(project);
  },

  update: async (req: Request, res: Response): Promise<void> => {
    const project = await projectService.update(req.params['id']!, req.body as Record<string, unknown>, uid(req));
    if (!project) { res.status(404).json({ error: 'Project not found' }); return; }
    res.json(project);
  },

  remove: async (req: Request, res: Response): Promise<void> => {
    const deleted = await projectService.remove(req.params['id']!, uid(req));
    if (!deleted) { res.status(404).json({ error: 'Project not found' }); return; }
    res.status(204).send();
  },
};
