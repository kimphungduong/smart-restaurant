import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/api/query-client';
import { Toaster } from '@/components/ui/sonner';
import { app } from '@/config';
import { AuthProvider } from '@/providers/auth-provider';
import { ThemeProvider } from '@/providers/theme-provider';
import { Router } from '@/routes/router';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider storageKey={app.themeStorageKey}>
        <AuthProvider>
          <Router />
          <Toaster />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
