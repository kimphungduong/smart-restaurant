import { Moon, Sun } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';

interface ModeThemeToggleProps {
  showTooltip?: boolean;
}

export function ModeThemeToggle({ showTooltip = true }: ModeThemeToggleProps) {
  const { theme, setTheme } = useTheme();

  const handleToggle = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const isDark = theme === 'dark';

  return showTooltip ? (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={handleToggle}
            className={cn(
              'relative inline-flex items-center rounded-full transition-colors cursor-pointer',
              'border hover:border-sky-500',
              isDark
                ? 'bg-[#272a2f] border-[#393c42] p-0 h-5.5 w-10'
                : 'bg-[#eff0f4] border-[#c4c4c4] p-0 h-5.5 w-10'
            )}
            aria-label="Toggle theme"
          >
            <span
              className={cn(
                'flex h-4.5 w-4.5 items-center justify-center rounded-full shadow-sm transition-transform',
                isDark ? 'translate-x-5 bg-gray-950' : 'translate-x-0 bg-background'
              )}
            >
              {isDark ? (
                <Moon className="h-3 w-3 text-foreground" />
              ) : (
                <Sun className="h-3 w-3 text-foreground" />
              )}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{isDark ? 'Dark' : 'Light'} mode</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ) : (
    <button
      onClick={handleToggle}
      className={cn(
        'relative inline-flex items-center rounded-full transition-colors cursor-pointer',
        'border hover:border-sky-500',
        isDark
          ? 'bg-[#272a2f] border-[#393c42] p-0 h-5.5 w-10'
          : 'bg-[#eff0f4] border-[#c4c4c4] p-0 h-5.5 w-10'
      )}
      aria-label="Toggle theme"
    >
      <span
        className={cn(
          'flex h-4.5 w-4.5 items-center justify-center rounded-full shadow-sm transition-transform',
          isDark ? 'translate-x-5 bg-gray-950' : 'translate-x-0 bg-background'
        )}
      >
        {isDark ? (
          <Moon className="h-3 w-3 text-foreground" />
        ) : (
          <Sun className="h-3 w-3 text-foreground" />
        )}
      </span>
    </button>
  );
}
