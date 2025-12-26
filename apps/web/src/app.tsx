import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './api/query-client';
import { Toaster } from './components/ui/sonner';
import { AuthProvider } from './providers/auth-provider';
import { Router } from './routes';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}
