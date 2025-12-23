import { Outlet, Link, useLocation } from 'react-router-dom';

export default function AdminLayout() {
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path: string) => {
    if (path === '/admin') {
      return currentPath === '/admin';
    }
    return currentPath.startsWith(path);
  };

  return (
    <div className="relative flex h-screen w-full overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-[#f5f2f0] bg-white lg:flex">
        <div className="flex h-full flex-col justify-between p-4">
          <div className="flex flex-col gap-4">
            {/* Logo */}
            <div className="flex gap-3 px-2 py-2">
              <div
                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 shadow-sm"
                style={{
                  backgroundImage:
                    "url('https://lh3.googleusercontent.com/aida-public/AB6AXuC0KmNnQcyWexA0PkWtSQz0e5rkasjrf7geHULsavU9Bs088jrlm8Z2OFYQUWhzemH8jqLPcuW8QiHNbja-d7lyiWYSPg81rfBsoR5WTNMEFpY-AJ64PRKX7XTzpeDdPAg7vH59cCgxNyImnXtJGVG7H6nHssHahGxEPKeWR8lOh7JrrtZ2hqxz7UvizLMg5ZuSg-WDbPSUWy2Z5BBSOdQmb_Xo3sOJkJcjVkQcfSPH72mGAT4uaHwK1iSUdtveb9DeaisXFKwdY0o')",
                }}
              ></div>
              <div className="flex flex-col justify-center">
                <h1 className="text-[#181411] text-base font-bold leading-normal">Smart Restaurant</h1>
                <p className="text-[#8c725f] text-xs font-normal leading-normal">Admin Panel</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex flex-col gap-2 mt-4">
              <Link
                to="/admin"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                  isActive('/admin') && currentPath === '/admin'
                    ? 'bg-primary/10'
                    : 'hover:bg-[#f5f2f0]'
                }`}
              >
                <span
                  className={`material-symbols-outlined ${
                    isActive('/admin') && currentPath === '/admin' ? 'text-primary' : 'text-[#181411]'
                  }`}
                >
                  dashboard
                </span>
                <p
                  className={`text-sm leading-normal ${
                    isActive('/admin') && currentPath === '/admin'
                      ? 'text-primary font-bold'
                      : 'text-[#181411] font-medium'
                  }`}
                >
                  Tổng quan
                </p>
              </Link>

              <Link
                to="/admin/menu"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                  isActive('/admin/menu') ? 'bg-primary/10' : 'hover:bg-[#f5f2f0]'
                }`}
              >
                <span
                  className={`material-symbols-outlined ${
                    isActive('/admin/menu') ? 'text-primary' : 'text-[#181411]'
                  }`}
                >
                  restaurant_menu
                </span>
                <p
                  className={`text-sm leading-normal ${
                    isActive('/admin/menu') ? 'text-primary font-bold' : 'text-[#181411] font-medium'
                  }`}
                >
                  Thực đơn
                </p>
              </Link>

              <Link
                to="/admin/tables"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                  isActive('/admin/tables') ? 'bg-primary/10' : 'hover:bg-[#f5f2f0]'
                }`}
              >
                <span
                  className={`material-symbols-outlined ${
                    isActive('/admin/tables') ? 'text-primary' : 'text-[#181411]'
                  }`}
                >
                  qr_code_2
                </span>
                <p
                  className={`text-sm leading-normal ${
                    isActive('/admin/tables') ? 'text-primary font-bold' : 'text-[#181411] font-medium'
                  }`}
                >
                  Bàn & QR
                </p>
              </Link>
            </nav>
          </div>

          {/* User Profile */}
          <div className="p-2 border-t border-[#f5f2f0] mt-4">
            <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#f5f2f0] transition-colors cursor-pointer">
              <div className="bg-gradient-to-br from-primary to-[#e0650f] rounded-full size-9 flex items-center justify-center text-white font-bold text-sm">
                QV
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-[#181411]">Quản lý Viên</span>
                <span className="text-xs text-[#8c725f]">manager@smartresto...</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#f8f7f5]">
        {/* Header */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#f5f2f0] bg-white px-6 py-3 sticky top-0 z-20">
          <div className="flex items-center gap-4 text-[#181411]">
            <h2 className="text-[#181411] text-lg font-bold leading-tight tracking-[-0.015em]">Admin Panel</h2>
          </div>
          <div className="flex flex-1 justify-end gap-4 items-center">
            <button className="flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-[#f5f2f0] text-[#181411] hover:bg-gray-200 transition-colors">
              <span className="material-symbols-outlined text-[20px]">notifications</span>
            </button>
          </div>
        </header>

        {/* Content - This is where child routes render */}
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
