import { useState } from 'react';
import { motion } from 'motion/react';

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flagColor: string;
  flagText: string;
  flagTextColor: string;
}

interface LanguageSelectionScreenProps {
  onLanguageSelect: (language: string) => void;
}

const languages: Language[] = [
  {
    code: 'vi',
    name: 'Vietnamese',
    nativeName: 'Tiếng Việt',
    flagColor: 'bg-red-100 dark:bg-red-900/30',
    flagText: 'VN',
    flagTextColor: 'text-red-600 dark:text-red-400',
  },
  {
    code: 'en',
    name: 'English (US)',
    nativeName: 'English',
    flagColor: 'bg-blue-100 dark:bg-blue-900/30',
    flagText: 'EN',
    flagTextColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    code: 'kr',
    name: 'Korean',
    nativeName: '한국어',
    flagColor: 'bg-teal-100 dark:bg-teal-900/30',
    flagText: 'KR',
    flagTextColor: 'text-teal-600 dark:text-teal-400',
  },
  {
    code: 'jp',
    name: 'Japanese',
    nativeName: '日本語',
    flagColor: 'bg-pink-100 dark:bg-pink-900/30',
    flagText: 'JP',
    flagTextColor: 'text-pink-600 dark:text-pink-400',
  },
];

export function LanguageSelectionScreen({ onLanguageSelect }: LanguageSelectionScreenProps) {
  const [selected, setSelected] = useState<string>('vi');

  return (
    <div className="bg-gray-100 dark:bg-[#18181b] flex justify-center items-center min-h-screen font-['Work_Sans']">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative flex h-full max-h-screen sm:max-h-[850px] w-full max-w-[400px] flex-col bg-[#f8f7f5] dark:bg-[#23170f] sm:rounded-xl sm:shadow-2xl overflow-hidden border border-neutral-200 sm:border-none"
      >
        {/* Header */}
        <div className="flex-none bg-white dark:bg-[#2c2019] px-6 pt-10 pb-6 border-b border-[#f0ebe9] dark:border-[#3e2d23] sticky top-0 z-20">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="size-16 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center text-[#f97415] mb-2 shadow-sm">
              <span className="material-symbols-outlined text-[32px]">restaurant</span>
            </div>
            <h1 className="text-neutral-900 dark:text-white text-2xl font-bold">Chào mừng!</h1>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm">
              Welcome to Smart Restaurant
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden bg-[#f8f7f5] dark:bg-[#23170f] p-6 pb-28">
          <div className="mb-6 text-center">
            <h2 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
              Chọn ngôn ngữ
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm">Choose your language</p>
          </div>

          <div className="flex flex-col gap-4">
            {languages.map(lang => (
              <label key={lang.code} className="relative w-full cursor-pointer group">
                <input
                  type="radio"
                  name="language"
                  value={lang.code}
                  checked={selected === lang.code}
                  onChange={e => setSelected(e.target.value)}
                  className="peer sr-only"
                />

                {/* Background & Border Effects */}
                <div className="absolute inset-0 bg-white dark:bg-[#2c2019] rounded-[12px] border border-transparent shadow-sm peer-checked:border-[#f97415] peer-checked:bg-[#f97415]/5 dark:peer-checked:bg-[#f97415]/10 transition-all" />
                <div className="absolute inset-0 rounded-[12px] border border-transparent group-hover:border-neutral-300 dark:group-hover:border-neutral-600 peer-checked:border-[#f97415] peer-checked:group-hover:border-[#f97415] transition-colors" />

                {/* Content */}
                <div className="relative flex items-center gap-4 p-4">
                  <div
                    className={`size-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${lang.flagColor} ${lang.flagTextColor}`}
                  >
                    {lang.flagText}
                  </div>

                  <div className="flex-1">
                    <h3 className="text-neutral-900 dark:text-white font-bold text-base">
                      {lang.nativeName}
                    </h3>
                    <p className="text-neutral-500 dark:text-neutral-400 text-xs">{lang.name}</p>
                  </div>

                  <div className="text-neutral-300 dark:text-neutral-600 peer-checked:text-[#f97415] transition-colors">
                    {selected === lang.code ? (
                      <span className="material-symbols-outlined text-[24px]">
                        radio_button_checked
                      </span>
                    ) : (
                      <span className="material-symbols-outlined text-[24px]">
                        radio_button_unchecked
                      </span>
                    )}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Bottom Button */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-white/90 dark:bg-[#2c2019]/90 backdrop-blur-sm border-t border-neutral-100 dark:border-[#3e2d23] z-30">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onLanguageSelect(selected)}
            className="w-full bg-[#f97415] hover:bg-[#e0600a] text-white rounded-[12px] shadow-lg shadow-orange-500/30 flex items-center justify-center py-4 font-bold text-lg transition-all"
          >
            Bắt đầu / Start
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
