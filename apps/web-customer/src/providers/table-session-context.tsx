import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { apiClient } from '@/services/api-client';

export interface TableSession {
  tableId: string;
  tableNumber: string;
  tableCapacity: number;
  tableLocation?: string;
  activeOrderId?: string; // Track current active order for this table
}

export interface ActiveOrder {
  id: string;
  tableId: string;
  status: string;
  totalAmount: number;
  items: Array<{
    id: string;
    menuItemId: string;
    quantity: number;
    price: number;
    modifiers: any[];
    notes?: string;
    menuItem: {
      id: string;
      name: string;
      price: number;
      imageUrl?: string;
    };
  }>;
  createdAt: string;
  updatedAt: string;
}

interface TableSessionContextValue {
  session: TableSession | null;
  activeOrder: ActiveOrder | null;
  isValidSession: boolean;
  isLoading: boolean;
  error: string | null;
  verifyAndSetTableSession: (token: string) => Promise<boolean>;
  refreshActiveOrder: () => Promise<void>;
  clearSession: () => void;
}

const TableSessionContext = createContext<TableSessionContextValue | undefined>(undefined);

const SESSION_STORAGE_KEY = 'smart-restaurant-table-session';

export function TableSessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<TableSession | null>(null);
  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load session from sessionStorage on mount
  useEffect(() => {
    try {
      const savedSession = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        setSession(parsed);
      }
    } catch (err) {
      console.error('Failed to load table session:', err);
    }
  }, []);

  // Save session to sessionStorage whenever it changes
  useEffect(() => {
    if (session) {
      try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } catch (err) {
        console.error('Failed to save table session:', err);
      }
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, [session]);

  // Load active order when session changes
  const refreshActiveOrder = useCallback(async () => {
    if (!session?.tableId) {
      setActiveOrder(null);
      return;
    }

    try {
      console.log('📦 Loading active order for table:', session.tableId);
      const order = await apiClient.getActiveOrder(session.tableId);
      console.log('📦 Active order result:', order);
      setActiveOrder(order);
      
      // Update session with active order ID
      if (order) {
        setSession(prev => prev ? { ...prev, activeOrderId: order.id } : null);
      }
    } catch (err) {
      console.error('Failed to load active order:', err);
      setActiveOrder(null);
    }
  }, [session?.tableId]);

  // Auto-load active order when session is established
  useEffect(() => {
    if (session?.tableId) {
      refreshActiveOrder();
    }
  }, [session?.tableId, refreshActiveOrder]);

  const verifyAndSetTableSession = useCallback(async (token: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🚀 Starting QR verification with token:', token.substring(0, 20) + '...');
      
      const result = await apiClient.verifyQrToken(token);
      
      console.log('📋 verifyQrToken result:', result);
      
      const newSession: TableSession = {
        tableId: result.tableId,
        tableNumber: result.tableNumber,
        tableCapacity: result.tableCapacity,
        tableLocation: result.tableLocation,
      };

      console.log('💾 Saving new session:', newSession);
      
      setSession(newSession);
      return true;
    } catch (err: any) {
      console.error('Failed to verify QR token:', err);
      setError(err.message || 'Không thể xác thực mã QR');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearSession = useCallback(() => {
    setSession(null);
    setActiveOrder(null);
    setError(null);
  }, []);

  const value: TableSessionContextValue = {
    session,
    activeOrder,
    isValidSession: session !== null && !!session.tableId,
    isLoading,
    error,
    verifyAndSetTableSession,
    refreshActiveOrder,
    clearSession,
  };

  return (
    <TableSessionContext.Provider value={value}>
      {children}
    </TableSessionContext.Provider>
  );
}

export function useTableSession() {
  const context = useContext(TableSessionContext);
  if (context === undefined) {
    throw new Error('useTableSession must be used within a TableSessionProvider');
  }
  return context;
}
