'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { AuthSplitShell } from '@/components/layout/AuthSplitShell';
import { Button, Input } from '@/components/ui';
import { toast } from 'sonner';

const forgotSchema = z.object({
  identifier: z.string().min(5, 'Enter your registered mobile number or email'),
});

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ identifier: string }>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    setSent(true);
    toast.success('Reset instructions sent!');
  };

  return (
    <AuthSplitShell
      title="Reset Password"
      subtitle="We’ll send an OTP or reset link to your registered mobile/email."
    >
      {sent ? (
        <div className="text-center space-y-4 py-2">
          <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-ink-900">Check Your Messages</h2>
          <p className="text-sm text-ink-600">
            We sent a 6-digit password reset code to your account.
          </p>
          <Link href="/otp">
            <Button fullWidth>Enter OTP Code</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Mobile Number or Email"
            placeholder="+91 98234 56789 or divya@gmail.com"
            error={errors.identifier?.message}
            {...register('identifier')}
          />
          <Button type="submit" fullWidth size="lg" loading={loading}>
            Send Reset OTP
          </Button>
          <div className="text-center pt-1">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Login
            </Link>
          </div>
        </form>
      )}
    </AuthSplitShell>
  );
}
