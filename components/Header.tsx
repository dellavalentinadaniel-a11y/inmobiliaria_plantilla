import React, { useState } from 'react';
import { Menu, X, User, ChevronRight, Mail, Sun, Moon, ArrowLeft } from 'lucide-react';
import { Logo } from './Logo';
import { useDarkMode } from './DarkModeContext';
import { BRAND } from '../config/brand';

interface HeaderProps {
  currentView?: string;
  canGoBack?: boolean;
  onGoBack?: () => void;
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
  currentView = 'home',
  canGoBack = false,
  onGoBack,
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

  const navItems = [
    { id: 'home', label: 'Inicio', action: onNavigateHome },
    { id: 'buy', label: 'Comprar', action: onNavigateBuy },
    { id: 'rent', label: 'Alquilar', action: onNavigateRent },
    { id: 'servicios', label: 'Servicios', action: onNavigateServices },
    { id: 'about', label: 'Nosotros', action: onNavigateAbout },
    { id: 'blog', label: 'Blog', action: onNavigateBlog },
  ];

  return (
    <>
      <header className="fixed top-3 md:top-4 left-0 right-0 z-50 px-3 sm:px-5 pointer-events-none font-sans">
        <div className="pointer-events-auto max-w-6xl mx-auto h-14 md:h-16 px-2.5 sm:px-4 md:px-5 rounded-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200/80 dark:border-gray-800/90 shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_35px_rgba(0,0,0,0.45)] flex items-center justify-between gap-2 transition-all duration-300">
          
          {/* Left: Integrated Back Button + Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            {canGoBack && onGoBack && (
              <>
                <button
                  type="button"
                  onClick={onGoBack}
                  className="min-w-[40px] min-h-[40px] h-9 md:h-10 px-2.5 sm:px-3.5 rounded-full bg-gray-100/90 dark:bg-gray-800/90 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-gray-700 dark:text-gray-200 hover:text-blue-900 dark:hover:text-blue-400 border border-gray-200/70 dark:border-gray-700/80 flex items-center justify-center gap-1.5 text-xs font-bold transition-all active:scale-95 shrink-0"
                  aria-label="Volver atrás"
                  title="Volver atrás"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span className="hidden min-[380px]:inline">Volver</span>
                </button>
                <span className="h-5 w-px bg-gray-200 dark:bg-gray-800 shrink-0" aria-hidden="true" />
              </>
            )}

            <button
              type="button"
              className="flex items-center cursor-pointer font-sans text-left min-h-[44px] pr-1 min-w-0"
              onClick={onNavigateHome}
              aria-label={`Ir al inicio de ${BRAND.name}`}
            >
              <Logo size={34} className="mr-1.5 sm:mr-2 md:scale-110 transition-transform hover:scale-105 shrink-0" />
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-base sm:text-lg md:text-xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-none">
                  {BRAND.wordmark}
                </span>
                <span className="text-[8px] md:text-[9px] font-bold tracking-[0.22em] text-gray-500 dark:text-gray-400 uppercase leading-none mt-0.5">
                  {BRAND.wordmarkTagline}
                </span>
              </div>
            </button>
          </div>

          {/* Center: Clean Desktop Floating Links */}
          <nav aria-label="Menú principal" className="hidden lg:flex items-center gap-1 text-gray-600 dark:text-gray-300 font-medium text-xs xl:text-sm">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className={`px-3.5 py-2 rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-400 font-bold'
                      : 'hover:bg-gray-100/80 dark:hover:bg-gray-800/80 hover:text-blue-900 dark:hover:text-blue-400'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Compact Tablet Nav (md to lg) */}
          <nav aria-label="Menú rápido" className="hidden md:flex lg:hidden items-center gap-1 text-gray-600 dark:text-gray-300 font-medium text-xs">
            {navItems.slice(1, 5).map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className={`px-2.5 py-1.5 rounded-full transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-400 font-bold'
                      : 'hover:bg-gray-100/80 dark:hover:bg-gray-800/80 hover:text-blue-900 dark:hover:text-blue-400'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Desktop Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button 
              type="button"
              onClick={toggleDarkMode}
              className="w-10 h-10 flex items-center justify-center text-gray-500 dark:text-gray-300 hover:text-blue-800 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-all duration-200"
              title={isDarkMode ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              aria-label="Alternar tema"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>

            <button 
              type="button"
              onClick={onNavigateContact}
              className={`flex items-center px-4 h-10 rounded-full text-xs xl:text-sm font-semibold transition-all shadow-sm active:scale-[0.98] gap-1.5 whitespace-nowrap ${
                currentView === 'contacto'
                  ? 'bg-accent-600 text-blue-950'
                  : 'text-white bg-blue-900 hover:bg-blue-800 dark:bg-blue-800 dark:hover:bg-blue-700'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contacto</span>
            </button>

            <button 
              type="button"
              onClick={onNavigateLogin}
              className={`h-10 px-3 flex items-center justify-center rounded-full font-semibold whitespace-nowrap transition-all ${
                currentView === 'login' || currentView === 'agent-dashboard'
                  ? 'bg-gray-100 dark:bg-gray-800 text-blue-900 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-blue-900 dark:hover:text-blue-400'
              }`}
              title="Ingresar"
              aria-label="Ingresar a mi cuenta"
            >
              <User className="w-4 h-4 xl:mr-1.5" />
              <span className="hidden xl:inline text-xs xl:text-sm">Ingresar</span>
            </button>
          </div>

          {/* Mobile Actions (compact floating pill controls) */}
          <div className="md:hidden flex items-center gap-0.5 shrink-0">
            <button 
              type="button"
              onClick={toggleDarkMode}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors active:scale-95"
              title="Alternar tema"
              aria-label="Alternar tema"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>
            <button 
              type="button"
              onClick={onNavigateLogin}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors active:scale-95"
              title="Ingresar"
              aria-label="Ingresar a mi cuenta"
            >
              <User className="w-4 h-4" />
            </button>
            <button 
              type="button"
              onClick={() => setIsMenuOpen(true)} 
              className="min-w-[42px] min-h-[42px] flex items-center justify-center text-gray-800 dark:text-gray-100 bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors active:scale-95 ml-0.5"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {isMenuOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 transition-opacity duration-200"
            onClick={() => setIsMenuOpen(false)}
          />

          <div className="fixed right-0 top-0 bottom-0 w-[84%] max-w-[320px] bg-white dark:bg-gray-900 z-50 shadow-2xl flex flex-col justify-between overflow-y-auto animate-slide-in-right">
            <div>
              <div className="flex justify-between items-center px-5 py-4 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center">
                  <Logo size={34} className="mr-2" />
                  <div className="flex flex-col">
                    <span className="text-lg font-black tracking-tight text-gray-900 dark:text-white leading-none">{BRAND.wordmark}</span>
                    <span className="text-[8px] font-bold tracking-[0.2em] text-gray-500 dark:text-gray-400 uppercase leading-none mt-0.5">{BRAND.wordmarkTagline}</span>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors dark:text-gray-400"
                  aria-label="Cerrar menú"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {canGoBack && onGoBack && (
                <div className="px-3 pt-3">
                  <button
                    type="button"
                    onClick={() => { onGoBack(); setIsMenuOpen(false); }}
                    className="w-full min-h-[44px] px-4 flex items-center gap-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 font-bold text-sm hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-900 dark:hover:text-blue-400 transition-colors active:scale-[0.98]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver a la pantalla anterior</span>
                  </button>
                </div>
              )}

              <nav className="p-3 space-y-1">
                {[
                  { id: 'home', label: 'Inicio', action: onNavigateHome },
                  { id: 'buy', label: 'Comprar', action: onNavigateBuy },
                  { id: 'rent', label: 'Alquilar', action: onNavigateRent },
                  { id: 'servicios', label: 'Servicios', action: onNavigateServices },
                  { id: 'about', label: 'Nosotros', action: onNavigateAbout },
                  { id: 'blog', label: 'Blog & Novedades', action: onNavigateBlog },
                  { id: 'contacto', label: 'Contacto', action: onNavigateContact },
                ].map((item) => {
                  const isActive = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => { item.action(); setIsMenuOpen(false); }}
                      className={`w-full text-left min-h-[48px] px-4 flex items-center justify-between rounded-xl transition-all font-semibold text-base active:scale-[0.98] ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-400 font-bold'
                          : 'text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className={`w-5 h-5 ${isActive ? 'text-blue-900 dark:text-blue-400' : 'text-gray-400'}`} />
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 pb-safe">
              <button 
                type="button"
                onClick={() => { onNavigateLogin(); setIsMenuOpen(false); }}
                className="w-full min-h-[48px] bg-blue-900 hover:bg-blue-800 active:scale-[0.98] text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center transition-all shadow-md text-sm gap-2"
              >
                <User className="w-5 h-5" />
                <span>Ingresar a mi cuenta</span>
              </button>
              <p className="text-center text-[10px] text-gray-500 dark:text-gray-400 mt-3">
                &copy; 2026 {BRAND.name}
              </p>
            </div>
          </div>
        </>
      )}
    </>
  );
};