'use client';

import React from 'react';
import Image from 'next/image';
import {
  MessageCircle,
  Send,
  Share2,
  Sparkles,
  Facebook,
} from 'lucide-react';
import { BottomSheet, CopyButton, Badge } from '@/components/ui';
import type { Product } from '@/types';
import { formatINR } from '@/lib/format';
import { toast } from 'sonner';

export function ShareEarnSheet({
  open,
  onClose,
  product,
  referralCode = 'DIVYA',
}: {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  referralCode?: string;
}) {
  if (!product) return null;

  const shareUrl = `https://agronexa.in/product/${product.slug}?ref=${referralCode}`;
  const estEarning = Math.max(25, Math.round(product.price * 0.1));
  const shareText = `Check out ${product.name} (${formatINR(product.price)}) on Agronexa! Trusted quality for healthy crops: ${shareUrl}`;

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} — Agronexa`,
          text: shareText,
          url: shareUrl,
        });
        toast.success('Shared successfully!');
      } catch {
        // User cancelled share sheet
      }
    } else {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied for sharing!');
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={
        <span className="inline-flex items-center gap-2">
          <Share2 className="w-5 h-5 text-primary-700" />
          Share &amp; Earn Commission
        </span>
      }
    >
      <div className="space-y-4">
        {/* Earning Chip */}
        <div className="flex items-center gap-2 rounded-xl bg-primary-50 border border-primary-200 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-primary-800">
          <Sparkles className="w-4 h-4 text-primary-600 shrink-0" />
          <span>
            Estimated earning per sale: up to{' '}
            <strong className="text-primary-900">{formatINR(estEarning)}</strong>{' '}
            at Level 1
          </span>
        </div>

        {/* Recipient Preview Card */}
        <div className="rounded-2xl border border-border bg-canvas p-3 flex items-center gap-3.5">
          <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-border shrink-0">
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <Badge variant="green" className="mb-1 text-[10px]">
              Recipient Preview
            </Badge>
            <p className="text-sm font-bold text-ink-900 truncate">
              {product.name}
            </p>
            <p className="text-xs text-ink-600">
              {formatINR(product.price)} • {product.discountPercent}% OFF •
              Recommended by Divya
            </p>
          </div>
        </div>

        {/* Generated Link + Copy */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-ink-600 uppercase tracking-wide">
            Your Trackable Referral Link
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 h-11 rounded-xl border border-border bg-canvas px-3.5 text-xs sm:text-sm font-medium text-ink-900 select-all"
            />
            <CopyButton text={shareUrl} label="Copy Link" />
          </div>
        </div>

        {/* Social Share Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 h-11 rounded-xl bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp
          </a>
          <a
            href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 h-11 rounded-xl bg-[#229ED9] hover:bg-[#1C8BC0] text-white text-sm font-semibold transition-colors"
          >
            <Send className="w-4 h-4" /> Telegram
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 h-11 rounded-xl bg-[#1877F2] hover:bg-[#1465D1] text-white text-sm font-semibold transition-colors"
          >
            <Facebook className="w-4 h-4" /> Facebook
          </a>
          <button
            type="button"
            onClick={handleNativeShare}
            className="flex items-center justify-center gap-2 h-11 rounded-xl border border-border bg-white hover:bg-primary-50 text-ink-900 text-sm font-semibold transition-colors"
          >
            <Share2 className="w-4 h-4 text-primary-700" /> Share
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
