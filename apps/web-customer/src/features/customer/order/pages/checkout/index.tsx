import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';

export default function CheckoutPage() {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex min-h-screen items-center justify-center bg-background-light p-4 font-display dark:bg-background-dark">
        <div className="relative flex h-[812px] max-h-[90vh] w-full max-w-[375px] flex-col overflow-hidden rounded-[2.5rem] border-8 border-white bg-white shadow-2xl ring-1 ring-gray-900/5 dark:border-[#2a221b] dark:bg-[#1a120b]">
          <header className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4 dark:border-gray-800 dark:bg-[#1a120b]">
            <button
              onClick={() => navigate(-1)}
              className="-ml-2 rounded-full p-2 text-gray-800 transition-colors hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800"
            >
              <span className="material-symbols-outlined text-2xl">arrow_back</span>
            </button>
            <div className="flex flex-col items-center">
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">Bill Summary</h1>
              <p className="text-xs font-medium text-primary-orange">Table 12</p>
            </div>
            <button className="-mr-2 rounded-full p-2 text-gray-800 transition-colors hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800">
              <span className="material-symbols-outlined text-2xl">more_horiz</span>
            </button>
          </header>
          <div className="scrollbar-hide flex-1 overflow-x-hidden overflow-y-auto">
            <div className="flex flex-col gap-6 px-5 py-6">
              <div className="group flex w-full items-start gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-gray-100 shadow-sm dark:border-gray-800">
                  <img
                    alt="Pho Bo Special"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDCl1Q9yILt66pZeG9Q2SHNQeL54EmS4gMv8uCZhltAD9eo52CQXYQ6elNrIyatdasFAzpB4s2kMSwy1QqXWTBZCV-X6EFUcGvs-5VifhA1mNPEgH78jFc7v2aYQx4vZiM_g1YcVbcWqv0UV3q8r_N-xQA8uXEB1XUn13mQ48Zp-2_ONfwRBCMuuO6DSfpLUPS5eaJWqiOtzO5HYRMT96PpQHc2LlKt_uWw2cYarZKfVhMLVCyaFjuHyhvc89jKRY_ZaWNcmS1nOT4"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center pt-0.5">
                  <h3 className="truncate text-sm font-bold leading-tight text-gray-900 dark:text-white">
                    Pho Bo Special
                  </h3>
                  <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                    Extra spicy, No onions
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
                  <span className="tabular-nums text-sm font-bold text-gray-900 dark:text-white">
                    150,000 ₫
                  </span>
                  <span className="tabular-nums rounded-md bg-primary-orange/10 px-2 py-0.5 text-[10px] font-bold text-primary-orange dark:bg-primary-orange/20">
                    x1
                  </span>
                </div>
              </div>
              <div className="group flex w-full items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-gray-100 shadow-sm dark:border-gray-800">
                  <img
                    alt="Iced Coffee"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDYcdTZbJCmWiKzjsIZu7coJ9TvH8Pssr3xxM6phqRNtm8a5UmmcdcQ3j-Pvy8EFOtjg4E9B2L-82GV76dg2LpDknBXSrld-fipDX9D_Wlq1omp5cut-urDG1OjdgZD6bgYEKsWLq5ayuFKs3qsnOaFkhY1qsb54_vmlHkqdnm3h9jx33lLr64CMqE4lbbQ8QBL04GdphFhpRLrBxWvIElDbSSfZ1pxdPa41QDrVNrvJ89mu4SbUzlnOcXwEzbD3qCyM_ukiq7uxhI"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <h3 className="truncate text-sm font-bold leading-tight text-gray-900 dark:text-white">
                    Iced Coffee with Milk
                  </h3>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="tabular-nums text-sm font-bold text-gray-900 dark:text-white">
                    60,000 ₫
                  </span>
                  <span className="tabular-nums rounded-md bg-primary-orange/10 px-2 py-0.5 text-[10px] font-bold text-primary-orange dark:bg-primary-orange/20">
                    x2
                  </span>
                </div>
              </div>
              <div className="group flex w-full items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-gray-100 shadow-sm dark:border-gray-800">
                  <img
                    alt="Spring Rolls"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuB1n7E6WsJ-4ymqXiopf1DdD4nAdP4m-r_oe_vs4oZyxKvgaE-UJF9eDsn6BJHYA_O67qEnfpNVTPx9taLFYl6gbbgVQZ3LsaD2f_I0m0I7XTYFSvTuB9rvHtRhIapglQOJIuyiExEEg1Xau2k2iBuX80iEvUVhUBqoxje36VYXLQKMbAaux_9Ea8qMjZEr1sWR3Vv-dRrH3zecHT4ILAqHoRBQe6K7HnihDj1WgRtGH-X4WrPEa_sKW8pyJoQE1kZXPffWVVd3w18"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <h3 className="truncate text-sm font-bold leading-tight text-gray-900 dark:text-white">
                    Fresh Spring Rolls
                  </h3>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="tabular-nums text-sm font-bold text-gray-900 dark:text-white">
                    40,000 ₫
                  </span>
                  <span className="tabular-nums rounded-md bg-primary-orange/10 px-2 py-0.5 text-[10px] font-bold text-primary-orange dark:bg-primary-orange/20">
                    x1
                  </span>
                </div>
              </div>
            </div>
            <div className="mx-5 h-px bg-gray-100 dark:bg-gray-800"></div>
            <div className="space-y-3 p-5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Subtotal</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">250,000 ₫</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Service (5%)</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">12,500 ₫</span>
              </div>
              <div className="flex justify-between pt-3 text-base">
                <span className="font-bold text-gray-900 dark:text-white">Total</span>
                <span className="text-lg font-bold text-primary-orange">262,500 ₫</span>
              </div>
            </div>
            <div className="h-2 bg-background-light dark:bg-black/20"></div>
            <div className="p-5 pb-32">
              <p className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
                Payment Method
              </p>
              <div className="space-y-3">
                <label className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-primary-orange bg-primary-orange/5 p-3 transition-all">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-blue-500 text-white">
                    <div
                      className="absolute inset-0 bg-blue-500"
                      data-alt="ZaloPay Logo Blue Background"
                    ></div>
                    <span className="relative text-[10px] font-bold tracking-tighter">ZALO</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">ZaloPay</p>
                    <p className="text-xs text-gray-500">Fast & Secure</p>
                  </div>
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-orange">
                    <span className="material-symbols-outlined text-xs font-bold text-white">
                      check
                    </span>
                  </div>
                  <input defaultChecked className="hidden" name="payment" type="radio" />
                </label>
                <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 bg-white p-3 transition-all hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#A50064] text-white">
                    <div
                      className="absolute inset-0 bg-[#A50064]"
                      data-alt="MoMo Logo Pink Background"
                    ></div>
                    <span className="relative text-[10px] font-bold">MoMo</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">MoMo E-Wallet</p>
                  </div>
                  <div className="h-5 w-5 rounded-full border border-gray-300 dark:border-gray-600"></div>
                  <input className="hidden" name="payment" type="radio" />
                </label>
                <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 bg-white p-3 transition-all hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-indigo-600 text-white">
                    <div
                      className="absolute inset-0 bg-indigo-600"
                      data-alt="Stripe Logo Purple Background"
                    ></div>
                    <span className="relative text-lg font-bold italic">S</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      Credit Card (Stripe)
                    </p>
                  </div>
                  <div className="h-5 w-5 rounded-full border border-gray-300 dark:border-gray-600"></div>
                  <input className="hidden" name="payment" type="radio" />
                </label>
                <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 bg-white p-3 transition-all hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-600 text-white">
                    <span className="material-symbols-outlined">payments</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      Pay at Counter
                    </p>
                    <p className="text-xs text-gray-500">Cash or Card in person</p>
                  </div>
                  <div className="h-5 w-5 rounded-full border border-gray-300 dark:border-gray-600"></div>
                  <input className="hidden" name="payment" type="radio" />
                </label>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 z-20 w-full border-t border-gray-100 bg-white p-5 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] dark:border-gray-800 dark:bg-[#1a120b]">
            <div className="mb-3 flex items-end justify-between">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Grand Total
              </span>
              <div className="text-right">
                <span className="text-lg font-bold text-gray-900 dark:text-white">262,500 ₫</span>
              </div>
            </div>
            <button
              onClick={() => navigate(paths.order.paymentProcessing)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-orange py-3.5 font-bold text-white shadow-lg shadow-orange-500/30 transition-all active:scale-[0.98] hover:bg-orange-600"
            >
              <span>Pay with ZaloPay</span>
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
