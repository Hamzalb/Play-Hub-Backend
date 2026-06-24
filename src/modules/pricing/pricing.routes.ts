import { Router } from 'express';
import * as ctrl from './pricing.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/rules',        ctrl.listRules);
router.post('/rules',       authorize('super_admin', 'branch_manager'), ctrl.createRule);
router.patch('/rules/:id',  authorize('super_admin', 'branch_manager'), ctrl.updateRule);
router.delete('/rules/:id', authorize('super_admin', 'branch_manager'), ctrl.deleteRule);
router.post('/resolve',     ctrl.resolve);

export default router;
