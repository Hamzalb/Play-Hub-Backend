import { Router } from 'express';
import * as ctrl from './zones.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/',       ctrl.listZones);
router.get('/:id',    ctrl.getZone);
router.post('/',      authorize('super_admin', 'branch_manager'), ctrl.createZone);
router.patch('/:id',  authorize('super_admin', 'branch_manager'), ctrl.updateZone);
router.delete('/:id', authorize('super_admin', 'branch_manager'), ctrl.deleteZone);

export default router;
