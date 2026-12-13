import { Router } from 'express';
import {
  acceptBooking,
  cancelBooking,
  completeBooking,
  createBooking,
  declineBooking,
} from '../controllers/bookingController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import {
  bookingLimiter,
  validateBody,
  validateObjectId,
} from '../middleware/securityMiddleware.js';
import { createBookingSchema } from '../validation/schemas.js';

const router = Router();

router.post(
  '/',
  protect,
  authorizeRoles('client'),
  bookingLimiter,
  validateBody(createBookingSchema),
  createBooking
);

router.patch(
  '/:id/cancel',
  protect,
  authorizeRoles('client', 'lawyer'),
  validateObjectId('id'),
  cancelBooking
);

router.patch(
  '/:id/accept',
  protect,
  authorizeRoles('lawyer'),
  validateObjectId('id'),
  acceptBooking
);

router.patch(
  '/:id/decline',
  protect,
  authorizeRoles('lawyer'),
  validateObjectId('id'),
  declineBooking
);

router.patch(
  '/:id/complete',
  protect,
  authorizeRoles('lawyer'),
  validateObjectId('id'),
  completeBooking
);

export default router;
