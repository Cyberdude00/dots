import { Router } from 'express';
import { projectController } from '../controllers/projectController';

const router = Router();

router.get('/', projectController.list);
router.get('/:id', projectController.getOne);
router.post('/', projectController.create);
router.patch('/:id', projectController.update);
router.delete('/:id', projectController.remove);

export default router;
