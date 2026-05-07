import { Router } from 'express';
import { integrationController } from '../controllers/integrationController';

const router = Router();

router.get('/google-drive/status', integrationController.driveStatus);
router.get('/google-drive/auth-url', integrationController.driveAuthUrl);
router.get('/google-drive/callback', integrationController.driveCallback);
router.post('/google-drive/disconnect', integrationController.driveDisconnect);

export default router;
