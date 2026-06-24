import { Router } from 'express';
import * as ctrl from './inventory.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/products',                ctrl.listProducts);
router.post('/products',               authorize('super_admin', 'branch_manager'), ctrl.createProduct);
router.patch('/products/:id',          authorize('super_admin', 'branch_manager'), ctrl.updateProduct);
router.post('/products/:id/adjust',    authorize('super_admin', 'branch_manager', 'staff'), ctrl.adjustStock);
router.get('/movements',               ctrl.listMovements);

export default router;
