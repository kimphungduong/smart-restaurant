import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

// Types
export interface CartModifier {
  groupId: string;
  groupName: string;
  optionId: string;
  optionName: string;
  priceAdjustment: number;
  priceAdjustmentType?: 'fixed' | 'percentage';
}

export interface CartItem {
  id: string; // Unique cart item ID (for tracking duplicates with different modifiers)
  itemId: string; // Menu item ID
  name: string;
  description: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  modifiers: CartModifier[];
  specialInstructions?: string;
  addedAt: number; // Timestamp
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  tax: number;
  total: number;
  addItem: (item: Omit<CartItem, 'id' | 'addedAt'>) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  getItemTotal: (cartItem: CartItem) => number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const CART_STORAGE_KEY_PREFIX = 'smart-restaurant-cart';
const TAX_RATE = 0.08; // 8% tax

// Generate unique ID for cart items
const generateCartItemId = () => `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Helper to get storage key for a table
const getCartStorageKey = (tableId?: string) => {
  if (tableId) {
    return `${CART_STORAGE_KEY_PREFIX}-${tableId}`;
  }
  return CART_STORAGE_KEY_PREFIX;
};

interface CartProviderProps {
  children: ReactNode;
  tableId?: string;
}

export function CartProvider({ children, tableId }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentTableId, setCurrentTableId] = useState<string | undefined>(tableId);

  // Reset cart when tableId changes
  useEffect(() => {
    if (tableId !== currentTableId) {
      // Save old tableId before updating
      const oldTableId = currentTableId;
      setCurrentTableId(tableId);
      
      // Merge cart from guest session (no tableId) into new table session
      if (!oldTableId && tableId) {
        try {
          const guestCartKey = getCartStorageKey(undefined);
          const guestCart = localStorage.getItem(guestCartKey);
          
          if (guestCart) {
            const parsedGuestCart = JSON.parse(guestCart);
            if (Array.isArray(parsedGuestCart) && parsedGuestCart.length > 0) {
              // Load existing table cart (if any)
              const tableCartKey = getCartStorageKey(tableId);
              const tableCart = localStorage.getItem(tableCartKey);
              const parsedTableCart = tableCart ? JSON.parse(tableCart) : [];
              
              // Merge: keep both carts
              const mergedCart = [...parsedTableCart, ...parsedGuestCart];
              setItems(mergedCart);
              
              // Save merged cart to table storage
              localStorage.setItem(tableCartKey, JSON.stringify(mergedCart));
              
              // Clear guest cart
              localStorage.removeItem(guestCartKey);
              
              console.log('✅ Merged guest cart into table cart');
              return;
            }
          }
        } catch (error) {
          console.error('Failed to merge guest cart:', error);
        }
      }
      
      // If no merge needed, reset cart
      setItems([]);
      setIsInitialized(false);
    }
  }, [tableId, currentTableId]);

  // Load cart from localStorage on mount or when tableId changes
  useEffect(() => {
    try {
      const storageKey = getCartStorageKey(currentTableId);
      const savedCart = localStorage.getItem(storageKey);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch (error) {
      console.error('Failed to load cart from localStorage:', error);
    }
    setIsInitialized(true);
  }, [currentTableId]);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (isInitialized) {
      try {
        const storageKey = getCartStorageKey(currentTableId);
        localStorage.setItem(storageKey, JSON.stringify(items));
      } catch (error) {
        console.error('Failed to save cart to localStorage:', error);
      }
    }
  }, [items, isInitialized, currentTableId]);

  // Calculate item total (price + modifiers) * quantity
  const getItemTotal = useCallback((cartItem: CartItem): number => {
    const modifiersTotal = cartItem.modifiers.reduce((sum, mod) => sum + mod.priceAdjustment, 0);
    return (cartItem.price + modifiersTotal) * cartItem.quantity;
  }, []);

  // Calculate totals
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + getItemTotal(item), 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  // Add item to cart
  const addItem = useCallback((newItem: Omit<CartItem, 'id' | 'addedAt'>) => {
    setItems(prevItems => {
      // Check if same item with same modifiers exists
      const existingIndex = prevItems.findIndex(item => {
        if (item.itemId !== newItem.itemId) return false;
        
        // Compare modifiers
        if (item.modifiers.length !== newItem.modifiers.length) return false;
        
        const existingModifierIds = item.modifiers.map(m => m.optionId).sort();
        const newModifierIds = newItem.modifiers.map(m => m.optionId).sort();
        
        return existingModifierIds.every((id, index) => id === newModifierIds[index]);
      });

      if (existingIndex >= 0) {
        // Update quantity of existing item
        const updatedItems = [...prevItems];
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          quantity: updatedItems[existingIndex].quantity + newItem.quantity,
          specialInstructions: newItem.specialInstructions || updatedItems[existingIndex].specialInstructions,
        };
        return updatedItems;
      } else {
        // Add new item
        return [...prevItems, {
          ...newItem,
          id: generateCartItemId(),
          addedAt: Date.now(),
        }];
      }
    });
  }, []);

  // Update item quantity
  const updateQuantity = useCallback((cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(cartItemId);
      return;
    }

    setItems(prevItems =>
      prevItems.map(item =>
        item.id === cartItemId ? { ...item, quantity } : item
      )
    );
  }, []);

  // Remove item from cart
  const removeItem = useCallback((cartItemId: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== cartItemId));
  }, []);

  // Clear entire cart
  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value: CartContextValue = {
    items,
    totalItems,
    subtotal,
    tax,
    total,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    getItemTotal,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
