import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';

export default function OrderTrackingPage() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex min-h-screen items-center justify-center overflow-hidden bg-gray-200 bg-[url('https://images.unsplash.com/photo-1550966871-3ed3c47e2ce2?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center bg-no-repeat p-4 font-display backdrop-blur-md dark:bg-gray-800">
        <div className="fixed inset-0 z-[-1] bg-black/40 backdrop-blur-sm" />
        <div className="relative flex h-[800px] w-full max-w-[375px] flex-col overflow-hidden rounded-[32px] border-[8px] border-white/20 bg-background-light shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] dark:bg-background-dark">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#e6dfdb] bg-white/80 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#23170f]/90">
            <div className="flex items-center gap-3">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                <span className="material-symbols-outlined text-xl">restaurant</span>
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight text-[#181411] dark:text-white">
                  Smart Restaurant
                </h2>
                <p className="text-xs font-medium text-[#8c725f] dark:text-gray-400">Table 12</p>
              </div>
            </div>
            <button className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#f5f2f0] text-[#181411] transition hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20">
              <span className="material-symbols-outlined text-xl">notifications</span>
            </button>
          </header>
          <div className="flex-1 scroll-smooth overflow-x-hidden overflow-y-auto pb-36">
            <div className="px-5 pb-2 pt-6">
              <div className="flex flex-col gap-2">
                <p className="text-[28px] font-bold leading-tight tracking-tight text-[#181411] dark:text-white">
                  Bon Appétit!
                </p>
                <p className="text-sm font-normal leading-normal text-[#8c725f] dark:text-gray-400">
                  All items have been served. We hope you enjoy your dining experience.
                </p>
              </div>
            </div>
            <div className="px-5 py-6">
              <div className="grid grid-cols-[32px_1fr] gap-x-4">
                {/* Step 1: Order Pending */}
                <div className="flex flex-col items-center">
                  <div className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                    <span className="material-symbols-outlined text-lg">check</span>
                  </div>
                  <div className="h-full min-h-[24px] w-[2px] bg-primary-orange/20" />
                </div>
                <div className="pb-6 pt-1">
                  <p className="text-base font-bold leading-none text-[#181411] dark:text-white">
                    Order Pending
                  </p>
                  <p className="mt-1 text-xs text-[#8c725f] dark:text-gray-500">
                    Received at 7:42 PM
                  </p>
                </div>

                {/* Step 2: Accepted */}
                <div className="flex flex-col items-center">
                  <div className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                    <span className="material-symbols-outlined text-lg">check</span>
                  </div>
                  <div className="h-full min-h-[24px] w-[2px] bg-primary-orange/20" />
                </div>
                <div className="pb-6 pt-1">
                  <p className="text-base font-bold leading-none text-[#181411] dark:text-white">
                    Accepted
                  </p>
                  <p className="mt-1 text-xs text-[#8c725f] dark:text-gray-500">
                    Kitchen started order
                  </p>
                </div>

                {/* Step 3: Preparing */}
                <div className="flex flex-col items-center">
                  <div className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                    <span className="material-symbols-outlined text-lg">check</span>
                  </div>
                  <div className="h-full min-h-[24px] w-[2px] bg-primary-orange/20" />
                </div>
                <div className="pb-6 pt-1">
                  <p className="text-base font-bold leading-none text-[#181411] dark:text-white">
                    Preparing
                  </p>
                  <p className="mt-1 text-xs text-[#8c725f] dark:text-gray-500">Meal prepared</p>
                </div>

                {/* Step 4: Ready */}
                <div className="flex flex-col items-center">
                  <div className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                    <span className="material-symbols-outlined text-lg">check</span>
                  </div>
                  <div className="h-full min-h-[24px] w-[2px] bg-primary-orange/20" />
                </div>
                <div className="pb-6 pt-1">
                  <p className="text-base font-bold leading-none text-[#181411] dark:text-white">
                    Ready
                  </p>
                  <p className="mt-1 text-xs text-[#8c725f] dark:text-gray-500">
                    Ready for serving
                  </p>
                </div>

                {/* Step 5: Served (Active) */}
                <div className="relative flex flex-col items-center">
                  <span className="absolute top-0 flex h-8 w-8">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-orange opacity-50" />
                  </span>
                  <div className="relative z-10 flex size-8 items-center justify-center rounded-full bg-primary-orange text-white shadow-lg shadow-primary-orange/40">
                    <span className="material-symbols-outlined text-lg">dinner_dining</span>
                  </div>
                </div>
                <div className="pt-1">
                  <p className="text-base font-bold leading-none text-primary-orange">Served</p>
                  <p className="mt-1 text-xs text-primary-orange/80">Enjoy your meal!</p>
                </div>
              </div>
            </div>
            <div className="h-2 w-full bg-[#f5f2f0] dark:bg-white/5" />
            <div className="px-5 pb-2 pt-6">
              <h3 className="text-xl font-bold leading-tight text-[#181411] dark:text-white">
                Your Order
              </h3>
            </div>
            <div className="flex flex-col px-2">
              <div className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-black/5 dark:hover:bg-white/5">
                <div
                  className="size-16 shrink-0 rounded-lg bg-gray-100 bg-cover bg-center bg-no-repeat"
                  data-alt="Golden crispy truffle fries in a basket"
                  style={{
                    backgroundImage:
                      'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDEYq5srZMGT3h50aNfRkq9koMPQ0xc46t-cwvserXxG7EHZ3ezI2gG3ilLP5ixNqSMxpcBlRAMugy_IuIGNPu4nTvsd-i7SMm4coVS9hYXSE4g6pVWqaDJeaYD5Ie4JzQjEk1BXEIPsaCKFRqjAM0HdfoYDmElb3ulJGCXvGBLSFqDV8omcj6sqw1PvakHwL325bTwHDtn-d-RdjTO7bz7ltdc-hjXknr05EfeMH9LVwS9cWk9XAUhRkXiBbeA1dU6kEF4fk8xBY4")',
                  }}
                />
                <div className="flex min-w-0 grow flex-col justify-center">
                  <div className="mb-1 flex items-start justify-between">
                    <p className="truncate pr-2 text-base font-semibold leading-normal text-[#181411] dark:text-white">
                      Truffle Fries
                    </p>
                    <p className="text-sm font-bold text-[#181411] dark:text-white">$8.00</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-normal text-[#8c725f] dark:text-gray-400">Qty: 1</p>
                    <div className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:bg-white/10 dark:text-gray-400">
                      Served
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-black/5 dark:hover:bg-white/5">
                <div
                  className="size-16 shrink-0 rounded-lg bg-gray-100 bg-cover bg-center bg-no-repeat"
                  data-alt="Juicy gourmet wagyu burger with lettuce and cheese"
                  style={{
                    backgroundImage:
                      'url("https://lh3.googleusercontent.com/aida-public/AB6AXuD62J7DlKJ4j7s8bqz24tSpb3si98kqcPyRSM1L-aihjlYxk44qcGMwDNgg7A7ZBxeMinKiIx_K1oaFgFNQZqxOi6gbklN_4nmY4l19cucBnvj1e7SStMfqqkgEVkpELiGho-bGGJuomkX3ySZX6fJvl7rCF1aaYdrEdOMihJmbxignZ6g_qsFWBo-kBFmTg1vLzQuXBOz7Sso-Z6EqoSTyycaPANzsXonXTrGnK07q0Zrr7PS-rhcgPylqV_987WSD3sX1fxcRQ3Y")',
                  }}
                />
                <div className="flex min-w-0 grow flex-col justify-center">
                  <div className="mb-1 flex items-start justify-between">
                    <p className="truncate pr-2 text-base font-semibold leading-normal text-[#181411] dark:text-white">
                      Wagyu Burger
                    </p>
                    <p className="text-sm font-bold text-[#181411] dark:text-white">$18.00</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-normal text-[#8c725f] dark:text-gray-400">Qty: 1</p>
                    <div className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:bg-white/10 dark:text-gray-400">
                      Served
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-black/5 dark:hover:bg-white/5">
                <div
                  className="size-16 shrink-0 rounded-lg bg-gray-100 bg-cover bg-center bg-no-repeat"
                  data-alt="Refreshing iced lemon tea in a tall glass"
                  style={{
                    backgroundImage:
                      'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBq0bRPn7FhNhvPGHLaCSw9U2An7g15Jmfvpg1siYSpGVFn7kN4ahyKn3lFAIwdDxLRWUqHyzXTFH8Rrx56nSRELwy40nB7rjFM9bipY76b5MqrXfMqVOxgT7iVEyt44qNIiGUTsS3asbdsSBrOhDgbP0CNV5hVvnVH1UYs_QvXHQlioM-zzpMZCilcJfqUPjwlO8P329JykovjY8P69IVpAd4EjXMZ6uydiUTEp-J_QkeTRvrCvCfa6v7A_JvLIRnIWNIniZN-yV4")',
                  }}
                />
                <div className="flex min-w-0 grow flex-col justify-center">
                  <div className="mb-1 flex items-start justify-between">
                    <p className="truncate pr-2 text-base font-semibold leading-normal text-[#181411] dark:text-white">
                      Iced Lemon Tea
                    </p>
                    <p className="text-sm font-bold text-[#181411] dark:text-white">$6.00</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-normal text-[#8c725f] dark:text-gray-400">Qty: 2</p>
                    <div className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:bg-white/10 dark:text-gray-400">
                      Served
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 px-5">
              <div className="flex items-center justify-between border-t border-dashed border-[#e6dfdb] py-4 dark:border-white/10">
                <span className="text-base font-medium text-[#8c725f] dark:text-gray-400">
                  Total Items: 4
                </span>
                <div className="text-right">
                  <span className="mb-0.5 block text-xs text-[#8c725f] dark:text-gray-400">
                    Total Paid
                  </span>
                  <span className="text-xl font-bold text-[#181411] dark:text-white">$32.00</span>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-[#f5f2f0] bg-white/90 p-4 backdrop-blur-lg dark:border-white/5 dark:bg-[#23170f]/95">
            <div className="flex gap-3">
              <button
                onClick={() => navigate(paths.order.checkout)}
                className="flex h-12 flex-1 items-center justify-center rounded-xl border border-[#e6dfdb] bg-transparent text-sm font-bold tracking-wide text-[#181411] transition active:scale-95 hover:bg-gray-50 dark:border-white/20 dark:text-white dark:hover:bg-white/5"
              >
                View Bill
              </button>
              <button
                onClick={() => navigate(paths.order.rating)}
                className="flex h-12 flex-[2] items-center justify-center gap-2 rounded-xl bg-primary-orange text-sm font-bold tracking-wide text-white shadow-lg shadow-primary-orange/30 transition active:scale-95 hover:bg-primary-orange/90"
              >
                <span className="material-symbols-outlined text-lg">star</span>
                Rate Dish
              </button>
            </div>
            <button
              className="mt-4 block w-full text-center text-sm font-medium text-[#8c725f] transition-colors hover:text-primary-orange dark:text-gray-400 dark:hover:text-primary-orange"
              onClick={() => navigate(paths.menu)}
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
