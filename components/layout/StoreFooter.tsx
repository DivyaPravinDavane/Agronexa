'use client';

import React from 'react';
import Link from 'next/link';
import { MessageCircle, Phone, Mail, MapPin } from 'lucide-react';
import { AgriNexxaLogo } from '@/components/ui';

export function StoreFooter() {
  return (
    <footer className="bg-primary-900 text-primary-100 mt-16 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <AgriNexxaLogo variant="dark" />
          <p className="text-sm text-primary-200/90 leading-relaxed">
            Shop certified agricultural inputs, share trusted products with your
            village network, and earn transparent multi-level commissions.
          </p>
          <a
            href="https://wa.me/919823456789?text=Hello%20Agronexa%20Support"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp Support
          </a>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            Shop Categories
          </h3>
          <ul className="space-y-2 text-sm text-primary-200">
            <li>
              <Link href="/products?category=seeds" className="hover:text-white">
                Hybrid Seeds
              </Link>
            </li>
            <li>
              <Link href="/products?category=fertilizers" className="hover:text-white">
                Organic Fertilizers
              </Link>
            </li>
            <li>
              <Link href="/products?category=pesticides" className="hover:text-white">
                Bio-Pesticides
              </Link>
            </li>
            <li>
              <Link href="/products?category=tools" className="hover:text-white">
                Farm Tools & Sprayers
              </Link>
            </li>
            <li>
              <Link href="/products?category=irrigation" className="hover:text-white">
                Drip & Micro Irrigation
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            Agent Program
          </h3>
          <ul className="space-y-2 text-sm text-primary-200">
            <li>
              <Link href="/join?ref=DIVYA1023" className="hover:text-white">
                Become an Agent
              </Link>
            </li>
            <li>
              <Link href="/agent/dashboard" className="hover:text-white">
                Agent Dashboard
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-white">
                Track My Orders
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white">
                About Agronexa
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact & Help
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm text-primary-200">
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

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-primary-200/80">
          <p>© 2026 Agronexa Commerce Pvt. Ltd. All rights reserved.</p>
          <p>Shop • Share • Earn — Built for Indian Farmers & Agri-Traders</p>
        </div>
      </div>
    </footer>
  );
}
