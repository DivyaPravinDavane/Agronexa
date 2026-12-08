'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Phone, Mail, MapPin, ChevronDown } from 'lucide-react';
import { AgriNexxaLogo } from '@/components/ui';
import { ExpandCollapse } from '@/components/motion';
import { cn } from '@/lib/utils';

const FOOTER_SECTIONS = [
  {
    id: 'shop',
    title: 'Shop Categories',
    links: [
      { href: '/products?category=bio-product', label: 'Bio Products' },
      { href: '/products?category=chemical-product', label: 'Chemical Products' },
      { href: '/products?category=seeds', label: 'Hybrid Seeds' },
      { href: '/products?category=fertilizers', label: 'Organic Fertilizers' },
      { href: '/products?category=irrigation', label: 'Drip & Irrigation' },
    ],
  },
  {
    id: 'agent',
    title: 'Agent Program',
    links: [
      { href: '/join?ref=AGR-DIVYA', label: 'Become an Agent' },
      { href: '/agent/dashboard', label: 'Agent Dashboard' },
      { href: '/orders', label: 'Track My Orders' },
      { href: '/about', label: 'About Agronexa' },
      { href: '/contact', label: 'Contact & Help' },
    ],
  },
];

export function StoreFooter() {
  const [openAcc, setOpenAcc] = useState<string | null>(null);

  return (
    <footer className="bg-primary-900 text-primary-100 mt-12 md:mt-16 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* Brand Column */}
          <div className="space-y-3.5">
            <AgriNexxaLogo variant="dark" />
            <p className="text-sm text-primary-200/90 leading-relaxed">
              Shop certified agricultural inputs, share trusted products with
              your village network, and earn transparent multi-level commissions.
            </p>
            <a
              href="https://wa.me/919823456789?text=Hello%20Agronexa%20Support"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 active:scale-95 text-white px-4 min-h-[44px] text-sm font-semibold transition-all"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Support
            </a>
          </div>

          {/* Mobile Accordion / Desktop Columns */}
          {FOOTER_SECTIONS.map((sec) => {
            const isOpen = openAcc === sec.id;
            return (
              <div key={sec.id} className="border-t border-white/10 md:border-0 pt-2 md:pt-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenAcc(isOpen ? null : sec.id)}
                  className="md:hidden w-full min-h-[48px] flex items-center justify-between text-left text-sm font-bold text-white uppercase tracking-wider"
                >
                  <span>{sec.title}</span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-primary-300 transition-transform',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>
                <div className="md:hidden">
                  <ExpandCollapse isOpen={isOpen}>
                    <ul className="space-y-1 pb-3 text-sm text-primary-200">
                      {sec.links.map((l) => (
                        <li key={l.href}>
                          <Link
                            href={l.href}
                            className="flex items-center min-h-[40px] hover:text-white"
                          >
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </ExpandCollapse>
                </div>

                {/* Desktop static column */}
                <div className="hidden md:block">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                    {sec.title}
                  </h3>
                  <ul className="space-y-2 text-sm text-primary-200">
                    {sec.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="hover:text-white">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}

          {/* Kisan Helpdesk Column */}
          <div className="border-t border-white/10 md:border-0 pt-4 md:pt-0 space-y-2.5 text-sm text-primary-200">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              Kisan Helpdesk
            </h3>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-primary-300 shrink-0" />
              +91 1800-202-4744 (Toll Free)
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary-300 shrink-0" />
              support@agronexa.in
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-primary-300 shrink-0 mt-0.5" />
              Krishi Tech Park, Baner Road, Pune, Maharashtra 411045
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-primary-200/80 text-center sm:text-left">
          <p>© 2026 Agronexa Commerce Pvt. Ltd. All rights reserved.</p>
          <p>Shop • Share • Earn — Built for Indian Farmers &amp; Agri-Traders</p>
        </div>
      </div>
    </footer>
  );
}
