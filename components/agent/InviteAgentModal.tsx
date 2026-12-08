'use client';

import React from 'react';
import { MessageCircle, Mail, Smartphone, QrCode } from 'lucide-react';
import { Modal, CopyButton } from '@/components/ui';

export function QrCodeSvg({ code = 'DIVYA1023' }: { code?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className="w-32 h-32 mx-auto rounded-xl border border-border bg-white p-2"
      aria-label={`QR code for referral ${code}`}
    >
      <rect x="6" y="6" width="32" height="32" rx="4" fill="#0F4A24" />
      <rect x="12" y="12" width="20" height="20" rx="2" fill="#FFFFFF" />
      <rect x="17" y="17" width="10" height="10" rx="1" fill="#1B7A38" />

      <rect x="82" y="6" width="32" height="32" rx="4" fill="#0F4A24" />
      <rect x="88" y="12" width="20" height="20" rx="2" fill="#FFFFFF" />
      <rect x="93" y="17" width="10" height="10" rx="1" fill="#1B7A38" />

      <rect x="6" y="82" width="32" height="32" rx="4" fill="#0F4A24" />
      <rect x="12" y="88" width="20" height="20" rx="2" fill="#FFFFFF" />
      <rect x="17" y="93" width="10" height="10" rx="1" fill="#1B7A38" />

      {/* Decorative deterministic data modules */}
      {[
        [48, 10], [58, 10], [68, 18], [48, 26], [62, 28],
        [10, 48], [22, 52], [34, 48], [48, 46], [58, 52], [72, 46], [88, 50], [102, 48],
        [14, 64], [28, 66], [46, 62], [62, 66], [78, 62], [94, 66], [104, 62],
        [48, 82], [60, 88], [74, 82], [88, 86], [102, 82],
        [48, 100], [64, 102], [78, 96], [92, 102], [104, 100],
      ].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="8" height="8" rx="1.5" fill={i % 3 === 0 ? '#1B7A38' : '#0F4A24'} />
      ))}
    </svg>
  );
}

export function InviteAgentModal({
  open,
  onClose,
  referralLink = 'https://agronexa.in/ref/divya',
  referralCode = 'DIVYA1023',
}: {
  open: boolean;
  onClose: () => void;
  referralLink?: string;
  referralCode?: string;
}) {
  const joinLink = `https://agronexa.in/join?ref=${referralCode}`;
  const msg = `Join me on Agronexa! Shop certified seeds & fertilizers and earn multi-level commissions across 10 levels. Use my link: ${joinLink}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite New Agents"
      description="Grow your referral network and earn both registration bonuses & order commissions."
    >
      <div className="space-y-5">
        <div className="rounded-2xl bg-canvas border border-border p-4 text-center space-y-2.5">
          <QrCodeSvg code={referralCode} />
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-800">
            <QrCode className="w-3.5 h-3.5" /> Scan to join under{' '}
            <span>{referralCode}</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase text-ink-600">
            Your Direct Agent Invite Link
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              readOnly
              value={referralLink}
              className="flex-1 h-11 rounded-xl border border-border bg-canvas px-3.5 text-sm font-medium text-ink-900 select-all"
            />
            <CopyButton text={referralLink} label="Copy Link" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(msg)}`}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-[#25D366] hover:bg-[#1EB957] text-white py-3 text-xs font-bold transition-colors"
          >
            <MessageCircle className="w-5 h-5" /> WhatsApp
          </a>
          <a
            href={`sms:?body=${encodeURIComponent(msg)}`}
            className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-primary-700 hover:bg-primary-800 text-white py-3 text-xs font-bold transition-colors"
          >
            <Smartphone className="w-5 h-5" /> SMS
          </a>
          <a
            href={`mailto:?subject=${encodeURIComponent('Join Agronexa Agent Program')}&body=${encodeURIComponent(msg)}`}
            className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-ink-900 hover:bg-ink-600 text-white py-3 text-xs font-bold transition-colors"
          >
            <Mail className="w-5 h-5" /> Email
          </a>
        </div>
      </div>
    </Modal>
  );
}
