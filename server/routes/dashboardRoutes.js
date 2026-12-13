import { Router } from 'express';
import {
  getClientBookings,
  getClientDashboard,
  updateClientBooking,
} from '../controllers/bookingController.js';
import {
  getAdminDashboard,
  getLawyerDashboard,
  getLawyerRequests,
  updateLawyerAvailability,
  updateLawyerProfile,
  updateLawyerRequest,
  updateVerificationStatus,
} from '../controllers/workspaceController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { validateBody, validateObjectId } from '../middleware/securityMiddleware.js';
import {
  adminVerificationUpdateSchema,
  clientBookingUpdateSchema,
  lawyerAvailabilityUpdateSchema,
  lawyerProfileUpdateSchema,
  lawyerRequestUpdateSchema,
} from '../validation/schemas.js';

const router = Router();

// Client endpoints
router.get('/client/dashboard', protect, authorizeRoles('client'), getClientDashboard);
router.get('/client/bookings', protect, authorizeRoles('client'), getClientBookings);
router.patch(
  '/client/bookings/:id',
  protect,
  authorizeRoles('client'),
  validateObjectId('id'),
  validateBody(clientBookingUpdateSchema),
  updateClientBooking
);

// Lawyer endpoints
router.get('/lawyer/dashboard', protect, authorizeRoles('lawyer'), getLawyerDashboard);
router.get('/lawyer/requests', protect, authorizeRoles('lawyer'), getLawyerRequests);
router.patch(
  '/lawyer/requests/:id',
  protect,
  authorizeRoles('lawyer'),
  validateObjectId('id'),
  validateBody(lawyerRequestUpdateSchema),
  updateLawyerRequest
);
router.put(
  '/lawyer/profile',
  protect,
  authorizeRoles('lawyer'),
  validateBody(lawyerProfileUpdateSchema),
  updateLawyerProfile
);
router.put(
  '/lawyer/availability',
  protect,
  authorizeRoles('lawyer'),
  validateBody(lawyerAvailabilityUpdateSchema),
  updateLawyerAvailability
);

// Admin endpoints
router.get('/admin/dashboard', protect, authorizeRoles('admin'), getAdminDashboard);
router.patch(
  '/admin/verifications/:id',
  protect,
  authorizeRoles('admin'),
  validateObjectId('id'),
  validateBody(adminVerificationUpdateSchema),
  updateVerificationStatus
);

export default router;
