import { Router } from 'express';
import {
  getLawyerByIdOrSlug,
  getLawyerSlots,
  listLawyers,
} from '../controllers/lawyerController.js';

const router = Router();

router.get('/', listLawyers);
router.get('/:id/slots', getLawyerSlots);
router.get('/:idOrSlug', getLawyerByIdOrSlug);

export default router;
