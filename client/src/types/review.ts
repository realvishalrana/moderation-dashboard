export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface IReview {
  _id: string;
  productId: string;
  author: string;
  rating: number;
  text: string;
  riskScore: number;
  flags: string[];
  status: ReviewStatus;
  moderatorReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewsResponse {
  msg: string;
  total: number;
  page: number;
  limit: number;
  data: IReview[];
}

export interface ApiError {
  msg: string;
}
