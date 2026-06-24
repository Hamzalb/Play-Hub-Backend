import { Router } from 'express';
import * as ctrl from './branches.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();

// All branch routes require authentication
router.use(authenticate);

// ─── Branches (super admin only for create/delete/update) ─────────────────────
router.get('/',      ctrl.listBranches);
router.get('/:id',   ctrl.getBranch);
router.post('/',     authorize('super_admin'), ctrl.createBranch);
router.patch('/:id', authorize('super_admin', 'branch_manager'), ctrl.updateBranch);
router.delete('/:id', authorize('super_admin'), ctrl.deleteBranch);

// ─── Zones (nested under branch) ──────────────────────────────────────────────
router.get('/:branchId/zones',          ctrl.listZones);
router.post('/:branchId/zones',         authorize('super_admin', 'branch_manager'), ctrl.createZone);
router.patch('/:branchId/zones/:zoneId', authorize('super_admin', 'branch_manager'), ctrl.updateZone);

export default router;
