import React from 'react';
import { Home, Building2, Key, Briefcase, Mail } from 'lucide-react';

export type MobileNavView = 'home' | 'buy' | 'rent' | 'servicios' | 'contacto' | string;

interface MobileBottomNavProps {
  currentView: MobileNavView;
  onNavigateHome: () => void;
  onNavigateBuy: () => void;
  onNavigateRent: () => void;
  onNavigateServices: () => void;
  onNavigateContact: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onNavigateHome,
  onNavigateBuy,
  onNavigateRent,
  onNavigateServices,
  onNavigateContact,
}) => {
  const items = [
    { id: 'home', label: 'Inicio', icon: Home, onClick: onNavigateHome },
    { id: 'buy', label: 'Comprar', icon: Building2, onClick: onNavigateBuy },
    { id: 'rent', label: 'Alquilar', icon: Key, onClick: onNavigateRent },
    { id: 'servicios', label: 'Servicios', icon: Briefcase, onClick: onNavigateServices },
    { id: 'contacto', label: 'Contacto', icon: Mail, onClick: onNavigateContact },
  ];

  return (
    <nav
      aria-label="Navegación rápida móvil"
      className="md:hidden fixed bottom-3 left-3 right-3 z-40 pb-safe pointer-events-none"
    >
      <div className="pointer-events-auto max-w-md mx-auto bg-white/92 dark:bg-gray-900/92 backdrop-blur-xl border border-gray-200/80 dark:border-gray-800/90 rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.5)] px-1.5">
        <div className="grid grid-cols-5 items-center h-14">
          {items.map((item) => {
            const isActive = currentView === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center h-12 my-auto rounded-xl w-full transition-all active:scale-95 select-none ${
                  isActive
                    ? 'bg-blue-50/90 dark:bg-blue-950/50 text-blue-900 dark:text-blue-400 font-bold'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 font-medium'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                <span className="text-[10px] leading-none mt-1 tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
