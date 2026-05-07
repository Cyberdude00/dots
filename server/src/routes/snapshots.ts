import { Router } from 'express';
import { snapshotController } from '../controllers/snapshotController';

const router = Router();

router.post('/', snapshotController.create);
router.get('/:id', snapshotController.getOne);
router.delete('/:id', snapshotController.remove);

export default router;
