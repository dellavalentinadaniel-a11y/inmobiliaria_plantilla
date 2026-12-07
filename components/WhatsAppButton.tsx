import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { BRAND } from '../config/brand';

interface WhatsAppButtonProps {
  hideOnMobile?: boolean;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ hideOnMobile = false }) => {
  const [mounted, setMounted] = useState(false);
  const phoneNumber = BRAND.whatsapp;
  const message = 'Hola! Quisiera realizar una consulta sobre una propiedad.';
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    // Delay button rendering to prioritize initial mobile viewport paint
    const timer = setTimeout(() => {
      setMounted(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  if (!mounted) return null;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`${hideOnMobile ? 'hidden md:flex' : 'flex'} fixed bottom-[84px] right-4 md:bottom-8 md:right-8 z-30 items-center justify-center w-12 h-12 md:w-14 md:h-14 bg-gradient-to-tr from-emerald-600 to-emerald-500 rounded-full text-white shadow-[0_8px_24px_rgb(16,185,129,0.35)] hover:shadow-[0_8px_30px_rgb(16,185,129,0.5)] transition-all duration-200 hover:scale-105 active:scale-95 group focus:outline-none focus:ring-4 focus:ring-emerald-200`}
      aria-label="Contactar por WhatsApp"
    >
      <div className="relative z-10 flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-300">
        <MessageCircle className="w-7 h-7 fill-white/10" />
      </div>

      {/* Preview bubble - desktop hover */}
      <span className="hidden md:block absolute right-full mr-4 bg-white/95 backdrop-blur-sm text-gray-800 px-3.5 py-2 rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.08)] text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none border border-gray-100 dark:bg-gray-900/95 dark:text-gray-100 dark:border-gray-800">
        ¿Te asesoramos por WhatsApp?
      </span>
    </a>
  );
};

