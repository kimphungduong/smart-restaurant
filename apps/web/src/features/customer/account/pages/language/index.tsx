import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const languages = [
  {
    code: 'vi',
    label: 'Tiếng Việt',
    subLabel: 'Vietnamese',
    flagBg: 'bg-red-100 dark:bg-red-900/30',
    flagText: 'text-red-600 dark:text-red-400',
    short: 'VN',
  },
  {
    code: 'en',
    label: 'English',
    subLabel: 'English (US)',
    flagBg: 'bg-blue-100 dark:bg-blue-900/30',
    flagText: 'text-blue-600 dark:text-blue-400',
    short: 'EN',
  },
  {
    code: 'kr',
    label: '한국어',
    subLabel: 'Korean',
    flagBg: 'bg-teal-100 dark:bg-teal-900/30',
    flagText: 'text-teal-600 dark:text-teal-400',
    short: 'KR',
  },
  {
    code: 'jp',
    label: '日本語',
    subLabel: 'Japanese',
    flagBg: 'bg-pink-100 dark:bg-pink-900/30',
    flagText: 'text-pink-600 dark:text-pink-400',
    short: 'JP',
  },
];

export default function CustomerLanguagePage() {
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState('vi');

  return (
    <>
      <div className="flex min-h-screen items-center justify-center bg-gray-100 font-display">
        <div className="relative flex h-full max-h-screen w-full max-w-[400px] flex-col overflow-hidden border border-neutral-200 bg-background-light dark:bg-background-dark sm:max-h-[850px] sm:rounded-xl sm:border-none sm:shadow-2xl">
          <header className="sticky top-0 z-20 flex-none border-b border-[#f0ebe9] bg-white px-4 py-4 dark:border-[#3e2d23] dark:bg-[#2c2019]">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="flex size-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/20"
              >
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Cài đặt</h2>
            </div>
          </header>

          <div className="flex-1 overflow-x-hidden overflow-y-auto bg-background-light p-6 pb-28 dark:bg-background-dark">
            <div className="mb-6">
              <h1 className="mb-2 text-2xl font-bold text-neutral-900 dark:text-white">
                Chọn ngôn ngữ
              </h1>
              <p className="text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                Vui lòng chọn ngôn ngữ hiển thị bạn muốn sử dụng cho ứng dụng.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {languages.map(lang => (
                <label key={lang.code} className="group relative w-full cursor-pointer">
                  <input
                    type="radio"
                    name="language"
                    value={lang.code}
                    checked={selectedLang === lang.code}
                    onChange={e => setSelectedLang(e.target.value)}
                    className="peer sr-only"
                  />
                  <div className="absolute inset-0 rounded-[12px] border border-transparent bg-white shadow-sm transition-all peer-checked:border-primary-orange peer-checked:bg-primary-orange/5 dark:bg-[#2c2019] dark:peer-checked:bg-primary-orange/10" />
                  <div className="absolute inset-0 rounded-[12px] border border-transparent transition-colors group-hover:border-neutral-300 peer-checked:border-primary-orange peer-checked:group-hover:border-primary-orange dark:group-hover:border-neutral-600" />
                  <div className="relative flex items-center gap-4 p-4">
                    <div
                      className={`flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ${lang.flagBg} ${lang.flagText}`}
                    >
                      {lang.short}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                        {lang.label}
                      </h3>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        {lang.subLabel}
                      </p>
                    </div>
                    <div className="text-neutral-300 transition-colors peer-checked:text-primary-orange dark:text-neutral-600">
                      <span className="material-symbols-outlined block text-[24px] peer-checked:hidden">
                        radio_button_unchecked
                      </span>
                      <span className="material-symbols-outlined hidden text-[24px] peer-checked:block">
                        radio_button_checked
                      </span>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 z-30 border-t border-neutral-100 bg-white/90 p-4 backdrop-blur-sm dark:border-[#3e2d23] dark:bg-[#2c2019]/90">
            <button
              onClick={() => navigate(-1)}
              className="flex w-full items-center justify-center rounded-[12px] bg-primary-orange py-3.5 text-base font-bold text-white shadow-lg shadow-orange-500/30 transition-all active:scale-[0.98] hover:bg-[#e0600a]"
            >
              Áp dụng
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
