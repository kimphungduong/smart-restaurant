import { Outlet } from 'react-router-dom';
import { Logo } from '@/components/logo';

export function AuthLayout() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-linear-to-br from-primary/10 via-background to-secondary/10 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(120,119,198,0.1),transparent_50%)] pointer-events-none"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,107,107,0.1),transparent_50%)] pointer-events-none"></div>

      <div className="relative w-full max-w-xl mx-auto p-6 sm:p-8 lg:p-10 bg-card/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-border/50 ring-1 ring-primary/20">
        {/* Logo */}
        <div className="mb-8">
          <Logo to="/" showSubtitle={false} />
        </div>

        {/* Form Content */}
        <Outlet />
      </div>
    </div>
  );
}
