const BASE = '/api/reviews';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.msg || 'Request failed');
  return json as T;
}

export const api = {
  getReviews: (page: number, limit: number) =>
    request<import('../types/review').ReviewsResponse>(
      `${BASE}?page=${page}&limit=${limit}`,
    ),

  getFlaggedReviews: (page: number, limit: number, scoreGt?: number) =>
    request<import('../types/review').ReviewsResponse>(
      `${BASE}/flagged?page=${page}&limit=${limit}${scoreGt !== undefined ? `&score_gt=${scoreGt}` : ''}`,
    ),

  getReviewById: (id: string) =>
    request<{ msg: string; data: import('../types/review').IReview }>(
      `${BASE}/${id}`,
    ),

  createReview: (body: {
    productId: string;
    author: string;
    rating: number;
    text: string;
  }) =>
    request<{ msg: string; data: import('../types/review').IReview }>(BASE, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  approveReview: (id: string) =>
    request<{ msg: string; data: import('../types/review').IReview }>(
      `${BASE}/${id}/approve`,
      { method: 'PUT' },
    ),

  rejectReview: (id: string, reason: string) =>
    request<{ msg: string; data: import('../types/review').IReview }>(
      `${BASE}/${id}/reject`,
      { method: 'PUT', body: JSON.stringify({ reason }) },
    ),

  updateReview: (id: string, body: { text?: string; rating?: number }) =>
    request<{ msg: string; data: import('../types/review').IReview }>(
      `${BASE}/${id}`,
      { method: 'PATCH', body: JSON.stringify(body) },
    ),
};
