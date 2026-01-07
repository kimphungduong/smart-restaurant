// Types for Item Detail Page
export interface ModifierOption {
  id: string;
  name: string;
  priceAdjustment: number;
  priceAdjustmentType?: 'fixed' | 'percentage';
}

export interface ModifierGroup {
  id: string;
  name: string;
  selectionType: 'single' | 'multiple';
  isRequired: boolean;
  minSelections: number;
  maxSelections?: number;
  options: ModifierOption[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  primaryPhoto?: string;
  imageUrl?: string;
  photos?: { id: string; url: string; isPrimary: boolean }[];
  isChefRecommended?: boolean;
  status: 'available' | 'sold_out' | 'unavailable';
  prepTimeMinutes?: number;
  category?: {
    id: string;
    name: string;
  };
  modifierGroups?: ModifierGroup[];
  allergens?: string[];
}

export interface SelectedModifiers {
  [groupId: string]: string[];
}
