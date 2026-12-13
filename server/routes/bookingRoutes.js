import { Router } from 'express';
import { createBooking } from '../controllers/bookingController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/securityMiddleware.js';
import { createBookingSchema } from '../validation/schemas.js';

const router = Router();

router.post(
  '/',
  protect,
  authorizeRoles('client'),
  validateBody(createBookingSchema),
  createBooking
);

export default router;
