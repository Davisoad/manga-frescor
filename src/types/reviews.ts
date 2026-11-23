export type ReviewStatus = "pending" | "approved" | "rejected";

export interface PublicReview {
  id: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ModeratedReview extends PublicReview {
  status: ReviewStatus;
}

export interface PublicReviewsResponse {
  items: PublicReview[];
  count: number;
  average: number | null;
}
