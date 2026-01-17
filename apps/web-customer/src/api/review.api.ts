import { client } from './axios';

export interface ReviewItemInput {
  menuItemId: string;
  rating: number;
  comment?: string;
  images?: string[];
}

export interface CreateBulkReviewInput {
  orderId: string;
  overallComment?: string;
  tags?: string[];
  items: ReviewItemInput[];
}

export interface Review {
  id: string;
  orderId: string;
  menuItemId: string;
  rating: number;
  comment: string | null;
  tags: string[];
  images: string[];
  createdAt: string;
  menuItem?: {
    id: string;
    name: string;
    imageUrl: string;
  };
  user?: {
    id: string;
    fullName: string;
    avatar: string | null;
  } | null;
}

export interface ReviewStats {
  average: number;
  count: number;
  ratingDistribution?: {
    [key: number]: number;
  };
}

export const reviewApi = {
  submitBulkReview: async (data: CreateBulkReviewInput): Promise<Review[]> => {
    const response = await client.post('/reviews/bulk', data);
    return response.data;
  },

  submitReview: async (data: ReviewItemInput & { orderId: string }): Promise<Review> => {
    const response = await client.post('/reviews', data);
    return response.data;
  },

  getReviewsByOrder: async (orderId: string): Promise<Review[]> => {
    const response = await client.get(`/reviews/order/${orderId}`);
    return response.data;
  },

  getReviewsByMenuItem: async (menuItemId: string): Promise<{ reviews: Review[]; stats: ReviewStats }> => {
    const response = await client.get(`/reviews/menu-item/${menuItemId}`);
    // Backend wraps response in {statusCode, data, message}
    const data = response.data?.data ?? response.data;
    return data;
  },

  getMenuItemStats: async (menuItemId: string): Promise<ReviewStats> => {
    const response = await client.get(`/reviews/menu-item/${menuItemId}/stats`);
    return response.data;
  },
};
