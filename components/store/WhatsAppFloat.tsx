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
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      className="fixed bottom-5 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1EB957] text-white px-4 py-3 shadow-lg font-semibold text-sm"
    >
      <MessageCircle className="w-5 h-5 fill-white/15" />
      <span className="hidden sm:inline">WhatsApp Help</span>
    </motion.a>
  );
}
