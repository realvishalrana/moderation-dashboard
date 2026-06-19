import { Router } from 'express';
import {
  createReview,
  getReviews,
  getReviewById,
  updateReview,
  approveReview,
  rejectReview,
  getFlaggedReview,
} from '../controllers/reviewController';
import {
  createReviewValidation,
  updateReviewValidation,
  rejectReviewValidation,
} from '../validation/reviewValidation';
import { validateRequest } from '../middlewares/validationRequest';

const router = Router();
router.post('/', validateRequest({ body: createReviewValidation }), createReview);
router.get('/', getReviews);
router.get('/flagged', getFlaggedReview);
router.get('/:id', getReviewById);
router.patch('/:id', validateRequest({ body: updateReviewValidation }), updateReview);
router.put('/:id/approve', approveReview);
router.put('/:id/reject', validateRequest({ body: rejectReviewValidation }), rejectReview);

export default router;
