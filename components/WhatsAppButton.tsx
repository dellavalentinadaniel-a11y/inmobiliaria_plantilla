import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';

export const WhatsAppButton: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const phoneNumber = '542994524603'; // Actual client number
  const message = 'Hola! Quisiera realizar una consulta sobre una propiedad.';
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    // Delay button rendering to prioritize initial high-performance mobile viewport paint/JS execution
    const timer = setTimeout(() => {
      setMounted(true);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  if (!mounted) return null;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 md:bottom-24 md:right-8 z-50 flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-emerald-600 to-emerald-500 rounded-full text-white shadow-[0_8px_30px_rgb(16,185,129,0.35)] hover:shadow-[0_8px_30px_rgb(16,185,129,0.5)] transition-all duration-300 hover:scale-105 active:scale-95 group focus:outline-none focus:ring-4 focus:ring-emerald-200"
      aria-label="Contactar por WhatsApp"
    >
      {/* Dynamic Ambient Pulsating Ring for visual priority & premium feel */}
      <span className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping pointer-events-none" style={{ animationDuration: '2.5s' }} />

      {/* Online indicator badge */}
      <span className="absolute top-0 right-1 w-3.5 h-3.5 bg-green-400 border-2 border-white rounded-full shadow-sm z-10" />

      {/* Optimized SVG/Icon wrapper */}
      <div className="relative z-10 flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-300">
        <MessageCircle className="w-7 h-7 fill-white/10" />
      </div>

      {/* Slick premium preview bubble - hidden on mobile, clean hover on desktop */}
      <span className="hidden md:block absolute right-full mr-4 bg-white/95 backdrop-blur-sm text-gray-800 px-3.5 py-2 rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.08)] text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none border border-gray-100">
        ¿Te asesoramos por WhatsApp?
      </span>
    </a>
  );
};

