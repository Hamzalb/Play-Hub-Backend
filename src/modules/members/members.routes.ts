import { Router } from 'express';
import * as ctrl from './members.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

// Non-parameterized routes MUST come before /:id to avoid conflicts
router.get('/',   ctrl.listMembers);
router.post('/',  ctrl.createMember);

// Subscription plans
router.get('/plans',  ctrl.listPlans);
router.post('/plans', authorize('super_admin'), ctrl.createPlan);

// Pending subscriptions (admin/manager)
router.get('/subscriptions/pending',            authorize('super_admin', 'branch_manager'), ctrl.listPendingSubs);
router.patch('/subscriptions/:subId/approve',   authorize('super_admin', 'branch_manager'), ctrl.approveSub);

// Member self-subscribe / self-view from portal
router.get('/me/subscription', ctrl.getSelfSubscription);
router.post('/me/subscribe',   ctrl.selfSubscribe);

// Individual member CRUD
router.get('/:id',    ctrl.getMember);
router.patch('/:id',  ctrl.updateMember);

// Per-member subscriptions + loyalty
router.get('/:memberId/subscription',            ctrl.getMemberSubscription);
router.post('/:memberId/subscribe',              ctrl.subscribe);
router.get('/:memberId/loyalty',                 ctrl.getLoyaltyBalance);
router.get('/:memberId/loyalty/history',         ctrl.getLoyaltyHistory);
router.post('/:memberId/loyalty/adjust',         authorize('super_admin', 'branch_manager'), ctrl.adjustLoyalty);

export default router;
