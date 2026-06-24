import { Router } from 'express';
import * as ctrl from './pos.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.post('/preview',  ctrl.preview);
router.post('/checkout', authorize('super_admin', 'branch_manager', 'staff'), ctrl.checkout);
router.get('/orders',    ctrl.listOrders);

export default router;
