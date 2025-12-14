import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';

export default function OrderRatingPage() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex min-h-screen items-center justify-center overflow-hidden bg-gray-200 bg-[url('https://images.unsplash.com/photo-1550966871-3ed3c47e2ce2?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center bg-no-repeat p-4 font-display backdrop-blur-md dark:bg-gray-800">
        {/* Background Overlay */}
        <div className="fixed inset-0 z-[-1] bg-black/40 backdrop-blur-sm" />

        {/* Mobile Container */}
        <div className="relative flex h-[800px] w-full max-w-[375px] flex-col overflow-hidden rounded-[32px] border-[8px] border-white/20 bg-background-light shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] dark:bg-background-dark">
          {/* Header */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#e6dfdb] bg-white/80 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#23170f]/90">
            <div className="flex items-center gap-3">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                <span className="material-symbols-outlined text-xl">restaurant</span>
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight text-[#181411] dark:text-white">
                  Smart Restaurant
                </h2>
                <p className="text-xs font-medium text-[#8c725f] dark:text-gray-400">Bàn 12</p>
              </div>
            </div>
            <button
              onClick={() => navigate(paths.menu)}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#f5f2f0] text-[#181411] transition hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </header>

          {/* Scrollable Content */}
          <div className="flex-1 scroll-smooth overflow-x-hidden overflow-y-auto pb-32">
            {/* Thank You Section */}
            <div className="flex flex-col items-center px-5 pb-4 pt-8 text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                <span className="material-symbols-outlined text-3xl">check</span>
              </div>
              <h1 className="mb-2 text-2xl font-bold leading-tight text-[#181411] dark:text-white">
                Cảm ơn quý khách!
              </h1>
              <p className="max-w-[260px] text-sm leading-relaxed text-[#8c725f] dark:text-gray-400">
                Hy vọng quý khách đã có một bữa ăn ngon miệng. Hãy chia sẻ cảm nhận nhé!
              </p>

              {/* Overall Rating Stars */}
              <div className="mb-2 mt-6 flex items-center gap-2">
                {[1, 2, 3, 4].map(star => (
                  <button
                    key={star}
                    className="text-primary-orange transition-transform hover:scale-110"
                  >
                    <span
                      className="material-symbols-outlined text-4xl"
                      style={{
                        fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24",
                      }}
                    >
                      star
                    </span>
                  </button>
                ))}
                <button className="text-gray-300 transition-all hover:scale-110 hover:text-primary-orange dark:text-gray-600">
                  <span
                    className="material-symbols-outlined text-4xl"
                    style={{
                      fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24",
                    }}
                  >
                    star
                  </span>
                </button>
              </div>
              <p className="text-sm font-semibold text-primary-orange">Rất hài lòng</p>
            </div>

            {/* Tags Section */}
            <div className="px-5 py-2">
              <p className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                Điều gì làm bạn ấn tượng?
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button className="rounded-full border border-primary-orange bg-primary-orange/10 px-3 py-1.5 text-xs font-bold text-primary-orange transition">
                  Ngon miệng
                </button>
                {['Dịch vụ nhanh', 'Giá trị tốt', 'Không gian đẹp'].map(tag => (
                  <button
                    key={tag}
                    className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-[#8c725f] transition hover:border-primary-orange hover:text-primary-orange dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Comment Section */}
            <div className="mt-6 px-5">
              <div className="relative">
                <textarea
                  className="min-h-[100px] w-full resize-none rounded-xl border border-gray-200 bg-white p-4 text-sm text-[#181411] outline-none placeholder-gray-400 focus:border-primary-orange focus:ring-2 focus:ring-primary-orange/50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder-gray-500"
                  placeholder="Chia sẻ thêm về trải nghiệm của bạn (tùy chọn)..."
                />
              </div>
            </div>

            {/* Divider */}
            <div className="mb-6 mt-8 h-2 w-full bg-[#f5f2f0] dark:bg-white/5" />

            {/* Item Ratings */}
            <div className="px-5 pb-2">
              <h3 className="mb-4 text-lg font-bold leading-tight text-[#181411] dark:text-white">
                Đánh giá món ăn
              </h3>
              <div className="flex flex-col gap-4">
                {/* Item 1 */}
                <div className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm dark:border-white/5 dark:bg-white/5">
                  <div
                    className="size-16 shrink-0 rounded-xl bg-gray-100 bg-cover bg-center bg-no-repeat"
                    style={{
                      backgroundImage:
                        'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDEYq5srZMGT3h50aNfRkq9koMPQ0xc46t-cwvserXxG7EHZ3ezI2gG3ilLP5ixNqSMxpcBlRAMugy_IuIGNPu4nTvsd-i7SMm4coVS9hYXSE4g6pVWqaDJeaYD5Ie4JzQjEk1BXEIPsaCKFRqjAM0HdfoYDmElb3ulJGCXvGBLSFqDV8omcj6sqw1PvakHwL325bTwHDtn-d-RdjTO7bz7ltdc-hjXknr05EfeMH9LVwS9cWk9XAUhRkXiBbeA1dU6kEF4fk8xBY4")',
                    }}
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="mb-1 text-sm font-semibold leading-tight text-[#181411] dark:text-white">
                      Khoai tây chiên Truffle
                    </p>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          className="text-primary-orange transition-transform hover:scale-110"
                        >
                          <span
                            className="material-symbols-outlined text-lg"
                            style={{
                              fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24",
                            }}
                          >
                            star
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Item 2 */}
                <div className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm dark:border-white/5 dark:bg-white/5">
                  <div
                    className="size-16 shrink-0 rounded-xl bg-gray-100 bg-cover bg-center bg-no-repeat"
                    style={{
                      backgroundImage:
                        'url("https://lh3.googleusercontent.com/aida-public/AB6AXuD62J7DlKJ4j7s8bqz24tSpb3si98kqcPyRSM1L-aihjlYxk44qcGMwDNgg7A7ZBxeMinKiIx_K1oaFgFNQZqxOi6gbklN_4nmY4l19cucBnvj1e7SStMfqqkgEVkpELiGho-bGGJuomkX3ySZX6fJvl7rCF1aaYdrEdOMihJmbxignZ6g_qsFWBo-kBFmTg1vLzQuXBOz7Sso-Z6EqoSTyycaPANzsXonXTrGnK07q0Zrr7PS-rhcgPylqV_987WSD3sX1fxcRQ3Y")',
                    }}
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="mb-1 text-sm font-semibold leading-tight text-[#181411] dark:text-white">
                      Burger Bò Wagyu
                    </p>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4].map(star => (
                        <button
                          key={star}
                          className="text-primary-orange transition-transform hover:scale-110"
                        >
                          <span
                            className="material-symbols-outlined text-lg"
                            style={{
                              fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24",
                            }}
                          >
                            star
                          </span>
                        </button>
                      ))}
                      <button className="text-gray-300 transition-all hover:scale-110 hover:text-primary-orange dark:text-gray-600">
                        <span
                          className="material-symbols-outlined text-lg"
                          style={{
                            fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24",
                          }}
                        >
                          star
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Item 3 */}
                <div className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm dark:border-white/5 dark:bg-white/5">
                  <div
                    className="size-16 shrink-0 rounded-xl bg-gray-100 bg-cover bg-center bg-no-repeat"
                    style={{
                      backgroundImage:
                        'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBq0bRPn7FhNhvPGHLaCSw9U2An7g15Jmfvpg1siYSpGVFn7kN4ahyKn3lFAIwdDxLRWUqHyzXTFH8Rrx56nSRELwy40nB7rjFM9bipY76b5MqrXfMqVOxgT7iVEyt44qNIiGUTsS3asbdsSBrOhDgbP0CNV5hVvnVH1UYs_QvXHQlioM-zzpMZCilcJfqUPjwlO8P329JykovjY8P69IVpAd4EjXMZ6uydiUTEp-J_QkeTRvrCvCfa6v7A_JvLIRnIWNIniZN-yV4")',
                    }}
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="mb-1 text-sm font-semibold leading-tight text-[#181411] dark:text-white">
                      Trà chanh đá
                    </p>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          className="text-gray-300 transition-all hover:scale-110 hover:text-primary-orange dark:text-gray-600"
                        >
                          <span
                            className="material-symbols-outlined text-lg"
                            style={{
                              fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24",
                            }}
                          >
                            star
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-[#f5f2f0] bg-white/90 p-5 backdrop-blur-lg dark:border-white/5 dark:bg-[#23170f]/95">
            <div className="flex gap-3">
              <button
                onClick={() => navigate(paths.menu)}
                className="flex h-12 flex-1 items-center justify-center rounded-xl text-sm font-bold tracking-wide text-[#8c725f] transition active:scale-95 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-white/5"
              >
                Bỏ qua
              </button>
              <button
                onClick={() => navigate(paths.menu)}
                className="flex flex-[2] h-12 items-center justify-center gap-2 rounded-xl bg-primary-orange text-sm font-bold tracking-wide text-white shadow-lg shadow-primary-orange/30 transition active:scale-95 hover:bg-primary-orange/90"
              >
                Gửi đánh giá
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
