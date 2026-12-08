'use client';

import React from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { Loader2, Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger' | 'soft';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  children?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-700 text-white hover:bg-primary-800 shadow-sm hover:shadow-soft border border-primary-700',
  outline:
    'bg-white text-primary-700 border border-primary-600 hover:bg-primary-50',
  ghost:
    'bg-transparent text-ink-600 hover:bg-primary-50 hover:text-primary-800 border border-transparent',
  danger:
    'bg-danger text-white hover:bg-red-700 shadow-sm border border-danger',
  soft:
    'bg-primary-50 text-primary-800 hover:bg-primary-100 border border-primary-200',
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'h-8 px-2.5 text-xs rounded-lg gap-1.5',
  sm: 'h-9 px-3.5 text-sm rounded-xl gap-1.5',
  md: 'h-11 px-5 text-sm font-semibold rounded-xl gap-2',
  lg: 'h-12 px-6 text-base font-semibold rounded-xl gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const reduced = useReducedMotion();
    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        whileHover={reduced || isDisabled ? undefined : { y: -1 }}
        whileTap={reduced || isDisabled ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.14 }}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1 disabled:opacity-55 disabled:cursor-not-allowed select-none whitespace-nowrap',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        {children}
        {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </motion.button>
    );
  }
);
Button.displayName = 'Button';

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'ghost' | 'soft' | 'outline' | 'primary';
  size?: 'sm' | 'md' | 'lg';
  'aria-label': string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ variant = 'ghost', size = 'md', className, children, ...props }, ref) => {
    const sizes = {
      sm: 'w-8 h-8 rounded-lg',
      md: 'w-10 h-10 rounded-xl',
      lg: 'w-11 h-11 rounded-xl',
    };
    const variants = {
      ghost: 'text-ink-600 hover:bg-primary-50 hover:text-primary-700',
      soft: 'bg-primary-50 text-primary-700 hover:bg-primary-100',
      outline: 'bg-white border border-border text-ink-600 hover:border-primary-300 hover:text-primary-700',
      primary: 'bg-primary-700 text-white hover:bg-primary-800',
    };
    return (
      <button
        ref={ref}
        type={props.type ?? 'button'}
        className={cn(
          'inline-flex items-center justify-center transition-all active:scale-95 focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-50',
          sizes[size],
          variants[variant],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
IconButton.displayName = 'IconButton';

export function CopyButton({
  text,
  label = 'Copy Link',
  copiedLabel = 'Copied ✓',
  variant = 'primary',
  size = 'md',
  className,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for restricted clipboard contexts
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleCopy}
      leftIcon={
        copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />
      }
      className={cn(copied && variant === 'primary' && 'bg-primary-600', className)}
    >
      {copied ? copiedLabel : label}
    </Button>
  );
}
