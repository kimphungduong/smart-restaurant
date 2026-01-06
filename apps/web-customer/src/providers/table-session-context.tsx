import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { apiClient } from '@/services/api-client';

export interface TableSession {
  tableId: string;
  tableNumber: string;
  tableCapacity: number;
  tableLocation?: string;
}

interface TableSessionContextValue {
  session: TableSession | null;
  isValidSession: boolean;
  isLoading: boolean;
  error: string | null;
  verifyAndSetTableSession: (token: string) => Promise<boolean>;
  clearSession: () => void;
}

const TableSessionContext = createContext<TableSessionContextValue | undefined>(undefined);

const SESSION_STORAGE_KEY = 'smart-restaurant-table-session';

export function TableSessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<TableSession | null>(null);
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

  const verifyAndSetTableSession = useCallback(async (token: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await apiClient.verifyQrToken(token);
      
      const newSession: TableSession = {
        tableId: result.tableId,
        tableNumber: result.tableNumber,
        tableCapacity: result.tableCapacity,
        tableLocation: result.tableLocation,
      };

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
    setError(null);
  }, []);

  const value: TableSessionContextValue = {
    session,
    isValidSession: session !== null,
    isLoading,
    error,
    verifyAndSetTableSession,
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
