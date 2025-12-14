import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';

export default function CartPage() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex min-h-screen items-center justify-center bg-gray-100 py-8 font-display dark:bg-gray-900">
        {/* Mobile Simulator Container */}
        <div className="box-content relative flex h-[850px] w-full max-w-[400px] flex-col overflow-hidden rounded-[2rem] border-[8px] border-white bg-background-light shadow-2xl dark:border-gray-800 dark:bg-background-dark">
          {/* Header */}
          <header className="z-10 flex flex-none items-center justify-between border-b border-[#f0ebe8] bg-white px-5 py-4 dark:border-[#3a3532] dark:bg-card-dark">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center justify-center rounded-full p-1 text-[#181411] transition-colors hover:bg-gray-100 dark:text-white dark:hover:bg-gray-700"
              >
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
              <h2 className="text-lg font-bold leading-tight text-[#181411] dark:text-white">
                Your Order
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary-orange/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-orange">
                Table 12
              </div>
              <div
                className="size-8 rounded-full border border-gray-200 bg-cover bg-center bg-no-repeat dark:border-gray-700"
                style={{
                  backgroundImage:
                    'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBG6m4S2lspE-8I93wfXCw_m3bLoPl__kzjqLUEveips3UtXD60bifEKiyXO5zY-_VPMnfiZ7Wjlqhs-SVcJdcdB0uYv67H_rzDY-JY64MDL4uw6UKvTQ8dq68s-VYS-Z6QIwlh9fE4rbLjh10tft-KX3-rc0TFup4NHKQBJbWeQYL3kS-AJmG3CstyZu7U1zulESrwplCoIIr71PYNjWoR58j8_F0qVm_X1unEulgNLT4QZg0-j7714YkV6mJEJbS0vgZZyFXL51A")',
                }}
              />
            </div>
          </header>

          {/* Main Scrollable Content */}
          <main className="flex-1 overflow-y-auto pb-32">
            {/* Items List */}
            <div className="flex flex-col gap-4 p-4">
              {/* Item 1 */}
              <div className="flex gap-3 rounded-xl border border-transparent bg-white p-3 shadow-sm dark:border-[#3a3532] dark:bg-card-dark">
                <div
                  className="size-[72px] shrink-0 rounded-lg bg-cover bg-center bg-no-repeat"
                  style={{
                    backgroundImage:
                      'url("https://lh3.googleusercontent.com/aida-public/AB6AXuANd5N_pwLOwXO_LEADXFi-J4C-mXMZfmj3BRODGueq75zGxGQQR4BLki97a4dbx8gK0Ub9KfC6L00Hjx_3c8EP3xcdq56UieLezbT8cq3BdUel1CBwGlOiw_JjNwVpILPu1j2ohBkEsnOhmWTRq5LlMzspCW1tfhovi0FNAgFNRewEsz5cx6JALM8PlLgFG4dcbqNPhpSiPS2AG38vkSVozXeJaH_0si72A266C9vvqoEbgfonr3iEWVPW5-ciq4_PdmUA0mHMu2s")',
                  }}
                />
                <div className="flex flex-1 flex-col justify-between py-0.5">
                  <div>
                    <div className="flex items-start justify-between">
                      <p className="text-base font-bold leading-tight text-[#181411] dark:text-white">
                        Truffle Burger
                      </p>
                      <p className="text-base font-bold text-[#181411] dark:text-white">$18.00</p>
                    </div>
                    <p className="mt-1 text-xs font-normal leading-normal text-[#8c725f] dark:text-gray-400">
                      Medium Rare, No Mayo
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-end">
                    <div className="flex items-center gap-3 rounded-lg bg-[#f8f7f5] px-2 py-1 dark:bg-[#332d29]">
                      <button className="flex size-6 items-center justify-center rounded-md bg-white text-[#181411] shadow-sm transition-colors hover:text-primary-orange dark:bg-[#453f3b] dark:text-white">
                        <span className="material-symbols-outlined text-sm">remove</span>
                      </button>
                      <span className="w-4 text-center text-sm font-semibold text-[#181411] dark:text-white">
                        1
                      </span>
                      <button className="flex size-6 items-center justify-center rounded-md bg-white text-[#181411] shadow-sm transition-colors hover:text-primary-orange dark:bg-[#453f3b] dark:text-white">
                        <span className="material-symbols-outlined text-sm">add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Item 2 */}
              <div className="flex gap-3 rounded-xl border border-transparent bg-white p-3 shadow-sm dark:border-[#3a3532] dark:bg-card-dark">
                <div
                  className="size-[72px] shrink-0 rounded-lg bg-cover bg-center bg-no-repeat"
                  style={{
                    backgroundImage:
                      'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDQ4pkNocUEGAPbTEcZhwbO3-91tv6aclAKv6vXrqA1QhNsRS07IAyl2aXlVamUmgjYs2PFbpJ1e_rFI9tOcdULLcjGdPJ5SPrCbIPg0f69-wr5pDvlBu4Lu_wRx3uaQXyQN2sY5EkEPSLwEIpRwwTtlGwga0cKWJBSKa-6OJyzKMnyKkdl84mxiuJfNydpFlcrtwnuC5lVIPEhyAL9r2NwOsQ-5tNUgwin6Lr78hx5T5C7rY7rTqq0ce3oJ3o3ihl_mumRCjm6CNI")',
                  }}
                />
                <div className="flex flex-1 flex-col justify-between py-0.5">
                  <div>
                    <div className="flex items-start justify-between">
                      <p className="text-base font-bold leading-tight text-[#181411] dark:text-white">
                        Sweet Potato Fries
                      </p>
                      <p className="text-base font-bold text-[#181411] dark:text-white">$6.00</p>
                    </div>
                    <p className="mt-1 text-xs font-normal leading-normal text-[#8c725f] dark:text-gray-400">
                      Extra crispy
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-end">
                    <div className="flex items-center gap-3 rounded-lg bg-[#f8f7f5] px-2 py-1 dark:bg-[#332d29]">
                      <button className="flex size-6 items-center justify-center rounded-md bg-white text-[#181411] shadow-sm transition-colors hover:text-primary-orange dark:bg-[#453f3b] dark:text-white">
                        <span className="material-symbols-outlined text-sm">remove</span>
                      </button>
                      <span className="w-4 text-center text-sm font-semibold text-[#181411] dark:text-white">
                        1
                      </span>
                      <button className="flex size-6 items-center justify-center rounded-md bg-white text-[#181411] shadow-sm transition-colors hover:text-primary-orange dark:bg-[#453f3b] dark:text-white">
                        <span className="material-symbols-outlined text-sm">add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Item 3 */}
              <div className="flex gap-3 rounded-xl border border-transparent bg-white p-3 shadow-sm dark:border-[#3a3532] dark:bg-card-dark">
                <div
                  className="size-[72px] shrink-0 rounded-lg bg-cover bg-center bg-no-repeat"
                  style={{
                    backgroundImage:
                      'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCU2FzLhHfOGl-pMflRMt_F_KJTnIOAK1TV1zbLWms3P235v4UoTbR3t3HjXwIE8Wc8M_bxJj-pZRwa86rfQQ9YEi8qfqWmWDwD3jve4Fti67KfnNcH1pXZjD57YAcA_9hFaqrBXeqjdGbojYuJZxubjFhrYjQLrP2EBpP8CQKlrs7DHNfZK8F8aWEa0xPAtmfIYTH1RnG9gp5yXAarqSRmqhauI5qIq4lwybJudIqgvfJNwBsijAMZYsV5_CjG3CECjFuV4MxN4")',
                  }}
                />
                <div className="flex flex-1 flex-col justify-between py-0.5">
                  <div>
                    <div className="flex items-start justify-between">
                      <p className="text-base font-bold leading-tight text-[#181411] dark:text-white">
                        Classic Lemonade
                      </p>
                      <p className="text-base font-bold text-[#181411] dark:text-white">$9.00</p>
                    </div>
                    <p className="mt-1 text-xs font-normal leading-normal text-[#8c725f] dark:text-gray-400">
                      Less ice
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-end">
                    <div className="flex items-center gap-3 rounded-lg bg-[#f8f7f5] px-2 py-1 dark:bg-[#332d29]">
                      <button className="flex size-6 items-center justify-center rounded-md bg-white text-[#181411] shadow-sm transition-colors hover:text-primary-orange dark:bg-[#453f3b] dark:text-white">
                        <span className="material-symbols-outlined text-sm">remove</span>
                      </button>
                      <span className="w-4 text-center text-sm font-semibold text-[#181411] dark:text-white">
                        2
                      </span>
                      <button className="flex size-6 items-center justify-center rounded-md bg-white text-[#181411] shadow-sm transition-colors hover:text-primary-orange dark:bg-[#453f3b] dark:text-white">
                        <span className="material-symbols-outlined text-sm">add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Special Instructions */}
            <div className="px-4 pb-4">
              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold leading-normal text-[#181411] dark:text-white">
                  Special Instructions
                </span>
                <textarea
                  className="w-full resize-none rounded-xl border border-[#e6dfdb] bg-white p-3 text-sm font-normal text-[#181411] transition-all placeholder:text-[#8c725f] focus:border-primary-orange focus:ring-1 focus:ring-primary-orange dark:border-[#3a3532] dark:bg-card-dark dark:text-white dark:placeholder:text-gray-500"
                  placeholder="Add notes (e.g. allergies, extra napkins)"
                  rows={3}
                />
              </label>
            </div>

            {/* Order Summary */}
            <div className="mb-4 px-4">
              <div className="flex flex-col gap-3 rounded-xl border border-transparent bg-white p-4 shadow-sm dark:border-[#3a3532] dark:bg-card-dark">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#8c725f] dark:text-gray-400">Subtotal</span>
                  <span className="font-medium text-[#181411] dark:text-white">$33.00</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#8c725f] dark:text-gray-400">Tax (8%)</span>
                  <span className="font-medium text-[#181411] dark:text-white">$2.64</span>
                </div>
                <div className="h-px w-full bg-[#f0ebe8] dark:bg-[#3a3532]" />
                <div className="flex items-center justify-between text-lg">
                  <span className="font-bold text-[#181411] dark:text-white">Total</span>
                  <span className="font-bold text-[#181411] dark:text-white">$35.64</span>
                </div>
              </div>
            </div>
          </main>

          {/* Fixed Footer Actions */}
          <footer className="z-20 flex w-full flex-col gap-3 border-t border-[#f0ebe8] bg-white p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] dark:border-[#3a3532] dark:bg-card-dark">
            <button
              onClick={() => navigate(paths.order.tracking)}
              className="flex h-12 w-full items-center justify-center rounded-xl bg-primary-orange text-base font-bold leading-normal tracking-wide text-white shadow-lg shadow-orange-500/30 transition-all active:scale-[0.98] hover:bg-orange-600"
            >
              Submit items to kitchen
            </button>
            <button
              onClick={() => navigate(-1)}
              className="flex h-10 w-full items-center justify-center rounded-xl bg-transparent text-sm font-semibold leading-normal text-[#8c725f] transition-colors hover:text-primary-orange dark:text-gray-400 dark:hover:text-primary-orange"
            >
              Continue browsing
            </button>
          </footer>
        </div>
      </div>
    </>
  );
}
