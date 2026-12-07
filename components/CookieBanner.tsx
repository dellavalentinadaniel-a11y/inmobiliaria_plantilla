import React, { useState, useEffect } from 'react';
import { Cookie, X, ShieldAlert, ArrowRight } from 'lucide-react';
import { BRAND, storageKey } from '../config/brand';

interface CookieBannerProps {
  onNavigateToCookies: () => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({ onNavigateToCookies }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already made a selection
    const consent = localStorage.getItem(storageKey('cookie-consent'));
    if (!consent) {
      // Delay presentation slightly for a smoother entry
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem(storageKey('cookie-consent'), 'all');
    setIsVisible(false);
  };

  const handleDeclineOptional = () => {
    localStorage.setItem(storageKey('cookie-consent'), 'essential');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-[84px] md:bottom-4 left-3 right-3 md:right-auto md:max-w-md z-50 animate-fade-in font-sans">
      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-[0_10px_35px_rgba(0,0,0,0.14)] border border-gray-100 dark:border-gray-800 flex flex-col gap-3.5">
        
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 bg-amber-50 rounded-xl text-amber-600 flex items-center justify-center border border-amber-100">
            <Cookie className="w-5 h-5 animate-pulse" />
          </div>
          <div className="flex-grow">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white">Control de Cookies</h4>
              <button 
                onClick={handleDeclineOptional}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                title="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed dark:text-gray-400">
              Utilizamos cookies propias y de terceros para optimizar el rendimiento del sitio, obtener métricas de tráfico y mejorar tu experiencia integral en <strong>{BRAND.name}</strong>.
            </p>
          </div>
        </div>

        {/* Links */}
        <div className="flex items-center justify-between text-[11px] font-bold text-gray-500 dark:text-gray-400 border-t border-gray-50 pt-3 dark:border-gray-800">
          <div className="flex items-center gap-1.5 text-emerald-600">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Navegación segura SSL</span>
          </div>
          <button 
            onClick={(e) => {
              e.preventDefault();
              onNavigateToCookies();
            }}
            className="text-blue-900 hover:text-blue-700 hover:underline inline-flex items-center gap-0.5"
          >
            Saber más <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2 border-t border-gray-50 pt-3 dark:border-gray-800">
          <button
            onClick={handleDeclineOptional}
            className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-bold py-2.5 px-4 rounded-xl transition-all border border-gray-150 active:scale-[0.98] dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800 dark:hover:bg-gray-800"
          >
            Solo esenciales
          </button>
          <button
            onClick={handleAcceptAll}
            className="flex-1 bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-md active:scale-[0.98]"
          >
            Aceptar todo
          </button>
        </div>

      </div>
    </div>
  );
};
