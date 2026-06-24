import { Router } from 'express';
import * as ctrl from './bookings.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/availability',     ctrl.getAvailability);
router.get('/',                 ctrl.listBookings);
router.get('/:id',              ctrl.getBooking);
router.post('/',                ctrl.createBooking);
router.patch('/:id/cancel',     ctrl.cancelBooking);
router.patch('/:id/checkin',    ctrl.checkIn);

export default router;
