export interface Category {
  id: string;
  name: string;
  description: string;
  displayOrder: number;
  status?: 'active' | 'inactive';
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  primaryPhoto?: string;
  imageUrl?: string;
  isChefRecommended?: boolean;
  status: 'available' | 'sold_out' | 'unavailable';
  prepTimeMinutes?: number;
  category?: {
    id: string;
    name: string;
  };
  modifierGroups?: Array<{
    id: string;
    name: string;
    selectionType: string;
    isRequired: boolean;
    minSelections: number;
    maxSelections?: number;
    options: Array<{
      id: string;
      name: string;
      priceAdjustment: number;
    }>;
  }>;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type SortOption =
  | 'default'
  | 'popularity'
  | 'price_asc'
  | 'price_desc'
  | 'name'
  | 'created_at';
