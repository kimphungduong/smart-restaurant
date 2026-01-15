import * as React from 'react';
import { cn } from '@/lib/utils';

interface InputOTPProps extends Omit<React.ComponentProps<'div'>, 'onChange'> {
  length?: number;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}

const InputOTP = React.forwardRef<HTMLDivElement, InputOTPProps>(
  ({ className, length = 6, value = '', onChange, disabled, ...props }, ref) => {
    const [otp, setOtp] = React.useState<string[]>(Array(length).fill(''));
    const inputRefs = React.useRef<(HTMLInputElement | null)[]>([]);

    React.useEffect(() => {
      if (value) {
        setOtp(value.split('').slice(0, length).concat(Array(length).fill('')).slice(0, length));
      }
    }, [value, length]);

    const handleChange = (index: number, val: string) => {
      if (disabled) return;

      // Only allow numbers
      if (val && !/^\d$/.test(val)) return;

      const newOtp = [...otp];
      newOtp[index] = val;
      setOtp(newOtp);

      // Call onChange with the full OTP string
      onChange?.(newOtp.join(''));

      // Auto-focus next input
      if (val && index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (disabled) return;

      if (e.key === 'Backspace' && !otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
      if (disabled) return;

      e.preventDefault();
      const pastedData = e.clipboardData.getData('text/plain').replace(/\D/g, '').slice(0, length);
      const newOtp = pastedData.split('').concat(Array(length).fill('')).slice(0, length);
      setOtp(newOtp);
      onChange?.(newOtp.join(''));

      // Focus the next empty input or the last one
      const nextIndex = Math.min(pastedData.length, length - 1);
      inputRefs.current[nextIndex]?.focus();
    };

    return (
      <div ref={ref} className={cn('flex gap-2 sm:gap-3', className)} {...props}>
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            disabled={disabled}
            className={cn(
              'border-input h-12 w-12 sm:h-14 sm:w-14 rounded-lg border-2 bg-background text-center text-lg sm:text-xl font-bold shadow-md transition-all',
              'focus-visible:border-primary focus-visible:ring-primary/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:shadow-lg',
              'hover:border-primary/50 hover:shadow-lg',
              'disabled:cursor-not-allowed disabled:opacity-50',
              digit && 'border-primary shadow-lg scale-105'
            )}
          />
        ))}
      </div>
    );
  }
);

InputOTP.displayName = 'InputOTP';

export { InputOTP };
