import { Router } from 'express';
import * as ctrl from './alerts.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/',              ctrl.listAlerts);
router.patch('/:id/ack',     ctrl.acknowledge);
router.patch('/:id/resolve', ctrl.resolve);

export default router;
