import Review, { IReview } from '../models/review';
import {
  checkLowRating,
  checkBannedWords,
  checkExcessiveUppercase,
  checkMultipleExclamations,
  checkShortReview,
  checkRepeatedCharacters,
  clampScore,
  HeuristicResult,
} from '../utils/riskScoring';

export const calculateRiskAndFlags = async (
  rating: number,
  text: string,
  author: string,
  productId: string,
): Promise<{ riskScore: number; flags: string[] }> => {
  const heuristics: (HeuristicResult | null)[] = [
    checkLowRating(rating),
    checkBannedWords(text),
    checkExcessiveUppercase(text),
    checkMultipleExclamations(text),
    checkShortReview(text),
    checkRepeatedCharacters(text),
  ];

  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const duplicateCount = await Review.countDocuments({
    author,
    productId,
    createdAt: { $gte: oneDayAgo },
  });
  if (duplicateCount > 0)
    heuristics.push({ score: 25, flag: 'duplicate-review' });

  const flags: string[] = [];
  let score = 0;

  for (const result of heuristics) {
    if (result) {
      score += result.score;
      flags.push(result.flag);
    }
  }

  return { riskScore: clampScore(score), flags };
};

export const createReviewService = async (data: {
  productId: string;
  author: string;
  rating: number;
  text: string;
}): Promise<IReview> => {
  const { productId, author, rating, text } = data;
  const { riskScore, flags } = await calculateRiskAndFlags(
    rating,
    text,
    author,
    productId,
  );
  return Review.create({
    productId,
    author,
    rating,
    text,
    riskScore,
    flags,
    status: 'pending',
  });
};

export const getReviewsService = async (page: number, limit: number) => {
  const [reviews, total] = await Promise.all([
    Review.find()
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Review.countDocuments(),
  ]);
  return { reviews, total };
};

export const getReviewByIdService = async (
  id: string,
): Promise<IReview | null> => {
  return Review.findById(id);
};

export const updateReviewService = async (
  id: string,
  data: { text?: string; rating?: number },
): Promise<IReview | null> => {
  const existing = await Review.findById(id);
  if (!existing) return null;

  const updatedRating = data.rating ?? existing.rating;
  const updatedText = data.text ?? existing.text;
  const { riskScore, flags } = await calculateRiskAndFlags(
    updatedRating,
    updatedText,
    existing.author,
    existing.productId,
  );

  return Review.findByIdAndUpdate(
    id,
    {
      ...(data.text && { text: data.text }),
      ...(data.rating && { rating: data.rating }),
      riskScore,
      flags,
    },
    { new: true, runValidators: true },
  );
};

export const updateStatusService = async (
  id: string,
  status: 'approved' | 'rejected',
  moderatorReason?: string,
): Promise<IReview | null> => {
  const existing = await Review.findById(id);
  if (!existing) return null;

  if (existing.status === status) {
    const err = new Error(`Review is already ${status}`) as Error & { statusCode: number };
    err.statusCode = 409;
    throw err;
  }
  

  const update: Record<string, string> = { status };
  if (status === 'rejected' && moderatorReason)
    update.moderatorReason = moderatorReason;
  return Review.findByIdAndUpdate(id, update, { new: true });
};

export const getFlaggedReviewsService = async (
  page: number,
  limit: number,
  scoreGt?: number,
) => {
  const filter: Record<string, any> = { 'flags.0': { $exists: true } };
  if (scoreGt !== undefined) filter.riskScore = { $gt: scoreGt };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ riskScore: -1 }),
    Review.countDocuments(filter),
  ]);
  return { reviews, total };
};
