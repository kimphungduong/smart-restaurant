import { ChevronRight, Coffee, Globe, MapPin, UtensilsCrossed } from 'lucide-react';
import { motion } from 'motion/react';

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  displayCode: string;
  gradient: string;
}

const LANGUAGES: Language[] = [
  {
    code: 'vi',
    name: 'Vietnamese',
    nativeName: 'Tiếng Việt',
    flag: '🇻🇳',
    displayCode: 'VI',
    gradient: 'from-red-500 to-red-600',
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    displayCode: 'EN',
    gradient: 'from-blue-500 to-blue-600',
  },
  {
    code: 'zh',
    name: 'Chinese',
    nativeName: '中文',
    flag: '🇨🇳',
    displayCode: 'CN',
    gradient: 'from-rose-500 to-rose-600',
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    flag: '🇯🇵',
    displayCode: 'JP',
    gradient: 'from-pink-500 to-pink-600',
  },
  {
    code: 'ko',
    name: 'Korean',
    nativeName: '한국어',
    flag: '🇰🇷',
    displayCode: 'KR',
    gradient: 'from-indigo-500 to-indigo-600',
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    displayCode: 'FR',
    gradient: 'from-violet-500 to-violet-600',
  },
];

interface LanguageSelectionProps {
  onLanguageSelect: (languageCode: string) => void;
}

export default function LanguageSelection({ onLanguageSelect }: LanguageSelectionProps) {
  // Mock table info from QR code
  const tableInfo = {
    restaurantName: 'Nhà Hàng Hương Việt',
    restaurantNameEn: 'Huong Viet Restaurant',
    tableNumber: 'A-05',
    location: 'Tầng 1, Khu A',
    locationEn: 'Floor 1, Area A',
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50/30 to-gray-50 flex flex-col relative overflow-hidden"
      style={{ fontFamily: 'Poppins, sans-serif' }}
    >
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(251, 146, 60, 0.08) 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      {/* Soft Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-orange-200/20 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gradient-to-tl from-orange-200/20 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Content Container */}
      <div className="relative flex-1 flex flex-col max-w-lg mx-auto w-full">
        {/* Header with Restaurant Info */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="pt-16 pb-10 px-6 text-center"
        >
          {/* Logo */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 20 }}
            className="inline-block mb-8 relative"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-[24px] shadow-2xl shadow-orange-500/25 flex items-center justify-center relative overflow-hidden">
              {/* Shine effect */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent" />
              <UtensilsCrossed className="w-10 h-10 text-white relative z-10" strokeWidth={2} />
            </div>
            {/* Small accent dot */}
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-orange-400 rounded-full border-4 border-gray-50" />
          </motion.div>

          {/* Restaurant Name */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <h1 className="text-[28px] font-bold text-gray-900 mb-1.5 tracking-tight">
              {tableInfo.restaurantName}
            </h1>
            <p className="text-sm text-gray-500 mb-6">{tableInfo.restaurantNameEn}</p>
          </motion.div>

          {/* Table Info Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-5 py-3 bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg shadow-gray-900/5 border border-gray-200/50"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-orange-100 rounded-full flex items-center justify-center">
                <MapPin className="w-3.5 h-3.5 text-orange-600" strokeWidth={2.5} />
              </div>
              <span className="font-semibold text-gray-900">Bàn {tableInfo.tableNumber}</span>
            </div>
            <div className="w-1 h-1 bg-gray-300 rounded-full" />
            <span className="text-xs text-gray-600">{tableInfo.location}</span>
          </motion.div>
        </motion.div>

        {/* Language Selection Section */}
        <div className="flex-1 px-6 pb-10">
          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center gap-2 mb-2">
              <Globe className="w-5 h-5 text-orange-600" strokeWidth={2} />
              <h2 className="text-lg font-semibold text-gray-900">Select Your Language</h2>
            </div>
            <p className="text-sm text-gray-500">Chọn ngôn ngữ của bạn</p>
          </motion.div>

          {/* Language Cards - Vertical List */}
          <div className="space-y-3 max-w-md mx-auto">
            {LANGUAGES.map((language, index) => (
              <motion.button
                key={language.code}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.6 + index * 0.06,
                  duration: 0.4,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{
                  y: -4,
                  transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onLanguageSelect(language.code)}
                className="group relative w-full"
              >
                {/* Card */}
                <div className="relative bg-white rounded-2xl p-4 shadow-sm border border-gray-200/60 hover:border-orange-300 hover:shadow-xl hover:shadow-orange-500/5 transition-all duration-300">
                  {/* Content */}
                  <div className="relative flex items-center gap-4">
                    {/* Flag Container */}
                    <div className="relative flex-shrink-0">
                      <motion.div
                        whileHover={{ scale: 1.08, rotate: 5 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                        className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-white shadow-md group-hover:shadow-lg flex items-center justify-center relative overflow-hidden"
                      >
                        {/* Subtle inner glow */}
                        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent" />

                        {/* Flag Emoji */}
                        <span
                          className="relative z-10 text-[40px] leading-none"
                          style={{
                            filter: 'contrast(1.1) saturate(1.1)',
                            textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                          }}
                        >
                          {language.flag}
                        </span>
                      </motion.div>
                    </div>

                    {/* Language Info */}
                    <div className="flex-1 text-left min-w-0">
                      <div className="font-semibold text-gray-900 mb-1">{language.nativeName}</div>
                      <div className="text-xs text-gray-400 uppercase tracking-wider font-medium">
                        {language.name}
                      </div>
                    </div>

                    {/* Arrow indicator */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8, x: -10 }}
                      whileHover={{ opacity: 1, scale: 1, x: 0 }}
                      className="flex-shrink-0"
                    >
                      <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-sm shadow-orange-500/20">
                        <ChevronRight className="w-4 h-4 text-white" strokeWidth={2.5} />
                      </div>
                    </motion.div>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="px-6 pb-8 text-center"
        >
          <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
            <Coffee className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Powered by QR Menu System</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
