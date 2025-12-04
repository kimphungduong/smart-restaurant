import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthImageFallback } from '@/components/figma/auth-image-fallback';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  // Register fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate login/register
    setTimeout(() => {
      setIsLoading(false);
      if (isRegister) {
        console.log('Register:', {
          fullName,
          email,
          phone,
          restaurantName,
          password,
        });
      } else {
        console.log('Login:', { email, password });
      }
    }, 1500);
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setIsLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-8 relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100"
      style={{ fontFamily: 'Poppins, sans-serif' }}
    >
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-400/30 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-amber-400/30 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        />
        <div
          className="absolute -bottom-40 right-1/3 w-96 h-96 bg-orange-300/30 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        />
      </div>

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-4xl h-[560px] bg-white rounded-3xl shadow-2xl overflow-hidden z-10"
      >
        <div className="relative w-full h-full flex">
          {/* Left Side - Image Panel (moves to right when register) */}
          <motion.div
            animate={{
              x: isRegister ? '100%' : '0%',
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 30,
            }}
            className="absolute inset-y-0 left-0 w-1/2 z-10"
          >
            <div className="relative w-full h-full overflow-hidden">
              {/* Background Image with Ken Burns Effect */}
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  repeatType: 'reverse',
                }}
                className="absolute inset-0"
              >
                <AuthImageFallback
                  src="https://images.unsplash.com/photo-1742633882701-63993d9026f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaW5lJTIwZGluaW5nJTIwcmVzdGF1cmFudCUyMGFtYmlhbmNlfGVufDF8fHx8MTc2NDgxNzIzNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Restaurant Interior"
                  className="w-full h-full object-cover"
                />
              </motion.div>

              {/* Modern Gradient Overlay with Multiple Layers */}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-600/70 via-orange-500/50 to-amber-600/60" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />

              {/* Animated Gradient Orbs */}
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  repeatType: 'reverse',
                }}
                className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-yellow-400/40 to-orange-500/40 rounded-full blur-3xl"
              />
              <motion.div
                animate={{
                  scale: [1.2, 1, 1.2],
                  opacity: [0.2, 0.4, 0.2],
                }}
                transition={{
                  duration: 10,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  delay: 1,
                }}
                className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-gradient-to-tl from-amber-400/30 to-red-500/30 rounded-full blur-3xl"
              />

              {/* Decorative Pattern Overlay */}
              <div className="absolute inset-0 opacity-10">
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                  }}
                />
              </div>

              <div className="absolute inset-0 flex flex-col justify-center items-center text-white p-12">
                <motion.div
                  key={isRegister ? 'register-content' : 'login-content'}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="text-center relative z-10"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      delay: 0.2,
                      type: 'spring',
                      stiffness: 200,
                      damping: 15,
                    }}
                    className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl mb-5 border border-white/40 shadow-2xl shadow-black/20 relative overflow-hidden"
                  >
                    {/* Shimmer effect on icon container */}
                    <motion.div
                      animate={{
                        x: ['-200%', '200%'],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        repeatDelay: 2,
                      }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    />
                    <UtensilsCrossed className="w-8 h-8 relative z-10" />
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-3xl mb-3 tracking-tight font-bold drop-shadow-lg"
                  >
                    Restaurant
                    <br />
                    <span className="bg-gradient-to-r from-white via-yellow-100 to-white bg-clip-text text-transparent">
                      Management
                    </span>
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-sm text-white/90 mb-6 leading-relaxed max-w-xs font-light drop-shadow-md"
                  >
                    {isRegister
                      ? 'Hệ thống quản lý nhà hàng hiện đại với QR Menu Ordering'
                      : 'Quản lý nhà hàng thông minh, nâng cao trải nghiệm khách hàng'}
                  </motion.p>

                  <div className="flex items-center justify-center gap-6 mt-8">
                    {[
                      { number: '500+', label: 'Nhà hàng' },
                      { number: '50K+', label: 'Đơn/ngày' },
                      { number: '99.9%', label: 'Uptime' },
                    ].map((stat, index) => (
                      <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                        className="text-center bg-white/10 backdrop-blur-sm px-3 py-2 rounded-xl border border-white/20"
                      >
                        <div className="text-xl mb-0.5 font-bold bg-gradient-to-br from-white to-yellow-100 bg-clip-text text-transparent">
                          {stat.number}
                        </div>
                        <div className="text-[10px] text-white/85 font-medium uppercase tracking-wide">
                          {stat.label}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Right Side - Form Panel (moves to left when register) */}
          <motion.div
            animate={{
              x: isRegister ? '-100%' : '0%',
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 30,
            }}
            className="absolute inset-y-0 right-0 w-1/2 bg-white"
          >
            <div className="h-full flex items-center justify-center p-10">
              <div className="w-full max-w-sm">
                <AnimatePresence mode="wait">
                  {!isRegister ? (
                    <motion.div
                      key="login"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="mb-8">
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 }}
                        >
                          <h2 className="text-2xl text-gray-900 font-semibold bg-gradient-to-r from-gray-900 via-orange-600 to-orange-500 bg-clip-text text-transparent mb-2">
                            Đăng nhập
                          </h2>
                        </motion.div>
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.2 }}
                          className="text-gray-500 font-light text-sm"
                        >
                          Chào mừng bạn quay trở lại!
                        </motion.p>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Email Input */}
                        <div>
                          <label
                            htmlFor="email"
                            className="block text-xs   text-gray-700 mb-1.5 font-medium"
                          >
                            Email 222
                          </label>
                          <div className="relative group">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                            <input
                              id="email"
                              type="email"
                              value={email}
                              onChange={e => setEmail(e.target.value)}
                              placeholder="your@email.com"
                              required
                              className="w-full pl-10 pr-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm"
                            />
                          </div>
                        </div>

                        {/* Password Input */}
                        <div>
                          <label
                            htmlFor="password"
                            className="block text-xs text-gray-700 mb-1.5 font-medium"
                          >
                            Mật khẩu
                          </label>
                          <div className="relative group">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                            <input
                              id="password"
                              type={showPassword ? 'text' : 'password'}
                              value={password}
                              onChange={e => setPassword(e.target.value)}
                              placeholder="••••••••••"
                              required
                              className="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-500 transition-colors p-1"
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Remember & Forgot */}
                        <div className="flex items-center justify-between pt-0.5">
                          <label className="flex items-center gap-2 cursor-pointer group">
                            <input
                              type="checkbox"
                              className="w-3.5 h-3.5 rounded border-gray-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
                            />
                            <span className="text-xs text-gray-600 font-light">
                              Ghi nhớ đăng nhập
                            </span>
                          </label>
                          <a
                            href="#"
                            className="text-xs text-orange-600 hover:text-orange-700 font-medium transition-colors"
                          >
                            Quên mật khẩu?
                          </a>
                        </div>

                        {/* Submit Button */}
                        <motion.button
                          type="submit"
                          disabled={isLoading}
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full relative overflow-hidden bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 text-white py-2.5 rounded-xl transition-all shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/25 flex items-center justify-center gap-2 disabled:opacity-70 mt-5 font-medium group text-xs"
                          style={{
                            backgroundSize: '200% 100%',
                            backgroundPosition: '0% 0%',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.backgroundPosition = '100% 0%';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.backgroundPosition = '0% 0%';
                          }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                          {isLoading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Đang xử lý...</span>
                            </>
                          ) : (
                            <>
                              <span className="relative z-10">Đăng nhập</span>
                              <ArrowRight className="w-3.5 h-3.5 relative z-10 group-hover:translate-x-1 transition-transform" />
                            </>
                          )}
                        </motion.button>
                      </form>

                      {/* Divider */}
                      <div className="relative my-5">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center text-xs">
                          <span className="px-3 bg-white text-gray-400 font-light">hoặc</span>
                        </div>
                      </div>

                      {/* Sign Up Link */}
                      <div className="text-center mt-2">
                        <p className="text-gray-600 font-light text-xs">
                          Chưa có tài khoản?{' '}
                          <button
                            onClick={toggleMode}
                            className="text-orange-600 hover:text-orange-700 font-medium transition-colors text-xs"
                          >
                            Đăng ký ngay
                          </button>
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="register"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="mb-6">
                        <h2 className="text-2xl text-gray-900 font-semibold mb-2">Đăng ký</h2>
                        <p className="text-gray-500 font-light text-sm">
                          Tạo tài khoản mới của bạn!
                        </p>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                          {/* Full Name */}
                          <div>
                            <label
                              htmlFor="fullName"
                              className="block text-xs text-gray-700 mb-1.5 font-medium"
                            >
                              Họ và tên
                            </label>
                            <div className="relative group">
                              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                              <input
                                id="fullName"
                                type="text"
                                value={fullName}
                                onChange={e => setFullName(e.target.value)}
                                placeholder="Nguyễn Văn A"
                                required
                                className="w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm"
                              />
                            </div>
                          </div>

                          {/* Phone */}
                          <div>
                            <label
                              htmlFor="phone"
                              className="block text-xs text-gray-700 mb-1.5 font-medium"
                            >
                              Số điện thoại
                            </label>
                            <div className="relative group">
                              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                              <input
                                id="phone"
                                type="tel"
                                value={phone}
                                onChange={e => setPhone(e.target.value)}
                                placeholder="0912345678"
                                required
                                className="w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Email */}
                        <div>
                          <label
                            htmlFor="reg-email"
                            className="block text-xs text-gray-700 mb-1.5 font-medium"
                          >
                            Email
                          </label>
                          <div className="relative group">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                            <input
                              id="reg-email"
                              type="email"
                              value={email}
                              onChange={e => setEmail(e.target.value)}
                              placeholder="your@email.com"
                              required
                              className="w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm"
                            />
                          </div>
                        </div>

                        {/* Restaurant Name */}
                        <div>
                          <label
                            htmlFor="restaurant"
                            className="block text-xs text-gray-700 mb-1.5 font-medium"
                          >
                            Tên nhà hàng
                          </label>
                          <div className="relative group">
                            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                            <input
                              id="restaurant"
                              type="text"
                              value={restaurantName}
                              onChange={e => setRestaurantName(e.target.value)}
                              placeholder="Nhà hàng của bạn"
                              required
                              className="w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          {/* Password */}
                          <div>
                            <label
                              htmlFor="reg-password"
                              className="block text-xs text-gray-700 mb-1.5 font-medium"
                            >
                              Mật khẩu
                            </label>
                            <div className="relative group">
                              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                              <input
                                id="reg-password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                className="w-full pl-10 pr-10 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-500 transition-colors"
                              >
                                {showPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Confirm Password */}
                          <div>
                            <label
                              htmlFor="confirm-password"
                              className="block text-xs text-gray-700 mb-1.5 font-medium"
                            >
                              Xác nhận mật khẩu
                            </label>
                            <div className="relative group">
                              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                              <input
                                id="confirm-password"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                className="w-full pl-10 pr-10 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm"
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-500 transition-colors"
                              >
                                {showConfirmPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Submit Button */}
                        <motion.button
                          type="submit"
                          disabled={isLoading}
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full relative overflow-hidden bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 text-white py-2.5 rounded-xl transition-all shadow-md shadow-orange-500/20 hover:shadow-lg hover-shadow-orange-500/25 flex items-center justify-center gap-2 disabled:opacity-70 mt-5 font-medium group text-xs"
                          style={{
                            backgroundSize: '200% 100%',
                            backgroundPosition: '0% 0%',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.backgroundPosition = '100% 0%';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.backgroundPosition = '0% 0%';
                          }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                          {isLoading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Đang xử lý...</span>
                            </>
                          ) : (
                            <>
                              <span className="relative z-10">Đăng ký</span>
                              <ArrowRight className="w-3.5 h-3.5 relative z-10 group-hover:translate-x-1 transition-transform" />
                            </>
                          )}
                        </motion.button>
                      </form>

                      {/* Divider */}
                      <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center text-xs">
                          <span className="px-3 bg-white text-gray-400 font-light">hoặc</span>
                        </div>
                      </div>

                      {/* Login Link */}
                      <div className="text-center">
                        <p className="text-gray-600 font-light text-xs">
                          Đã có tài khoản?{' '}
                          <button
                            onClick={toggleMode}
                            className="text-orange-600 hover:text-orange-700 font-medium transition-colors text-xs"
                          >
                            Đăng nhập ngay
                          </button>
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
