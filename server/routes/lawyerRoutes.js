import { Router } from 'express';
import { getLawyerByIdOrSlug, listLawyers } from '../controllers/lawyerController.js';

const router = Router();

router.get('/', listLawyers);
router.get('/:idOrSlug', getLawyerByIdOrSlug);

export default router;
