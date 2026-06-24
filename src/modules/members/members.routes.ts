import { Router } from 'express';
import * as ctrl from './members.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

// Members
router.get('/',          ctrl.listMembers);
router.post('/',         ctrl.createMember);
router.get('/:id',       ctrl.getMember);
router.patch('/:id',     ctrl.updateMember);

// Subscription plans
router.get('/plans',     ctrl.listPlans);
router.post('/plans',    authorize('super_admin'), ctrl.createPlan);

// Per-member subscriptions + loyalty
router.get('/:memberId/subscription',  ctrl.getMemberSubscription);
router.post('/:memberId/subscribe',    ctrl.subscribe);
router.get('/:memberId/loyalty',       ctrl.getLoyaltyBalance);
router.get('/:memberId/loyalty/history', ctrl.getLoyaltyHistory);
router.post('/:memberId/loyalty/adjust', authorize('super_admin', 'branch_manager'), ctrl.adjustLoyalty);

export default router;
