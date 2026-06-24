import { Router } from 'express';
import * as ctrl from './reports.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate, authorize('super_admin', 'branch_manager'));

router.get('/',         ctrl.listReports);
router.get('/:date',    ctrl.getReport);
router.post('/generate', ctrl.generateReport);

export default router;
