import {
  CheckIcon,
  CloudIcon,
  LightningIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
} from '@/components/icons';
import { ModeThemeToggle } from '@/components/mode-theme-toggle';

export function AuthRightSide() {
  return (
    <div className="hidden lg:flex lg:w-1/2 relative bg-linear-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950">
      {/* Theme Toggle */}
      <div className="absolute top-8 right-8 z-50">
        <ModeThemeToggle />
      </div>

      {/* Subtle Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-size-[40px_40px]" />

      {/* Gradient Orbs */}
      <div className="absolute top-20 right-20 w-[600px] h-[600px] bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-[400px] h-[400px] bg-sky-500/5 dark:bg-sky-500/10 rounded-full blur-3xl" />

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-center items-center px-16 py-20 w-full h-full">
        {/* Central Illustration */}
        <div className="relative w-full max-w-md mb-16">
          {/* Large Icon Circle */}
          <div className="relative mx-auto w-48 h-48 rounded-full bg-linear-to-br from-blue-600 to-sky-500 dark:from-blue-500 dark:to-sky-400 flex items-center justify-center shadow-2xl shadow-blue-500/30">
            <MessageCircleIcon className="w-24 h-24 text-white" />

            {/* Floating elements */}
            <div className="absolute -top-4 -right-4 w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 shadow-xl flex items-center justify-center animate-bounce animation-duration-[3s]">
              <CheckIcon className="w-8 h-8 text-green-500" />
            </div>

            <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-2xl bg-white dark:bg-slate-800 shadow-xl flex items-center justify-center animate-pulse">
              <LightningIcon className="w-10 h-10 text-blue-500" />
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 gap-6 w-full max-w-lg">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600/10 dark:bg-blue-400/10 flex items-center justify-center">
                <MessageCircleIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  AI Conversation
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">Practice speaking</div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600/10 dark:bg-blue-400/10 flex items-center justify-center">
                <LightningIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Instant Feedback
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Real-time correction
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600/10 dark:bg-blue-400/10 flex items-center justify-center">
                <CloudIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Learn Anywhere
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">Practice anytime</div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600/10 dark:bg-blue-400/10 flex items-center justify-center">
                <ShieldCheckIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Track Progress
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Monitor improvement
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
