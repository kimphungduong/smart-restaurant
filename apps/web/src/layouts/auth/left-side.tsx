import { Outlet } from 'react-router-dom';
import { Logo } from '@/components/logo';

export function AuthLeftSide() {
  return (
    <div className="relative w-full lg:w-1/2 flex flex-col p-6 sm:p-8 lg:p-16 overflow-y-auto">
      <div className="w-full max-w-[440px] mx-auto my-auto">
        {/* Logo */}
        <div className="mb-8 ">
          <Logo to="/" showSubtitle={false} />
        </div>

        {/* Form Content */}
        <Outlet />
      </div>
    </div>
  );
}
