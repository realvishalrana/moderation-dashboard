import { Request, Response, NextFunction } from 'express';
import {
  createReviewService,
  getReviewsService,
  getReviewByIdService,
  updateReviewService,
  updateStatusService,
  getFlaggedReviewsService,
} from '../services/reviewService';

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const review = await createReviewService(req.body);
    res.status(201).json({ msg: 'Review created successfully', data: review });
  } catch (error) {
    next(error);
  }
};

export const getReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '10', 10);
    const { reviews, total } = await getReviewsService(page, limit);
    res.json({ msg: 'Reviews fetched successfully', total, page, limit, data: reviews });
  } catch (error) {
    next(error);
  }
};

export const getReviewById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const review = await getReviewByIdService(req.params.id as string);
    if (!review) {
      res.status(404).json({ msg: 'Review not found' });
      return;
    }
    res.json({ msg: 'Review fetched successfully', data: review });
  } catch (error) {
    next(error);
  }
};

export const updateReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const review = await updateReviewService(req.params.id as string, req.body);
    if (!review) {
      res.status(404).json({ msg: 'Review not found' });
      return;
    }
    res.json({ msg: 'Review updated successfully', data: review });
  } catch (error) {
    next(error);
  }
};

export const approveReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const review = await updateStatusService(req.params.id as string, 'approved');
    if (!review) {
      res.status(404).json({ msg: 'Review not found' });
      return;
    }
    res.json({ msg: 'Review approved successfully', data: review });
  } catch (error) {
    next(error);
  }
};

export const rejectReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const review = await updateStatusService(req.params.id as string, 'rejected', req.body.reason);
    if (!review) {
      res.status(404).json({ msg: 'Review not found' });
      return;
    }
    res.json({ msg: 'Review rejected successfully', data: review });
  } catch (error) {
    next(error);
  }
};

export const getFlaggedReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '10', 10);
    const scoreGt = req.query.score_gt ? parseInt(req.query.score_gt as string, 10) : undefined;
    const { reviews, total } = await getFlaggedReviewsService(page, limit, scoreGt);
    res.json({ msg: 'Flagged reviews fetched successfully', total, page, limit, data: reviews });
  } catch (error) {
    next(error);
  }
};
