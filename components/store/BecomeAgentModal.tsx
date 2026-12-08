'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  UserPlus,
  Share2,
  Coins,
  Wallet,
  CheckCircle2,
  Sprout,
  ArrowRight,
} from 'lucide-react';
import { Modal, Button, Checkbox } from '@/components/ui';
import { useAppStore } from '@/stores/useAppStore';
import { toast } from 'sonner';

const STEPS = [
  {
    icon: UserPlus,
    title: '1. Join Free',
    desc: 'Upgrade your existing account in one click — zero joining fee.',
  },
  {
    icon: Share2,
    title: '2. Share Links',
    desc: 'Send product or store links on WhatsApp to fellow farmers.',
  },
  {
    icon: Coins,
    title: '3. Earn 10 Levels',
    desc: 'Get order & registration commissions across up to 10 levels.',
  },
  {
    icon: Wallet,
    title: '4. Withdraw to UPI',
    desc: 'Request payouts anytime from ₹500 directly to UPI or bank.',
  },
];

export function BecomeAgentModal() {
  const open = useAppStore((s) => s.becomeAgentModalOpen);
  const setOpen = useAppStore((s) => s.setBecomeAgentModalOpen);
  const setRole = useAppStore((s) => s.setRole);
  const router = useRouter();

  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!open || success) return;
    const id = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 1800);
    return () => clearInterval(id);
  }, [open, success]);

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => {
      setSuccess(false);
      setAccepted(false);
    }, 250);
  };

  const handleJoin = async () => {
    if (!accepted) {
      toast.error('Please accept the Agent Program Terms & Conditions');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    setLoading(false);
    setRole('agent');
    setSuccess(true);
    toast.success('Welcome to the Agronexa Agent Program!');
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="lg"
      title={
        success ? (
          <span className="inline-flex items-center gap-2 text-primary-800">
            <CheckCircle2 className="w-5 h-5 text-primary-600" />
            You’re Now an Agronexa Agent!
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            <Sprout className="w-5 h-5 text-primary-600" />
            Become an Agronexa Agent
          </span>
        )
      }
      description={
        success
          ? 'Your unique referral code DIVYA1023 is live and ready to share.'
          : 'Turn every product recommendation into transparent, withdrawable income.'
      }
    >
      {success ? (
        <div className="py-4 text-center space-y-5 relative overflow-hidden">
          <div className="flex justify-center gap-2">
            {[...Array(7)].map((_, i) => (
              <motion.span
                key={i}
                initial={{ y: -20, opacity: 0, rotate: -20 }}
                animate={{ y: [0, -10, 0], opacity: 1, rotate: [0, 15, -10, 0] }}
                transition={{ duration: 0.9, delay: i * 0.08 }}
                className="text-2xl select-none"
              >
                {i % 2 === 0 ? '🌿' : '🌱'}
              </motion.span>
            ))}
          </div>
          <div className="bg-primary-50 border border-primary-200 rounded-2xl p-5 max-w-md mx-auto">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">
              Your Referral Code
            </p>
            <p className="text-2xl font-extrabold text-primary-900 mt-1 tracking-wide">
              DIVYA1023
            </p>
            <p className="text-xs text-ink-600 mt-1">
              https://agronexa.in/ref/divya
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              onClick={() => {
                handleClose();
                router.push('/agent/dashboard');
              }}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Go to Agent Dashboard
            </Button>
            <Button variant="outline" onClick={handleClose}>
              Continue Shopping
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STEPS.map((s, idx) => {
              const Icon = s.icon;
              const isHighlighted = idx === activeStep;
              return (
                <motion.div
                  key={s.title}
                  animate={{
                    scale: isHighlighted ? 1.02 : 1,
                  }}
                  transition={{ duration: 0.25 }}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isHighlighted
                      ? 'border-primary-500 bg-primary-50/80 shadow-soft'
                      : 'border-border bg-white'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center mb-2.5 ${
                      isHighlighted
                        ? 'bg-primary-700 text-white'
                        : 'bg-primary-100 text-primary-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-ink-900">{s.title}</h3>
                  <p className="text-xs text-ink-600 mt-1 leading-relaxed">
                    {s.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="rounded-xl bg-canvas border border-border p-3.5 text-xs text-ink-600">
            Commissions are tied strictly to genuine delivered product sales and
            transparent wallet ledger rules. No joining fees or hidden targets.
          </div>

          <Checkbox
            checked={accepted}
            onChange={setAccepted}
            label={
              <span>
                I agree to the{' '}
                <span className="font-semibold text-primary-700 underline">
                  Agronexa Agent Terms & Commission Policy
                </span>
                .
              </span>
            }
          />

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-1">
            <Button variant="ghost" onClick={handleClose}>
              Maybe Later
            </Button>
            <Button
              loading={loading}
              onClick={handleJoin}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Join as Agent
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
