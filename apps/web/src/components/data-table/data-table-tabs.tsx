import { forwardRef, useState } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface TabsTabProps {
  label: string;
  value: string;
  counter?: number;
  hasIndicator?: boolean;
  color?: string;
  disabled?: boolean;
}

export interface DataTableTabsProps {
  tabs: TabsTabProps[];
  onChange?: (value: string) => void;
  className?: string;
}

export const DataTableTabs = forwardRef<HTMLDivElement, DataTableTabsProps>(
  ({ tabs, onChange, className, ...props }, ref) => {
    const [activeTab, setActiveTab] = useState<string>(tabs[0]?.value);

    const handleTabChange = (value: string) => {
      setActiveTab(value);
      onChange?.(value);
    };

    return (
      <div ref={ref} className={cn('', className)} {...props}>
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="w-full justify-start rounded-none border-b bg-transparent! p-0 h-auto gap-0">
            {tabs.map(({ counter, hasIndicator, color, disabled, ...tab }) => {
              const isActive = activeTab === tab.value;

              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  disabled={disabled}
                  className={cn(
                    'relative rounded-none border-b-2 border-transparent',
                    ' shadow-none!',
                    'h-auto py-2 px-4',
                    'flex-none w-auto',
                    isActive && !color && 'border-b-primary',
                    disabled && 'opacity-40 hover:opacity-40'
                  )}
                  style={
                    disabled
                      ? ({
                          cursor: 'not-allowed',
                          backgroundColor: 'transparent',
                        } as React.CSSProperties)
                      : isActive && color
                        ? ({
                            borderBottomColor: color,
                            backgroundColor: 'transparent',
                          } as React.CSSProperties)
                        : ({ backgroundColor: 'transparent' } as React.CSSProperties)
                  }
                  title={disabled ? 'This tab is disabled' : undefined}
                >
                  <span className="flex items-center gap-2">
                    {tab.label}
                    {counter !== undefined && (
                      <span
                        className={cn(
                          'inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium',
                          isActive && !color && 'bg-primary text-primary-foreground',
                          !isActive && 'bg-muted text-muted-foreground'
                        )}
                        style={
                          isActive && color
                            ? ({
                                backgroundColor: color,
                                color: 'white',
                              } as React.CSSProperties)
                            : undefined
                        }
                      >
                        {counter}
                      </span>
                    )}
                  </span>
                  {hasIndicator && (
                    <span
                      className={cn('absolute top-2 right-2 h-2 w-2 rounded-full animate-pulse')}
                      style={
                        color ? ({ backgroundColor: color } as React.CSSProperties) : undefined
                      }
                    />
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>
      </div>
    );
  }
);

DataTableTabs.displayName = 'DataTableTabs';
