import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { client } from '@/api/axios';
import { useAuth } from '@/hooks';
import { paths } from '@/features/customer';
import { useCart } from '@/providers/cart-context';
import { useTableSession } from '@/providers/table-session-context';

export default function CustomerInfoPage() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { totalItems } = useCart();
  const { session } = useTableSession();
  const tableNumber = session?.tableNumber;
  const [isPending, setIsPending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');
  const [allergies, setAllergies] = useState('');
  const [favorites, setFavorites] = useState('');

  // Sync form state when user data loads/changes
  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setPhone(user.phone || '');
      setAvatar(user.avatar || '');
      setAllergies(user.preferences?.allergies?.join(', ') || '');
      setFavorites(user.preferences?.notes || '');
    }
  }, [user]);

  const getAvatarSrc = () => {
    if (avatar) return avatar;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=f97316&color=fff&size=128`;
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn file ảnh');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Kích thước ảnh tối đa 2MB');
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setAvatar(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);

    try {
      const allergiesArray = allergies
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);

      const payload = {
        fullName,
        phone: phone || undefined,
        avatar: avatar || undefined,
        preferences: {
          allergies: allergiesArray.length > 0 ? allergiesArray : undefined,
          notes: favorites || undefined,
        },
      };

      await client.put('me', payload);
      toast.success('Cập nhật thông tin thành công!');
      await refreshUser();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Có lỗi xảy ra';
      toast.error(message);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-work text-neutral-900 dark:bg-[#1e1e1e] dark:text-white">
      {/* Header - Consistent with MenuHeader */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-gray-800 dark:bg-[#2c2019]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          {/* Left Side: Back Button + Title */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
              aria-label="Quay lại"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h2 className="text-lg font-bold leading-none text-gray-900 dark:text-white">
              Thông tin cá nhân
            </h2>
          </div>

          {/* Right Side: Actions */}
          <div className="flex shrink-0 items-center gap-3">
            {tableNumber && (
              <div className="hidden whitespace-nowrap rounded-full bg-primary-orange/10 px-3 py-1.5 text-xs font-bold text-primary-orange sm:block">
                Bàn {tableNumber}
              </div>
            )}

            <button
              aria-label="Tài khoản"
              className="flex size-10 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">person</span>
            </button>
            <button
              aria-label="Giỏ hàng"
              className="relative flex size-10 items-center justify-center rounded-full bg-primary-orange text-white shadow-lg shadow-orange-500/30 transition-transform active:scale-95"
              onClick={() => navigate(paths.order.cart)}
            >
              <span className="material-symbols-outlined text-[20px]">shopping_cart</span>
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-md p-4 pb-24 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar */}
          <div className="flex flex-col items-center">
            <div className="group relative">
              <img
                alt="Avatar"
                className="size-24 rounded-full border-4 border-white object-cover shadow-lg dark:border-gray-700"
                src={getAvatarSrc()}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleAvatarClick}
                className="absolute bottom-0 right-0 flex size-8 items-center justify-center rounded-full border-3 border-white bg-primary-orange text-white shadow-md transition-all hover:bg-orange-600 hover:scale-110 dark:border-gray-700"
              >
                <span className="material-symbols-outlined text-[14px]">photo_camera</span>
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-400">Nhấn vào biểu tượng camera để đổi ảnh</p>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Họ và tên
              </label>
              <div className="group relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400 transition-colors group-focus-within:text-primary-orange">
                  person
                </span>
                <input
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm font-semibold text-gray-900 shadow-sm outline-none transition-all placeholder-gray-400 focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  placeholder="Nhập họ tên của bạn"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>

            {/* Email (readonly) */}
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Email
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400">
                  mail
                </span>
                <input
                  className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 py-3 pl-11 pr-10 text-sm font-medium text-gray-500 opacity-70 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
                  readOnly
                  type="email"
                  value={user?.email || ''}
                />
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-[18px] text-green-500">
                  verified
                </span>
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Số điện thoại
              </label>
              <div className="group relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400 transition-colors group-focus-within:text-primary-orange">
                  call
                </span>
                <input
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm font-semibold text-gray-900 shadow-sm outline-none transition-all placeholder-gray-400 focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  placeholder="VD: 0912 345 678"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            {/* SỞ THÍCH ẨM THỰC */}
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Sở thích ẩm thực
              </label>
              <div className="group relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400 transition-colors group-focus-within:text-primary-orange">
                  restaurant
                </span>
                <input
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm font-semibold text-gray-900 shadow-sm outline-none transition-all placeholder-gray-400 focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  placeholder="VD: Món Việt, đồ nướng, hải sản..."
                  type="text"
                  value={favorites}
                  onChange={(e) => setFavorites(e.target.value)}
                />
              </div>
            </div>

            {/* DỊ ỨNG THỰC PHẨM */}
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Dị ứng thực phẩm
              </label>
              <div className="group relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400 transition-colors group-focus-within:text-primary-orange">
                  warning
                </span>
                <input
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm font-semibold text-gray-900 shadow-sm outline-none transition-all placeholder-gray-400 focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  placeholder="VD: đậu phộng, hải sản (phân cách bằng dấu phẩy)"
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 rounded-xl border border-gray-300 bg-white py-3.5 text-[15px] font-bold text-gray-700 transition-all hover:bg-gray-100 active:scale-[0.98] dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
            >
              Huỷ
            </button>
            <button
              className="flex-1 rounded-xl bg-primary-orange py-3.5 text-[15px] font-bold text-white shadow-lg shadow-orange-500/20 transition-all hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={isPending}
            >
              {isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
