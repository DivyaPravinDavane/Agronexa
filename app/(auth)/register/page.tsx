'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Sprout, Lock, ArrowRight } from 'lucide-react';
import { AuthSplitShell } from '@/components/layout/AuthSplitShell';
import { Button, Checkbox, Input, PasswordInput, Skeleton } from '@/components/ui';
import { toast } from 'sonner';

const registerSchema = z.object({
  name: z.string().min(2, 'Enter your full name'),
  mobile: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  password: z.string().min(6, 'Minimum 6 characters required'),
  referralCode: z.string().optional(),
  terms: z.boolean().refine((v) => v, 'You must accept the Terms & Conditions'),
});

type RegisterForm = z.infer<typeof registerSchema>;

function getPasswordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refFromUrl = searchParams.get('ref')?.trim().toUpperCase() ?? '';
  const hasLockedRef = refFromUrl.length > 0;

  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const {
    register,
    control,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      referralCode: refFromUrl,
      terms: false,
    },
  });

  const passwordVal = watch('password') ?? '';
  const strength = getPasswordStrength(passwordVal);
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = [
    'bg-gray-200',
    'bg-danger',
    'bg-accent-orange',
    'bg-primary-400',
    'bg-primary-600',
  ];

  const onSubmit = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    toast.success('OTP sent to your mobile number');
    router.push('/otp');
  };

  return (
    <AuthSplitShell
      title="Create Your Account"
      subtitle="One account to shop certified agri inputs and join the Agent Program."
    >
      {hasLockedRef && (
        <div className="mb-4 rounded-xl bg-primary-50 border border-primary-200 px-3.5 py-2.5 flex items-center gap-2.5 text-sm text-primary-900">
          <span className="w-8 h-8 rounded-full bg-primary-700 text-white flex items-center justify-center shrink-0">
            <Sprout className="w-4 h-4" />
          </span>
          <div>
            <p className="font-bold">Referred by Divya Davane</p>
            <p className="text-xs text-primary-700">
              Code <strong>{refFromUrl}</strong> applied automatically
            </p>
          </div>
        </div>
      )}

      <motion.form
        key={shakeKey}
        animate={shakeKey > 0 ? { x: [0, -8, 8, -6, 6, 0] } : undefined}
        transition={{ duration: 0.35 }}
        onSubmit={handleSubmit(onSubmit, () => setShakeKey((k) => k + 1))}
        className="space-y-3.5"
      >
        <Input
          label="Full Name"
          placeholder="e.g. Ramesh Patil"
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="Mobile Number"
          leftAddon="+91"
          placeholder="9823456789"
          maxLength={10}
          error={errors.mobile?.message}
          {...register('mobile')}
        />

        <Input
          label="Email (Optional)"
          type="email"
          placeholder="ramesh@gmail.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="space-y-1.5">
          <PasswordInput
            label="Password"
            placeholder="Create a strong password"
            error={errors.password?.message}
            {...register('password')}
          />
          {passwordVal.length > 0 && (
            <div className="space-y-1">
              <div className="grid grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className={`h-1.5 rounded-full transition-colors ${
                      bar <= strength ? strengthColors[strength] : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] font-semibold text-ink-600">
                Strength: {strengthLabels[strength]}
              </p>
            </div>
          )}
        </div>

        <Input
          label="Referral Code (Optional)"
          placeholder="e.g. DIVYA1023"
          readOnly={hasLockedRef}
          rightAddon={
            hasLockedRef ? <Lock className="w-4 h-4 text-primary-600" /> : undefined
          }
          className={hasLockedRef ? 'bg-primary-50/70 font-bold text-primary-900' : ''}
          {...register('referralCode')}
        />

        <Controller
          name="terms"
          control={control}
          render={({ field }) => (
            <Checkbox
              checked={field.value}
              onChange={field.onChange}
              error={errors.terms?.message}
              label="I agree to Agronexa Terms of Service and Privacy Policy."
            />
          )}
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={loading}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Continue &amp; Verify OTP
        </Button>

        <p className="text-center text-sm text-ink-600 pt-1">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-bold text-primary-700 hover:underline"
          >
            Login
          </Link>
        </p>
      </motion.form>
    </AuthSplitShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-8 max-w-md mx-auto"><Skeleton className="h-96 rounded-2xl" /></div>}>
      <RegisterFormContent />
    </Suspense>
  );
}
