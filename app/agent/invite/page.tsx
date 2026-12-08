'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { MessageCircle, Smartphone, Mail, Share2, Sparkles } from 'lucide-react';
import { Badge, Button, Card, CopyButton, Skeleton } from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { QrCodeSvg } from '@/components/agent/InviteAgentModal';
import { ShareEarnSheet } from '@/components/store/ShareEarnSheet';
import { getAgentSummary, getProducts } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import type { Product } from '@/types';

export default function AgentInvitePage() {
  const [shareProduct, setShareProduct] = useState<Product | null>(null);

  const { data: agentRes } = useQuery({
    queryKey: ['agent-summary'],
    queryFn: getAgentSummary,
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['invite-top-products'],
    queryFn: () => getProducts({ sort: 'popular' }),
  });

  const referralCode = agentRes?.summary?.referralCode ?? 'AGR-DIVYA';
  const storeLink = agentRes?.summary?.referralLink ?? 'https://agronexa.in/ref/agr-divya';
  const joinLink = `https://agronexa.in/join?ref=${referralCode}`;
  const whatsappText = `Namaste! Shop certified agri inputs on Agronexa and earn extra income by sharing with farmers. Join free with my link: ${joinLink}`;

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
            Invite Agents &amp; Share Tools
          </h1>
          <p className="text-sm text-ink-600 mt-0.5">
            Share your store link, agent onboarding page, or high-commission products
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card padding="lg" className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-ink-600">
                Store Referral Link (Best for Farmers Buying Inputs)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  readOnly
                  value={storeLink}
                  className="flex-1 h-11 rounded-xl border border-border bg-canvas px-3.5 text-sm font-medium select-all"
                />
                <CopyButton text={storeLink} label="Copy Store Link" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-ink-600">
                Agent Recruitment Landing Page (?ref={referralCode})
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  readOnly
                  value={joinLink}
                  className="flex-1 h-11 rounded-xl border border-border bg-canvas px-3.5 text-sm font-medium select-all"
                />
                <CopyButton
                  text={joinLink}
                  label="Copy Invite Link"
                  variant="outline"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 h-11 rounded-xl bg-[#25D366] hover:bg-[#1EB957] text-white text-sm font-bold"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <a
                href={`sms:?body=${encodeURIComponent(whatsappText)}`}
                className="flex items-center justify-center gap-2 h-11 rounded-xl bg-primary-700 hover:bg-primary-800 text-white text-sm font-bold"
              >
                <Smartphone className="w-4 h-4" /> SMS Invite
              </a>
              <a
                href={`mailto:?subject=Join%20Agronexa&body=${encodeURIComponent(whatsappText)}`}
                className="flex items-center justify-center gap-2 h-11 rounded-xl bg-ink-900 hover:bg-ink-600 text-white text-sm font-bold"
              >
                <Mail className="w-4 h-4" /> Email Invite
              </a>
            </div>
          </Card>

          <Card padding="lg" className="lg:col-span-5 flex flex-col items-center justify-center text-center space-y-3">
            <Badge variant="green">
              <Sparkles className="w-3.5 h-3.5" /> Printable Mandi QR
            </Badge>
            <QrCodeSvg code={referralCode} />
            <p className="text-sm font-bold text-ink-900">
              Code: {referralCode}
            </p>
            <p className="text-xs text-ink-600 max-w-xs">
              Show this QR code at Krishi melas or your shop counter so farmers
              register directly under your Level 1 network.
            </p>
          </Card>
        </div>

        {/* High-Converting Live Products to Share */}
        <Card padding="lg" className="space-y-4">
          <h2 className="text-lg font-bold text-ink-900">
            Top Products to Share Today
          </h2>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {products.slice(0, 3).map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-border p-4 bg-canvas/50 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-border shrink-0">
                      <Image
                        src={p.images[0]}
                        alt={p.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink-900 truncate">
                        {p.name}
                      </p>
                      <p className="text-sm font-extrabold text-primary-800">
                        {formatINR(p.price)}
                      </p>
                      <p className="text-[11px] text-primary-700 font-semibold">
                        Est. L1 earning: up to {formatINR(Math.max(25, Math.round(p.price * 0.05)))}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    fullWidth
                    onClick={() => setShareProduct(p)}
                    leftIcon={<Share2 className="w-4 h-4" />}
                  >
                    Share &amp; Earn
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <ShareEarnSheet
        open={Boolean(shareProduct)}
        onClose={() => setShareProduct(null)}
        product={shareProduct}
        referralCode={referralCode}
      />
    </PageTransition>
  );
}
