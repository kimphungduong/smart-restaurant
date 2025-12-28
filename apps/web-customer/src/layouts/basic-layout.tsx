import { Outlet } from 'react-router-dom';
import { Separator } from '@/components/ui/separator';

export function BasicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* HEADER */}
      <header className="w-full border-b"></header>

      {/* CONTENT */}
      <main className="container mx-auto flex-1 px-4 py-6">
        <Outlet />
      </main>

      <Separator />

      {/* FOOTER */}
      <footer className="h-16 flex items-center justify-center text-sm text-muted-foreground">
        © 2025 TalkFlow – All rights reserved.
      </footer>
    </div>
  );
}
