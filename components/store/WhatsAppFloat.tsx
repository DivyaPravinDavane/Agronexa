'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export function WhatsAppFloat() {
  return (
    <motion.a
      href="https://wa.me/919823456789?text=Namaste%20Agronexa!%20I%20need%20help%20with%20products%20or%20the%20agent%20program."
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Agronexa on WhatsApp"
      whileTap={{ scale: 0.94 }}
      className="fixed bottom-above-nav md:bottom-5 right-4 z-30 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1EB957] text-white w-[52px] h-[52px] sm:w-auto sm:px-4 sm:h-12 shadow-soft-lg font-semibold text-sm transition-colors"
    >
      <MessageCircle className="w-6 h-6 sm:w-5 sm:h-5 fill-white/15 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Help</span>
    </motion.a>
  );
}
