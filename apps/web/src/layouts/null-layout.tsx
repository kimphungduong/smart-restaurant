import { Outlet } from 'react-router-dom';

export function NullLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* CONTENT */}
      <main className="">
        <Outlet />
      </main>
    </div>
  );
}
