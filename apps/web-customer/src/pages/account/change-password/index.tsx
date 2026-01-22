import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { client } from '@/api/axios';
import { paths } from '@/routes';

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Validation
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!currentPassword) {
      newErrors.currentPassword = 'Vui lòng nhập mật khẩu hiện tại';
    }

    if (!newPassword) {
      newErrors.newPassword = 'Vui lòng nhập mật khẩu mới';
    } else if (newPassword.length < 8) {
      newErrors.newPassword = 'Mật khẩu phải có ít nhất 8 ký tự';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Vui lòng xác nhận mật khẩu mới';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsPending(true);
    try {
      await client.post('me/change-password', {
        currentPassword,
        newPassword,
        confirmNewPassword: confirmPassword,
      });

      toast.success('Đổi mật khẩu thành công!');
      navigate(paths.menu);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Mật khẩu hiện tại không đúng';
      toast.error(message);
    } finally {
      setIsPending(false);
    }
  };

  const getPasswordStrength = (password: string) => {
    if (!password) return { level: 0, text: '', color: '' };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) return { level: strength, text: 'Yếu', color: 'bg-red-500' };
    if (strength <= 3) return { level: strength, text: 'Trung bình', color: 'bg-yellow-500' };
    return { level: strength, text: 'Mạnh', color: 'bg-green-500' };
  };

  const passwordStrength = getPasswordStrength(newPassword);

  return (
    <div className="min-h-screen bg-gray-50 font-work text-neutral-900 dark:bg-[#1e1e1e] dark:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-gray-800 dark:bg-[#2c2019]/90">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
            aria-label="Quay lại"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-lg font-bold leading-none text-gray-900 dark:text-white">
            Đổi mật khẩu
          </h2>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-md p-4 pb-24 sm:p-6">
        {/* Security Icon */}
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 shadow-lg shadow-orange-500/30">
            <span className="material-symbols-outlined text-4xl text-white">lock</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Bảo mật tài khoản</h3>
          <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
            Tạo mật khẩu mạnh để bảo vệ tài khoản
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Current Password */}
          <div className="space-y-1.5">
            <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Mật khẩu hiện tại
            </label>
            <div className="group relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400 transition-colors group-focus-within:text-primary-orange">
                key
              </span>
              <input
                className={`w-full rounded-xl border bg-white py-3.5 pl-12 pr-12 text-sm font-medium text-gray-900 shadow-sm outline-none transition-all placeholder-gray-400 focus:ring-2 dark:bg-gray-800 dark:text-white ${
                  errors.currentPassword
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-gray-200 focus:border-primary-orange focus:ring-primary-orange/20 dark:border-gray-700'
                }`}
                placeholder="Nhập mật khẩu hiện tại"
                type={showCurrentPassword ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (errors.currentPassword)
                    setErrors((prev) => ({ ...prev, currentPassword: '' }));
                }}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showCurrentPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {errors.currentPassword && (
              <p className="ml-1 text-xs text-red-500">{errors.currentPassword}</p>
            )}
          </div>

          {/* Divider */}
          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-gray-50 px-3 text-xs text-gray-500 dark:bg-[#1e1e1e]">
                Mật khẩu mới
              </span>
            </div>
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Mật khẩu mới
            </label>
            <div className="group relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400 transition-colors group-focus-within:text-primary-orange">
                lock
              </span>
              <input
                className={`w-full rounded-xl border bg-white py-3.5 pl-12 pr-12 text-sm font-medium text-gray-900 shadow-sm outline-none transition-all placeholder-gray-400 focus:ring-2 dark:bg-gray-800 dark:text-white ${
                  errors.newPassword
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-gray-200 focus:border-primary-orange focus:ring-primary-orange/20 dark:border-gray-700'
                }`}
                placeholder="Tạo mật khẩu mới (ít nhất 8 ký tự)"
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (errors.newPassword) setErrors((prev) => ({ ...prev, newPassword: '' }));
                }}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showNewPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {errors.newPassword && (
              <p className="ml-1 text-xs text-red-500">{errors.newPassword}</p>
            )}

            {/* Password Strength Indicator */}
            {newPassword && (
              <div className="mt-2 space-y-1.5">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-all ${
                        i <= passwordStrength.level
                          ? passwordStrength.color
                          : 'bg-gray-200 dark:bg-gray-700'
                      }`}
                    />
                  ))}
                </div>
                <p
                  className={`text-xs font-medium ${
                    passwordStrength.level <= 2
                      ? 'text-red-500'
                      : passwordStrength.level <= 3
                        ? 'text-yellow-600'
                        : 'text-green-600'
                  }`}
                >
                  Độ mạnh: {passwordStrength.text}
                </p>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="ml-1 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Xác nhận mật khẩu mới
            </label>
            <div className="group relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-gray-400 transition-colors group-focus-within:text-primary-orange">
                check_circle
              </span>
              <input
                className={`w-full rounded-xl border bg-white py-3.5 pl-12 pr-12 text-sm font-medium text-gray-900 shadow-sm outline-none transition-all placeholder-gray-400 focus:ring-2 dark:bg-gray-800 dark:text-white ${
                  errors.confirmPassword
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                    : confirmPassword && confirmPassword === newPassword
                      ? 'border-primary-orange focus:border-primary-orange focus:ring-primary-orange/20'
                      : 'border-gray-200 focus:border-primary-orange focus:ring-primary-orange/20 dark:border-gray-700'
                }`}
                placeholder="Nhập lại mật khẩu mới"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword)
                    setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showConfirmPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
              {confirmPassword && confirmPassword === newPassword && (
                <span className="absolute right-12 top-1/2 -translate-y-1/2 text-primary-orange">
                  <span className="material-symbols-outlined text-[18px]">check</span>
                </span>
              )}
            </div>
            {errors.confirmPassword && (
              <p className="ml-1 text-xs text-red-500">{errors.confirmPassword}</p>
            )}
          </div>

          {/* Tips */}
          <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-900/20">
            <div className="flex gap-3">
              <span className="material-symbols-outlined text-blue-500">info</span>
              <div className="text-xs text-blue-800 dark:text-blue-300">
                <p className="font-bold mb-1">Mật khẩu mạnh nên có:</p>
                <ul className="space-y-0.5 text-blue-700 dark:text-blue-400">
                  <li>• Ít nhất 8 ký tự</li>
                  <li>• Chữ hoa và chữ thường</li>
                  <li>• Số và ký tự đặc biệt (!@#$%...)</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 rounded-xl border border-gray-300 bg-white py-3.5 text-[15px] font-bold text-gray-700 transition-all hover:bg-gray-100 active:scale-[0.98] dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
            >
              Huỷ
            </button>
            <button
              className="flex-1 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-orange-500/25 transition-all hover:from-orange-600 hover:to-orange-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={isPending}
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  Đang xử lý...
                </span>
              ) : (
                'Đổi mật khẩu'
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
