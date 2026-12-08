'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { AuthSplitShell } from '@/components/layout/AuthSplitShell';
import { Button, Input, PasswordInput } from '@/components/ui';
import { useAppStore } from '@/stores/useAppStore';
import { toast } from 'sonner';

const loginSchema = z.object({
  identifier: z
    .string()
    .min(5, 'Enter your 10-digit mobile number or email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setRole = useAppStore((s) => s.setRole);
  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: 'divya@gmail.com',
      password: 'password123',
    },
  });

  const onSubmit = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    setRole('agent');
    toast.success('Welcome back, Divya!');
    router.push('/agent/dashboard');
  };

  return (
    <AuthSplitShell
      title="Welcome Back"
      subtitle="Sign in with your mobile number or email to manage orders & earnings."
    >
      <motion.form
        key={shakeKey}
        animate={shakeKey > 0 ? { x: [0, -8, 8, -6, 6, 0] } : undefined}
        transition={{ duration: 0.35 }}
        onSubmit={handleSubmit(onSubmit, () => setShakeKey((k) => k + 1))}
        className="space-y-4"
      >
        <Input
          label="Mobile Number or Email"
          placeholder="98234 56789 or divya@gmail.com"
          error={errors.identifier?.message}
          {...register('identifier')}
        />

        <div className="space-y-1.5">
          <PasswordInput
            label="Password"
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-primary-700 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={loading}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Sign In
        </Button>

        <p className="text-center text-sm text-ink-600 pt-2">
          New to Agronexa?{' '}
          <Link
            href="/register"
            className="font-bold text-primary-700 hover:underline"
          >
            Create Account
          </Link>
        </p>
      </motion.form>
    </AuthSplitShell>
  );
}
