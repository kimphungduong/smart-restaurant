import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { paths } from '@/features/customer';
import { ItemDetailModal } from '../../components/item-detail-modal';

export default function CustomerMenuPage() {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const navigate = useNavigate();

  return (
    <>
      <ItemDetailModal isOpen={!!selectedItem} onClose={() => setSelectedItem(null)} />

      <div className="flex min-h-screen items-center justify-center bg-gray-100 font-work">
        <div className="relative flex h-full max-h-screen w-full max-w-[400px] flex-col overflow-hidden border border-neutral-200 bg-background-light dark:bg-background-dark sm:max-h-[850px] sm:rounded-xl sm:shadow-2xl sm:border-none">
          {/* Header */}
          <header className="sticky top-0 z-20 flex-none border-b border-[#f0ebe9] bg-white px-4 py-3 dark:border-[#3e2d23] dark:bg-[#2c2019]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange">
                  <span className="material-symbols-outlined text-xl">restaurant</span>
                </div>
                <div className="truncate">
                  <h2 className="line-clamp-1 truncate text-lg font-bold leading-none text-neutral-900 dark:text-white">
                    Smart Restaurant
                  </h2>
                  <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">
                    Open until 10:00 PM
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <div className="whitespace-nowrap rounded-full bg-primary-orange/10 px-3 py-1.5 text-xs font-bold text-primary-orange">
                  Table 12
                </div>
                <button
                  aria-label="Cart"
                  className="flex size-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/20"
                  onClick={() => navigate(paths.order.cart)}
                >
                  <span className="material-symbols-outlined text-[20px]">shopping_cart</span>
                </button>
                <button
                  aria-label="Account"
                  onClick={() => navigate(paths.account.root)}
                  className="flex size-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/20"
                >
                  <span className="material-symbols-outlined text-[20px]">person</span>
                </button>
              </div>
            </div>
          </header>

          {/* Search Bar */}
          <div className="flex-none bg-white px-4 py-3 dark:bg-[#2c2019]">
            <label className="flex h-12 w-full items-center gap-3 rounded-xl bg-background-light px-4 transition-all focus-within:ring-2 focus-within:ring-primary-orange dark:bg-[#382a22]">
              <span className="material-symbols-outlined text-neutral-400">search</span>
              <input
                className="w-full border-none bg-transparent p-0 text-base text-neutral-900 placeholder-neutral-400 focus:ring-0 dark:text-white"
                placeholder="Search for pasta, drinks..."
                type="text"
              />
            </label>
          </div>

          {/* Categories */}
          <div className="sticky top-0 z-10 flex-none border-b border-[#f0ebe9] bg-white dark:border-[#3e2d23] dark:bg-[#2c2019]">
            <div className="no-scrollbar flex gap-6 overflow-x-auto px-4 scroll-smooth">
              <button className="flex shrink-0 flex-col items-center justify-center border-b-[3px] border-primary-orange pb-3 pt-3 text-primary-orange">
                <span className="text-sm font-bold tracking-wide">Popular</span>
              </button>
              {['Burgers', 'Pizza', 'Sides', 'Drinks'].map(cat => (
                <button
                  key={cat}
                  className="flex shrink-0 flex-col items-center justify-center border-b-[3px] border-transparent pb-3 pt-3 text-neutral-500 transition-colors hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
                >
                  <span className="text-sm font-bold tracking-wide">{cat}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden bg-background-light pb-24 dark:bg-background-dark">
            {/* Featured Item */}
            <div className="p-4">
              <div className="group relative aspect-[2/1] w-full overflow-hidden rounded-xl shadow-sm">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
                  style={{
                    backgroundImage:
                      "url('https://lh3.googleusercontent.com/aida-public/AB6AXuA4gANUi5_wGYKk2mWBCn9ScGjCnNw9t4L8XTm91gcJWgPxomSOfnbLn-lX1h88d6HcXKAuTVkeDdX9i9epwZuXOCJTBnkhsx0JNggZ3TUtssYzLxeMNmU67vAOPCa7TMEUVXY5nRWPPhhcCWH3zxNk7PRKLFP_Soi1X2cVEU2eTVnOBUXrxkfpU8HyKEfVkpgTnHKUg9hXj_uCdp1WwsqgmVl6fQU9YOMhsyguPbOl2gt34nFgaiQYdqpBs53yUGYyPC3ukmA8h6c')",
                  }}
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 to-transparent p-4">
                  <span className="mb-1 w-fit rounded-full bg-primary-orange px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    New
                  </span>
                  <h3 className="text-xl font-bold text-white">Chef's Special Burger</h3>
                  <p className="text-sm text-white/90">Try our new spicy jalapeno delight!</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6 px-4">
              {/* Popular Items */}
              <div>
                <h3 className="mb-3 text-lg font-bold text-neutral-900 dark:text-white">
                  Popular Items
                </h3>
                <div className="flex flex-col gap-3">
                  <div className="flex gap-3 rounded-xl border border-neutral-100 bg-white p-3 shadow-sm dark:border-none dark:bg-[#2c2019]">
                    <div
                      className="size-24 shrink-0 rounded-lg bg-cover bg-center"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCkjOZAGiP_W-Hab1owve53gFSU1yalwRn-2PjwhAgOgNYQy72GoMOV6StDbiHsoIbMMLwmkLKNQzNSNpSe-XUTFgPiKC9BuNLgnlpPHpxdEdslkoetWdd7nN98TaLK54-WIKgavTlJh8VaxqgLIutj8UIAbip7QAQav2ueD1XOw3MoiH_3RXKUu9uFuEUjfUTtok0Qtl7Ffd1__i88aSsWpH5ZjCBNsFq0KPejKSLYiTaz_FHCsleYGnG9eceOwySRR0Sc1C0ZnPU')",
                      }}
                    />
                    <div className="flex flex-1 flex-col justify-between py-0.5">
                      <div>
                        <h4 className="line-clamp-1 font-semibold leading-tight text-neutral-900 dark:text-white">
                          Truffle Parmesan Fries
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">
                          Golden fries tossed with truffle oil and parmesan cheese.
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-bold text-neutral-900 dark:text-white">$6.50</span>
                        <button
                          className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange transition-colors hover:bg-primary-orange hover:text-white"
                          onClick={() => setSelectedItem('truffle-fries')}
                        >
                          <span className="material-symbols-outlined text-[20px]">add</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 rounded-xl border border-neutral-100 bg-white p-3 shadow-sm dark:border-none dark:bg-[#2c2019]">
                    <div
                      className="size-24 shrink-0 rounded-lg bg-cover bg-center"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCxeo37INOkKU9UnjdJbI6ZrA3VzB39wVkgcw1M2dH0yuh145MlG_NQPdwDeH7L2M0iinzxsLI3dKrha0miZ3GHcZZn2ggZYtLirAjatOXBamaAQf9FOKGpUhBnO9YBDXdNoswu4VFGAGvEb_ef8wbb7WDIKTR3pDQbKKKXj-pw8Afvjg9ukBqDZ6rGhTnAZ8A4iA1Lm3mEJxUbul0GrS_erH0ii91VYUQs_t7yKy4-0as9dMNU8rZjTbF_-4RdMznlFllQlywfJRo')",
                      }}
                    />
                    <div className="flex flex-1 flex-col justify-between py-0.5">
                      <div>
                        <h4 className="line-clamp-1 font-semibold leading-tight text-neutral-900 dark:text-white">
                          Spicy Chicken Burger
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">
                          Crispy chicken breast with our signature spicy mayo.
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-bold text-neutral-900 dark:text-white">$12.99</span>
                        <div className="flex items-center gap-3 rounded-full bg-neutral-100 px-2 py-1 dark:bg-[#382a22]">
                          <button className="flex size-5 items-center justify-center text-neutral-500 hover:text-primary-orange">
                            <span className="material-symbols-outlined text-[16px]">remove</span>
                          </button>
                          <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                            1
                          </span>
                          <button
                            className="flex size-5 items-center justify-center text-neutral-500 hover:text-primary-orange"
                            onClick={() => setSelectedItem('spicy-chicken-burger')}
                          >
                            <span className="material-symbols-outlined text-[16px]">add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mains */}
              <div>
                <h3 className="mb-3 text-lg font-bold text-neutral-900 dark:text-white">Mains</h3>
                <div className="flex flex-col gap-3">
                  <div className="flex gap-3 rounded-xl border border-neutral-100 bg-white p-3 shadow-sm dark:border-none dark:bg-[#2c2019]">
                    <div
                      className="size-24 shrink-0 rounded-lg bg-cover bg-center"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBY0IquDcYczPJ50wi67mzPiQoDMgo6LCbdeV6qMR9w2bs3oBjPn-Vgb18Av0uGkkv3q5fSOYMqj-mzYXw-Dc6nwSJ7huyijrRDwS808Toiz5KBEmBIT5hEwHaan6kvxzovZn5F3qoMqt-CkEm0NYvG-ADp5_FQ1YAydCsvk-RyHvEkhqcSBTep-Gw5gfVgwjg9P5kXSRdvHJ9H_PB8nHrVvnBmRI6KupCpgeV52vUwfcOZpmOktmYmZbsBo7jNl4cEd6U2x3E_s5A')",
                      }}
                    />
                    <div className="flex flex-1 flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-center gap-1">
                          <h4 className="line-clamp-1 font-semibold leading-tight text-neutral-900 dark:text-white">
                            Margherita Pizza
                          </h4>
                          <span
                            className="material-symbols-outlined text-[14px] text-green-600"
                            title="Vegetarian"
                          >
                            eco
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">
                          Classic tomato sauce, fresh mozzarella, and basil.
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-bold text-neutral-900 dark:text-white">$14.00</span>
                        <button
                          className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange transition-colors hover:bg-primary-orange hover:text-white"
                          onClick={() => setSelectedItem('pizza')}
                        >
                          <span className="material-symbols-outlined text-[20px]">add</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 rounded-xl border border-neutral-100 bg-white p-3 shadow-sm dark:border-none dark:bg-[#2c2019]">
                    <div
                      className="size-24 shrink-0 rounded-lg bg-cover bg-center"
                      style={{
                        backgroundImage:
                          "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDhBRTtckbfLhvARY68ZrWAA19h_wEnZZAi2O_m9_n-LsIC05OTafPWnRM8uM_f_kEyp1UjFEdBX30wkhzQLL4mn1Uff3dTlkSy1Q0D_fXQ23U0JJ2HmVViT1bY-cK9BDpQu1uF58hZATat_llpnTpge0sQp4C3lUpTd6kdXKIhs-5TQqcBLSdLHIibQlgVeVIKc16DR_Jmk185QN9FOisClpnD94rXDOLriOH0-wGGaT9O4KwYJo76Xlat_H8zmcDfeZSSyu8qNNY')",
                      }}
                    />
                    <div className="flex flex-1 flex-col justify-between py-0.5">
                      <div>
                        <h4 className="line-clamp-1 font-semibold leading-tight text-neutral-900 dark:text-white">
                          Carbonara Pasta
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">
                          Spaghetti with pancetta, egg yolk, and pecorino.
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-bold text-neutral-900 dark:text-white">$16.50</span>
                        <button
                          className="flex size-8 items-center justify-center rounded-full bg-primary-orange/10 text-primary-orange transition-colors hover:bg-primary-orange hover:text-white"
                          onClick={() => setSelectedItem('carbonara')}
                        >
                          <span className="material-symbols-outlined text-[20px]">add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-8" />
            </div>
          </div>

          {/* Floating Order Button */}
          <div className="absolute bottom-6 left-4 right-4 z-30">
            <button
              className="flex w-full items-center justify-between rounded-xl bg-primary-orange px-4 py-3 text-white shadow-lg shadow-orange-500/30 transition-transform active:scale-[0.98]"
              onClick={() => navigate(paths.order.cart)}
            >
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-white/20 text-sm font-bold">
                  3
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-xs font-medium text-white/90">Total</span>
                  <span className="text-sm font-bold">$19.49</span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold">
                View Order
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
