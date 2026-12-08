'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import { AuthSplitShell } from '@/components/layout/AuthSplitShell';
import { Button } from '@/components/ui';
import { useAppStore } from '@/stores/useAppStore';
import { toast } from 'sonner';

export default function OtpPage() {
  const router = useRouter();
  const setRole = useAppStore((s) => s.setRole);
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [verifying, setVerifying] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [secondsLeft]);

  const handleChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = [...digits];
    pasted.split('').forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length < 6) {
      toast.error('Please enter all 6 digits (try any 6 digits like 123456)');
      return;
    }
    setVerifying(true);
    await new Promise((r) => setTimeout(r, 600));
    setVerifying(false);
    setRole('customer');
    toast.success('Mobile verified! Welcome to Agronexa.');
    router.push('/');
  };

  return (
    <AuthSplitShell
      title="Verify Mobile OTP"
      subtitle="Enter the 6-digit verification code sent to +91 98234 56789."
    >
      <form onSubmit={handleVerify} className="space-y-6">
        <div className="flex justify-center gap-2 sm:gap-3">
          {digits.map((d, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputsRef.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              aria-label={`OTP digit ${idx + 1}`}
              className="w-11 h-12 sm:w-12 sm:h-14 text-center text-xl font-extrabold rounded-xl border border-border bg-canvas focus:bg-white focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          ))}
        </div>

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={verifying}
          leftIcon={<ShieldCheck className="w-5 h-5" />}
        >
          Verify &amp; Continue
        </Button>

        <div className="text-center text-sm text-ink-600">
          {secondsLeft > 0 ? (
            <span>
              Resend OTP in{' '}
              <strong className="text-primary-800 tabular-nums">
                00:{String(secondsLeft).padStart(2, '0')}
              </strong>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSecondsLeft(30);
                toast.success('New OTP sent to your mobile');
              }}
              className="inline-flex items-center gap-1.5 font-bold text-primary-700 hover:underline"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Resend OTP
            </button>
          )}
        </div>
      </form>
    </AuthSplitShell>
  );
}
