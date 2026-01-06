import { QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { queryClient } from '@/api/query-client';
import { Toaster } from '@/components/ui/sonner';
import { app } from '@/config';
import { AuthProvider } from '@/providers/auth-provider';
import { ThemeProvider } from '@/providers/theme-provider';
import { CartProvider } from '@/providers/cart-context';
import { TableSessionProvider, useTableSession } from '@/providers/table-session-context';
import { Router } from '@/routes/router';

// Wrapper component to connect TableSession with Cart
function CartWithTableSession({ children }: { children: ReactNode }) {
  const { session } = useTableSession();
  return <CartProvider tableId={session?.tableId}>{children}</CartProvider>;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider storageKey={app.themeStorageKey}>
        <AuthProvider>
          <TableSessionProvider>
            <CartWithTableSession>
              <Router />
              <Toaster />
            </CartWithTableSession>
          </TableSessionProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
