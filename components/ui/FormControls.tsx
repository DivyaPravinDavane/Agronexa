'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftAddon?: React.ReactNode;
  rightAddon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftAddon, rightAddon, className, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-ink-900"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftAddon && (
            <span className="absolute left-3.5 text-ink-400 flex items-center pointer-events-none text-sm font-medium">
              {leftAddon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full h-12 sm:h-11 rounded-xl border bg-white px-3.5 text-base sm:text-sm text-ink-900 placeholder:text-ink-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:bg-canvas disabled:text-ink-400',
              error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-border',
              leftAddon && 'pl-11',
              rightAddon && 'pr-11',
              className
            )}
            {...props}
          />
          {rightAddon && (
            <span className="absolute right-3 flex items-center">{rightAddon}</span>
          )}
        </div>
        {error && <p className="text-xs font-medium text-danger">{error}</p>}
        {!error && hint && <p className="text-xs text-ink-400">{hint}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

export const PasswordInput = React.forwardRef<HTMLInputElement, InputProps>(
  (props, ref) => {
    const [visible, setVisible] = useState(false);
    return (
      <Input
        ref={ref}
        type={visible ? 'text' : 'password'}
        rightAddon={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="text-ink-400 hover:text-ink-600 p-1"
          >
            {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
        {...props}
      />
    );
  }
);
PasswordInput.displayName = 'PasswordInput';

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const areaId = id ?? props.name;
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={areaId} className="block text-sm font-medium text-ink-900">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={areaId}
          className={cn(
            'w-full min-h-[96px] rounded-xl border bg-white p-3.5 text-sm text-ink-900 placeholder:text-ink-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20',
            error ? 'border-danger' : 'border-border',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs font-medium text-danger">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { label: string; value: string }[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, className, id, ...props }, ref) => {
    const selId = id ?? props.name;
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={selId} className="block text-sm font-medium text-ink-900">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selId}
            className={cn(
              'w-full h-10 appearance-none rounded-xl border bg-white pl-3.5 pr-9 text-sm font-medium text-ink-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20',
              error ? 'border-danger' : 'border-border',
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-ink-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
        </div>
        {error && <p className="text-xs font-medium text-danger">{error}</p>}
      </div>
    );
  }
);
Select.displayName = 'Select';

export function Checkbox({
  checked,
  onChange,
  label,
  error,
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  error?: string;
  className?: string;
}) {
  return (
    <div className={cn('space-y-1', className)}>
      <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={cn(
            'mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0',
            checked
              ? 'bg-primary-700 border-primary-700 text-white'
              : 'bg-white border-border hover:border-primary-400'
          )}
        >
          {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>
        {label && <span className="text-sm text-ink-600 leading-snug">{label}</span>}
      </label>
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

export function RadioCard({
  selected,
  onSelect,
  title,
  description,
  rightContent,
  className,
}: {
  selected: boolean;
  onSelect: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  rightContent?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'w-full min-h-[56px] flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all active:scale-[0.99]',
        selected
          ? 'border-primary-600 bg-primary-50/50 ring-1 ring-primary-500/30'
          : 'border-border bg-white hover:border-primary-200',
        className
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={cn(
            'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0',
            selected ? 'border-primary-700' : 'border-ink-400/60'
          )}
        >
          {selected && <span className="w-2.5 h-2.5 rounded-full bg-primary-700" />}
        </span>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-ink-900">{title}</div>
          {description && (
            <div className="text-xs text-ink-600 mt-0.5">{description}</div>
          )}
        </div>
      </div>
      {rightContent && <div className="shrink-0">{rightContent}</div>}
    </button>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-50',
          checked ? 'bg-primary-600' : 'bg-gray-200'
        )}
      >
        <span
          className={cn(
            'inline-block h-4.5 w-4.5 h-[18px] w-[18px] transform rounded-full bg-white shadow-sm transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
          )}
        />
      </button>
      {label && <span className="text-sm font-medium text-ink-900">{label}</span>}
    </label>
  );
}
