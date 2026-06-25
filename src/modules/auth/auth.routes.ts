import { Router } from 'express';
import * as ctrl from './auth.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.post('/register', ctrl.register);
router.post('/login',    ctrl.login);
router.post('/refresh',  ctrl.refresh);
router.post('/logout',   ctrl.logout);
router.get('/me',               authenticate, ctrl.me);
router.patch('/me',             authenticate, ctrl.updateMe);
router.post('/change-password', authenticate, ctrl.changePassword);

export default router;
