import { Router } from 'express';
import * as ctrl from './staff.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/',              ctrl.listStaff);
router.post('/',             authorize('super_admin', 'branch_manager'), ctrl.createStaff);
router.patch('/:id',         authorize('super_admin', 'branch_manager'), ctrl.updateStaff);

router.get('/shifts',        ctrl.listShifts);
router.post('/shifts',       authorize('super_admin', 'branch_manager'), ctrl.createShift);
router.patch('/shifts/:id/clockin',  ctrl.clockIn);
router.patch('/shifts/:id/clockout', ctrl.clockOut);

export default router;
