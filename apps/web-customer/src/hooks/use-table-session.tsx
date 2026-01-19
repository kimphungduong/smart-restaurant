import { useState, useEffect, useCallback } from 'react';

const TABLE_SESSION_KEY = 'restaurant_table_session';

interface TableSession {
  tableId: string;
  tableNumber: string;
  scannedAt: string;
}

/**
 * Hook to manage table session state.
 * Stores tableId in sessionStorage so it persists across page refreshes
 * but clears when the browser tab is closed.
 */
export function useTableSession() {
  const [session, setSession] = useState<TableSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load session on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(TABLE_SESSION_KEY);
      if (stored) {
        setSession(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load table session:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Set table session
  const setTableSession = useCallback((tableId: string, tableNumber: string) => {
    const newSession: TableSession = {
      tableId,
      tableNumber,
      scannedAt: new Date().toISOString(),
    };
    sessionStorage.setItem(TABLE_SESSION_KEY, JSON.stringify(newSession));
    setSession(newSession);
  }, []);

  // Clear table session
  const clearTableSession = useCallback(() => {
    sessionStorage.removeItem(TABLE_SESSION_KEY);
    setSession(null);
  }, []);

  return {
    tableId: session?.tableId ?? null,
    tableNumber: session?.tableNumber ?? null,
    hasTable: !!session,
    isLoading,
    setTableSession,
    clearTableSession,
  };
}
