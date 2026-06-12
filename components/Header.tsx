import React, { useState } from 'react';
import { Menu, X, User, Search, ChevronRight, Mail, Sun, Moon } from 'lucide-react';
import { Logo } from './Logo';
import { useDarkMode } from './DarkModeContext';

interface HeaderProps {
  onNavigateHome: () => void;
  onNavigateLogin: () => void;
  onNavigateBuy: () => void;
  onNavigateRent: () => void;
  onNavigateAbout: () => void;
  onNavigateBlog: () => void;
  onNavigateServices: () => void;
  onNavigateContact: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  onNavigateHome, 
  onNavigateLogin, 
  onNavigateBuy, 
  onNavigateRent, 
  onNavigateAbout,
  onNavigateBlog,
  onNavigateServices,
  onNavigateContact
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800/80 shadow-sm font-sans transition-colors duration-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex items-center cursor-pointer font-sans" onClick={onNavigateHome}>
            <Logo size={52} className="mr-2.5 transition-transform hover:scale-105" />
            <div className="flex flex-col justify-center">
              <span className="text-xl md:text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-none">
                ROOS
              </span>
              <span className="text-[9px] md:text-[10px] font-bold tracking-[0.25em] text-gray-500 dark:text-gray-400 uppercase leading-none mt-1">
                propiedades
              </span>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex space-x-3 lg:space-x-5 xl:space-x-6 items-center text-gray-600 dark:text-gray-300 font-medium text-[10px] lg:text-xs xl:text-sm">
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); onNavigateBuy(); }} 
              className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
            >
              COMPRAR
            </a>
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); onNavigateRent(); }} 
              className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
            >
              ALQUILAR
            </a>
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); onNavigateServices(); }} 
              className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
            >
              SERVICIOS
            </a>
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); onNavigateAbout(); }} 
              className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
            >
              NOSOTROS
            </a>
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); onNavigateBlog(); }}
              className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
            >
              BLOG
            </a>
          </nav>

          {/* Right Icons */}
          <div className="hidden md:flex items-center space-x-3 lg:space-x-4">
            <button 
              onClick={toggleDarkMode}
              className="p-2.5 text-gray-500 dark:text-gray-300 hover:text-blue-800 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all duration-200"
              title={isDarkMode ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              aria-label="Alternar tema"
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={onNavigateContact}
              className="flex items-center text-white bg-blue-900 hover:bg-blue-800 dark:bg-blue-800 dark:hover:bg-blue-700 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-md active:scale-[0.98] gap-1.5"
            >
              <Mail className="w-4 h-4" />
              <span>Contactarse</span>
            </button>
            <button 
              onClick={onNavigateLogin}
              className="flex items-center text-gray-600 dark:text-gray-350 hover:text-blue-700 dark:hover:text-blue-400 font-semibold"
            >
              <User className="w-5 h-5 mr-1" />
              <span className="text-sm">Ingresar</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <button 
              onClick={toggleDarkMode}
              className="p-2 text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Alternar tema"
              aria-label="Alternar tema"
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={onNavigateContact}
              className="p-2 text-blue-900 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors border border-transparent flex items-center justify-center animate-fade-in"
              title="Contacto"
              aria-label="Contacto"
            >
              <Mail className="w-5.5 h-5.5" />
            </button>
            <button 
              onClick={() => setIsMenuOpen(true)} 
              className="text-gray-700 dark:text-gray-300 focus:outline-none p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              aria-label="Abrir menú"
            >
              <Menu className="w-7 h-7" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMenuOpen && (
        <>
          {/* Backdrop blurring the background content */}
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 transition-opacity duration-300"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Sizable Side Drawer */}
          <div className="fixed right-0 top-0 bottom-0 w-4/5 max-w-[320px] bg-white dark:bg-gray-900 z-50 shadow-2xl flex flex-col justify-between overflow-y-auto transform transition-transform duration-300 animate-slide-in-right">
            {/* Drawer Header */}
            <div>
              <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center">
                  <Logo size={36} className="mr-2" />
                  <div className="flex flex-col">
                    <span className="text-lg font-black tracking-tight text-gray-900 dark:text-white leading-none">ROOS</span>
                    <span className="text-[8px] font-bold tracking-[0.2em] text-gray-500 dark:text-gray-405 uppercase leading-none mt-0.5">propiedades</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors focus:outline-none"
                  aria-label="Cerrar menú"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Drawer Links */}
              <nav className="p-4 space-y-1">
                {[
                  { label: 'Comprar', action: onNavigateBuy },
                  { label: 'Alquilar', action: onNavigateRent },
                  { label: 'Servicios', action: onNavigateServices },
                  { label: 'Nosotros', action: onNavigateAbout },
                  { label: 'Blog', action: onNavigateBlog },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => { item.action(); setIsMenuOpen(false); }}
                    className="w-full text-left py-3.5 px-3 flex items-center justify-between text-gray-800 dark:text-gray-300 hover:text-blue-900 dark:hover:text-blue-400 active:bg-gray-50 dark:active:bg-gray-800 rounded-xl transition-all font-semibold text-base border-b border-gray-50 dark:border-gray-800/60 last:border-0"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-5 h-5 text-gray-450 dark:text-gray-550" />
                  </button>
                ))}
              </nav>
            </div>

            {/* Drawer Footer CTA */}
            <div className="p-5 bg-gray-50 dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
              <button 
                onClick={() => { onNavigateLogin(); setIsMenuOpen(false); }}
                className="w-full bg-blue-900 hover:bg-blue-800 dark:bg-blue-800 dark:hover:bg-blue-751 active:scale-[0.98] text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center transition-all shadow-md text-sm gap-2"
              >
                <User className="w-5 h-5" />
                <span>Ingresar a mi cuenta</span>
              </button>
              <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 mt-4 font-mono">
                &copy; 2026 Roos Propiedades
              </p>
            </div>
          </div>
        </>
      )}
    </header>
  );
};