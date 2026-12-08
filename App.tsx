import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { motion } from 'motion/react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PropertyCard } from './components/PropertyCard';
import { Services } from './components/Services';
import { CookieBanner } from './components/CookieBanner';
import { MortgageCalculator } from './components/MortgageCalculator';
import { Testimonials } from './components/Testimonials';
import { Newsletter } from './components/Newsletter';
import { WhatsAppButton } from './components/WhatsAppButton';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Logo } from './components/Logo';
import { getPublicProperties as getProperties, getBlogPosts } from './services/dataService';
import { findByPath, propertyPath } from './utils/propertySeo';
import { pageSeo, viewFromPath } from './utils/siteSeo';
import { usePageSeoHead } from './components/PropertySeoHead';
import { Property, FilterState, BlogPost } from './types';
import { filterProperties, fromFilterState } from './utils/search';
import { MapPin, ArrowRight, Instagram, Facebook, Globe, Calendar, User as UserIcon } from 'lucide-react';
import { initFirebase, auth } from './services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { BRAND } from './config/brand';
import InteractiveBackground from './components/InteractiveBackground';

const PropertyDetail = lazy(() => import('./components/PropertyDetail').then(m => ({ default: m.PropertyDetail })));
const Login = lazy(() => import('./components/Login').then(m => ({ default: m.Login })));
const AgentDashboard = lazy(() => import('./components/AgentDashboard').then(m => ({ default: m.AgentDashboard })));
const BuyPage = lazy(() => import('./components/BuyPage').then(m => ({ default: m.BuyPage })));
const RentPage = lazy(() => import('./components/RentPage').then(m => ({ default: m.RentPage })));
const AboutUs = lazy(() => import('./components/AboutUs').then(m => ({ default: m.AboutUs })));
const BlogPage = lazy(() => import('./components/BlogPage').then(m => ({ default: m.BlogPage })));
const ContactPage = lazy(() => import('./components/ContactPage').then(m => ({ default: m.ContactPage })));
const LegalPages = lazy(() => import('./components/LegalPages').then(m => ({ default: m.LegalPages })));
const WorkWithUs = lazy(() => import('./components/WorkWithUs').then(m => ({ default: m.WorkWithUs })));
const ImageLightbox = lazy(() => import('./components/ImageLightbox').then(m => ({ default: m.ImageLightbox })));
const CompareWidget = lazy(() => import('./components/CompareWidget').then(m => ({ default: m.CompareWidget })));
const ChatAssistantWidget = lazy(() => import('./components/ChatAssistantWidget').then(m => ({ default: m.ChatAssistantWidget })));

type ViewName = 'home' | 'property' | 'login' | 'buy' | 'rent' | 'about' | 'blog' | 'agent-dashboard' | 'servicios' | 'contacto' | 'legal' | 'trabaja';
type LegalTab = 'aviso-legal' | 'privacidad' | 'cookies';

interface HistoryEntry {
  view: ViewName;
  property: Property | null;
  legalSubTab: LegalTab;
}

const PageLoader: React.FC = () => (
  <div className="min-h-[55vh] flex flex-col items-center justify-center px-4 py-16">
    <div className="w-10 h-10 rounded-full border-4 border-gray-200 dark:border-gray-800 border-t-blue-900 dark:border-t-blue-400 animate-spin mb-3" />
    <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
      Cargando...
    </p>
  </div>
);

// Sección que corresponde a la dirección con la que se abrió el sitio (/comprar, /contacto…).
// El panel pide iniciar sesión primero.
const initialRoute = () => {
  const route = typeof window !== 'undefined' ? viewFromPath(window.location.pathname) : undefined;
  const view: ViewName = route ? (route.view === 'agent-dashboard' ? 'login' : route.view) : 'home';
  return { view, legal: route?.legal ?? 'aviso-legal' };
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewName>(() => initialRoute().view);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [legalSubTab, setLegalSubTab] = useState<LegalTab>(() => initialRoute().legal);
  const [historyStack, setHistoryStack] = useState<HistoryEntry[]>([]);
  const currentRouteRef = useRef<HistoryEntry>({
    view: 'home',
    property: null,
    legalSubTab: 'aviso-legal',
  });
  currentRouteRef.current = {
    view: currentView,
    property: selectedProperty,
    legalSubTab,
  };

  const [lightbox, setLightbox] = useState<{
    isOpen: boolean;
    images: string[];
    index: number;
    title: string;
  }>({
    isOpen: false,
    images: [],
    index: 0,
    title: '',
  });

  const navigateTo = (
    nextView: ViewName,
    options?: { property?: Property | null; legalTab?: LegalTab; skipScroll?: boolean }
  ) => {
    const prev = currentRouteRef.current;
    const nextProperty = options?.property !== undefined ? options.property : null;
    const nextLegalTab = options?.legalTab ?? prev.legalSubTab;

    const isSameRoute =
      prev.view === nextView &&
      prev.property?.id === nextProperty?.id &&
      (nextView !== 'legal' || prev.legalSubTab === nextLegalTab);

    if (!isSameRoute) {
      setHistoryStack((stack) => [...stack.slice(-19), prev]);
    }

    setSelectedProperty(nextProperty);
    if (options?.legalTab) {
      setLegalSubTab(options.legalTab);
    }
    setCurrentView(nextView);

    if (!options?.skipScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleGoBack = () => {
    if (historyStack.length > 0) {
      const previous = historyStack[historyStack.length - 1];
      setHistoryStack((stack) => stack.slice(0, -1));
      setCurrentView(previous.view);
      setSelectedProperty(previous.property);
      setLegalSubTab(previous.legalSubTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (currentView !== 'home') {
      setSelectedProperty(null);
      setCurrentView('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handleOpenLightbox = (e: any) => {
      const { images, index, title } = e.detail || {};
      if (images && images.length > 0) {
        setLightbox({
          isOpen: true,
          images,
          index: index || 0,
          title: title || '',
        });
      }
    };

    const handleOpenPropertyDetail = (e: any) => {
      const { property } = e.detail || {};
      if (property) {
        navigateTo('property', { property });
      }
    };

    window.addEventListener('open-lightbox', handleOpenLightbox);
    window.addEventListener('open-property-detail', handleOpenPropertyDetail);
    
    return () => {
      window.removeEventListener('open-lightbox', handleOpenLightbox);
      window.removeEventListener('open-property-detail', handleOpenPropertyDetail);
    };
  }, []);
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  // Filtros del buscador de la portada, que se aplican en Comprar o Alquilar.
  const [searchFilters, setSearchFilters] = useState<Partial<FilterState> | null>(null);
  const [activeQuickFilter, setActiveQuickFilter] = useState<'all' | 'Sale' | 'Rent'>('all');
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    initFirebase();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
      if (!user) {
        // Si se cierra la sesión estando en el panel, vuelve al inicio
        // (sin tocar otras vistas, como una ficha abierta desde un enlace directo).
        setCurrentView((v) => (v === 'agent-dashboard' ? 'home' : v));
      }
    });

    const fetchInitialData = async () => {
      try {
        const [props, posts] = await Promise.all([
          getProperties(),
          getBlogPosts()
        ]);
        setAllProperties(props);
        setFilteredProperties(props);
        setBlogPosts(posts);
        
        // Enlaces directos: /propiedades/<slug> (y el formato viejo ?property=<id>).
        const params = new URLSearchParams(window.location.search);
        const propertyId = params.get('property');
        const prop = findByPath(props, window.location.pathname) || (propertyId ? props.find(p => p.id === propertyId) : undefined);
        if (prop) {
          setSelectedProperty(prop);
          setCurrentView('property');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();

    // Cuando el panel cambia una publicación (o la oculta), la web se actualiza.
    const refresh = async () => {
      const props = await getProperties();
      setAllProperties(props);
      setFilteredProperties(props);
    };
    window.addEventListener('properties-changed', refresh);

    return () => {
      unsubscribe();
      window.removeEventListener('properties-changed', refresh);
    };
  }, []);

  // La barra de direcciones muestra la dirección de la sección o de la publicación abierta.
  useEffect(() => {
    if (loading) return;
    const target = currentView === 'property'
      ? (selectedProperty ? propertyPath(selectedProperty) : '/')
      : pageSeo(currentView, legalSubTab).path;
    if (window.location.pathname !== target || window.location.search) {
      window.history.replaceState(window.history.state, '', target + window.location.hash);
    }
  }, [currentView, selectedProperty, legalSubTab, loading]);

  // Título, descripción, canónica y robots de cada sección (las fichas tienen los suyos).
  usePageSeoHead(currentView, legalSubTab, !loading);

  const handlePropertyClick = (property: Property) => {
    navigateTo('property', { property });
  };

  const handleBackToHome = () => {
    navigateTo('home');
  };
  
  const handleNavigateLogin = () => {
    navigateTo('login');
  };

  const handleNavigateBuy = () => {
    setSearchFilters(null);
    navigateTo('buy');
  };

  const handleNavigateRent = () => {
    setSearchFilters(null);
    navigateTo('rent');
  };

  const handleNavigateAbout = () => {
    navigateTo('about');
  };

  const handleNavigateBlog = () => {
    navigateTo('blog');
  };

  const handleNavigateServices = () => {
    navigateTo('servicios');
  };

  const handleNavigateContact = () => {
    navigateTo('contacto');
  };

  const handleNavigateTrabaja = () => {
    navigateTo('trabaja');
  };

  const handleNavigateLegal = (tab: LegalTab) => {
    navigateTo('legal', { legalTab: tab });
  };

  const handleLoginSuccess = () => {
    navigateTo('agent-dashboard');
  };

  // Buscador de la portada: abre el catálogo completo de venta o alquiler con los filtros aplicados.
  const handleHeroSearch = (filters: Partial<FilterState>) => {
    setSearchFilters({ ...filters });
    navigateTo(filters.operation === 'Rent' ? 'rent' : 'buy');
  };

  const handleSearch = (filters: Partial<FilterState>) => {
    const result = filterProperties(allProperties, fromFilterState(filters));

    if (filters.operation === 'Sale' || filters.operation === 'Rent') {
      setActiveQuickFilter(filters.operation);
    } else {
      setActiveQuickFilter('all');
    }

    setFilteredProperties(result);
    setCurrentView('home');
    
    // Scroll to listings if searching
    const listingsElement = document.getElementById('listings');
    if (listingsElement) {
      listingsElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const resetFilters = () => {
    setActiveQuickFilter('all');
    setFilteredProperties(allProperties);
  };

  const showMobileBottomNav = currentView !== 'property' && currentView !== 'agent-dashboard';
  const canGoBack = currentView !== 'home' || historyStack.length > 0;

  return (
    <div className="relative isolate min-h-screen flex flex-col font-sans text-gray-900 dark:text-gray-100 transition-colors duration-200">
      <InteractiveBackground />
      <Header 
        currentView={currentView}
        canGoBack={canGoBack}
        onGoBack={handleGoBack}
        onNavigateHome={handleBackToHome} 
        onNavigateLogin={handleNavigateLogin} 
        onNavigateBuy={handleNavigateBuy}
        onNavigateRent={handleNavigateRent}
        onNavigateAbout={handleNavigateAbout}
        onNavigateBlog={handleNavigateBlog}
        onNavigateServices={handleNavigateServices}
        onNavigateContact={handleNavigateContact}
      />

      <main className="flex-grow">
        {currentView === 'home' && (
          <>
            <Hero onSearch={handleHeroSearch} />
            
            <Services />

            <MortgageCalculator />

            {/* Featured Section */}
            <div id="listings" className="container mx-auto px-4 py-12 md:py-16">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 md:mb-12 gap-5 md:gap-8">
                <div>
                  <span className="text-blue-800 dark:text-accent-400 font-black uppercase tracking-[0.2em] text-xs mb-2 md:mb-3 block">Selección Exclusiva</span>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-tight mb-2 md:mb-3">Propiedades Destacadas</h2>
                  <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base max-w-md">Nuestra selección curada de las mejores propiedades del mercado.</p>
                </div>
                
                {/* Visual quick filters */}
                <div className="w-full md:w-auto bg-white dark:bg-gray-900 p-1.5 md:p-2 rounded-2xl md:rounded-3xl shadow-md md:shadow-xl dark:shadow-none border border-gray-100 dark:border-gray-800 grid grid-cols-3 md:flex gap-1.5 md:gap-2">
                  <button 
                    type="button"
                    onClick={() => handleSearch({})} 
                    className={`min-h-[44px] px-3 md:px-6 py-2.5 rounded-xl md:rounded-2xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 ${
                      activeQuickFilter === 'all'
                        ? 'bg-gray-900 dark:bg-gray-800 text-white dark:text-gray-100 shadow-sm'
                        : 'bg-gray-50 dark:bg-gray-850 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    Todos
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleSearch({ operation: 'Sale' })} 
                    className={`min-h-[44px] px-3 md:px-6 py-2.5 rounded-xl md:rounded-2xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 ${
                      activeQuickFilter === 'Sale'
                        ? 'bg-blue-900 text-white shadow-sm'
                        : 'bg-gray-50 dark:bg-gray-850 text-gray-600 dark:text-gray-400 hover:text-accent-400 dark:hover:text-accent-400'
                    }`}
                  >
                    Venta
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleSearch({ operation: 'Rent' })} 
                    className={`min-h-[44px] px-3 md:px-6 py-2.5 rounded-xl md:rounded-2xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 ${
                      activeQuickFilter === 'Rent'
                        ? 'bg-blue-900 text-white shadow-sm'
                        : 'bg-gray-50 dark:bg-gray-850 text-gray-600 dark:text-gray-400 hover:text-accent-400 dark:hover:text-accent-400'
                    }`}
                  >
                    Alquiler
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 animate-pulse">
                      <div className="h-52 sm:h-64 bg-gray-200 dark:bg-gray-800" />
                      <div className="p-5 space-y-3">
                        <div className="h-5 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
                        <div className="h-4 bg-gray-100 dark:bg-gray-850 rounded w-1/2" />
                        <div className="h-10 bg-gray-100 dark:bg-gray-850 rounded-xl mt-4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredProperties.length > 0 ? (
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.08
                      }
                    }
                  }}
                  initial="hidden"
                  animate="show"
                >
                  {filteredProperties.slice(0, 3).map(property => (
                    <motion.div
                      key={property.id}
                      variants={{
                        hidden: { opacity: 0, y: 20, scale: 0.97 },
                        show: { 
                          opacity: 1, 
                          y: 0, 
                          scale: 1,
                          transition: { 
                            type: 'spring', 
                            stiffness: 140, 
                            damping: 18 
                          } 
                        }
                      }}
                    >
                      <PropertyCard 
                        property={property} 
                        onClick={handlePropertyClick} 
                      />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <div className="text-center py-16 md:py-20 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 px-4">
                  <MapPin className="w-14 h-14 md:w-16 md:h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No encontramos propiedades</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base">Intenta ajustar tu búsqueda con otros términos.</p>
                  <button onClick={resetFilters} className="mt-4 min-h-[44px] px-4 text-blue-900 dark:text-blue-400 font-bold hover:underline">
                    Ver todo el catálogo
                  </button>
                </div>
              )}

              <div className="mt-8 md:mt-12 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-center">
                <button 
                  type="button"
                  onClick={handleNavigateBuy}
                  className="min-h-[44px] px-4 inline-flex justify-center items-center text-blue-900 dark:text-blue-400 font-bold hover:text-blue-700 dark:hover:text-blue-300 transition-colors text-sm"
                >
                  Ver catálogo completo en Venta <ArrowRight className="w-4 h-4 ml-2" />
                </button>
                <div className="hidden sm:block w-1.5 h-1.5 bg-gray-300 dark:bg-gray-750 rounded-full"></div>
                <button 
                  type="button"
                  onClick={handleNavigateRent}
                  className="min-h-[44px] px-4 inline-flex justify-center items-center text-gray-600 dark:text-gray-400 font-bold hover:text-blue-900 dark:hover:text-blue-400 transition-colors text-sm"
                >
                  Ver opciones en Alquiler <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              </div>
            </div>

            <Testimonials />

            {/* Novedades Section */}
            <section className="py-12 md:py-20 border-t border-gray-100 dark:border-gray-900 transition-colors duration-200">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-end mb-8 md:mb-12">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">Novedades e Información</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base">Mantenete al tanto del mercado inmobiliario y consejos útiles.</p>
                  </div>
                  <button 
                    type="button"
                    onClick={handleNavigateBlog}
                    className="hidden md:flex items-center text-blue-900 dark:text-blue-400 font-bold hover:underline"
                  >
                    Ver todas las noticias <ArrowRight className="w-5 h-5 ml-2" />
                  </button>
                </div>

                <div className="flex md:grid md:grid-cols-3 gap-5 md:gap-8 overflow-x-auto md:overflow-visible snap-x snap-mandatory scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0 pb-2 md:pb-0">
                  {blogPosts.slice(0, 3).map(post => (
                    <article key={post.id} className="min-w-[82vw] sm:min-w-[58vw] md:min-w-0 snap-center bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-lg dark:hover:shadow-none transition-all group flex flex-col h-full">
                      <div className="relative overflow-hidden h-44 sm:h-48">
                        <img 
                          src={post.imageUrl} 
                          alt={post.title} 
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 md:top-4 md:left-4 bg-accent-600 text-blue-950 text-xs font-bold px-3 py-1 rounded-full">
                          {post.category}
                        </div>
                      </div>
                      <div className="p-5 md:p-6 flex flex-col flex-grow">
                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-2.5 md:mb-3 space-x-4">
                          <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {post.date}</span>
                          <span className="flex items-center"><UserIcon className="w-3 h-3 mr-1" /> {post.author}</span>
                        </div>
                        <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-2.5 md:mb-3 line-clamp-2 group-hover:text-blue-900 dark:group-hover:text-blue-400 transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-3 mb-5 md:mb-6">
                          {post.excerpt}
                        </p>
                        <button 
                          type="button"
                          onClick={handleNavigateBlog}
                          className="mt-auto min-h-[40px] text-blue-900 dark:text-blue-400 font-bold text-sm flex items-center hover:underline"
                        >
                          Leer más <ArrowRight className="w-4 h-4 ml-1" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="mt-6 md:hidden text-center">
                  <button 
                    type="button"
                    onClick={handleNavigateBlog}
                    className="min-h-[44px] px-4 inline-flex items-center text-blue-900 dark:text-blue-400 font-bold text-sm hover:underline"
                  >
                    Ver todas las noticias <ArrowRight className="w-4 h-4 ml-1.5" />
                  </button>
                </div>
              </div>
            </section>

            <Newsletter />
          </>
        )}

        {currentView !== 'home' && (
          <div className="pt-20 md:pt-24">
            <Suspense fallback={<PageLoader />}>
              {currentView === 'property' && selectedProperty && (
                <PropertyDetail 
                  property={selectedProperty} 
                  onBack={handleGoBack} 
                  onPropertyClick={handlePropertyClick}
                />
              )}

            {currentView === 'servicios' && (
              <Services isFullPage={true} />
            )}

            {currentView === 'login' && (
              <Login onLoginSuccess={handleLoginSuccess} />
            )}

            {currentView === 'agent-dashboard' && (
              <AgentDashboard />
            )}

            {currentView === 'buy' && (
              <BuyPage key={JSON.stringify(searchFilters)} onPropertyClick={handlePropertyClick} initialFilters={searchFilters} />
            )}

            {currentView === 'rent' && (
              <RentPage key={JSON.stringify(searchFilters)} onPropertyClick={handlePropertyClick} initialFilters={searchFilters} />
            )}

            {currentView === 'about' && (
              <AboutUs />
            )}

            {currentView === 'blog' && (
              <BlogPage />
            )}

            {currentView === 'contacto' && (
              <ContactPage />
            )}

            {currentView === 'trabaja' && (
              <WorkWithUs />
            )}

            {currentView === 'legal' && (
              <LegalPages initialTab={legalSubTab} onTabChange={setLegalSubTab} />
            )}
            </Suspense>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className={`bg-gray-900 text-white pt-12 md:pt-16 ${showMobileBottomNav ? 'pb-24 md:pb-8' : 'pb-10 md:pb-8'}`}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10 md:mb-12">
            <div>
              <div className="flex items-center mb-5 md:mb-6">
                <Logo size={45} className="mr-3" />
                <div className="flex flex-col justify-center">
                  <span className="text-xl font-extrabold tracking-tight text-white leading-none font-sans">
                    {BRAND.wordmark}
                  </span>
                  <span className="text-[10px] font-bold tracking-[0.25em] text-gray-400 uppercase leading-none mt-1 font-sans">
                    {BRAND.wordmarkTagline}
                  </span>
                </div>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Somos parte de la red inmobiliaria más grande del país. Comprometidos con brindarte el mejor servicio para encontrar tu lugar en el mundo.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-4 md:mb-6">Propiedades</h4>
              <ul className="space-y-3 text-gray-400 text-sm">
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateBuy(); }} className="inline-block py-1 hover:text-white transition-colors">Casas en Venta</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateRent(); }} className="inline-block py-1 hover:text-white transition-colors">Departamentos en Alquiler</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-4 md:mb-6">La Empresa</h4>
              <ul className="space-y-3 text-gray-400 text-sm">
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateAbout(); }} className="inline-block py-1 hover:text-white transition-colors">Sobre Nosotros</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateBlog(); }} className="inline-block py-1 hover:text-white transition-colors">Novedades</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateContact(); }} className="inline-block py-1 hover:text-white transition-colors">Contacto</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateTrabaja(); }} className="inline-block py-1 hover:text-white transition-colors">Trabajá con nosotros</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-4 md:mb-6">Seguinos</h4>
              <div className="flex space-x-3">
                {BRAND.social.facebook && (
                <a 
                  href={BRAND.social.facebook} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label={`Facebook de ${BRAND.name}`}
                  className="bg-gray-800 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-blue-600 transition-colors"
                >
                  <Facebook className="w-5 h-5"/>
                </a>
                )}
                {BRAND.social.instagram && (
                <a 
                  href={BRAND.social.instagram} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label={`Instagram de ${BRAND.name}`}
                  className="bg-gray-800 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-gradient-to-tr hover:from-amber-500 hover:via-accent-500 hover:to-purple-600 transition-all"
                >
                  <Instagram className="w-5 h-5"/>
                </a>
                )}
                <a
                  href={`https://${BRAND.domain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Sitio web de ${BRAND.name}`}
                  className="bg-gray-800 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-blue-600 transition-colors"
                >
                  <Globe className="w-5 h-5"/>
                </a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-6 md:pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>&copy; 2026 {BRAND.name}. Todos los derechos reservados.</p>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-4 md:mt-0">
              <a href="#" onClick={(e) => { e.preventDefault(); handleNavigateLegal('aviso-legal'); }} className="py-1 hover:text-white transition-colors">Términos y Aviso Legal</a>
              <a href="#" onClick={(e) => { e.preventDefault(); handleNavigateLegal('privacidad'); }} className="py-1 hover:text-white transition-colors">Política de Privacidad</a>
              <a href="#" onClick={(e) => { e.preventDefault(); handleNavigateLegal('cookies'); }} className="py-1 hover:text-white transition-colors">Política de Cookies</a>
            </div>
          </div>
        </div>
      </footer>

      <WhatsAppButton hideOnMobile={currentView === 'property'} />

      {currentView !== 'agent-dashboard' && (
        <Suspense fallback={null}>
          <ChatAssistantWidget
            properties={allProperties}
            contextProperty={currentView === 'property' ? selectedProperty : null}
            onOpenProperty={handlePropertyClick}
            whatsappHiddenOnMobile={currentView === 'property'}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <CompareWidget />
      </Suspense>

      <CookieBanner onNavigateToCookies={() => handleNavigateLegal('cookies')} />

      {showMobileBottomNav && (
        <MobileBottomNav
          currentView={currentView}
          onNavigateHome={handleBackToHome}
          onNavigateBuy={handleNavigateBuy}
          onNavigateRent={handleNavigateRent}
          onNavigateServices={handleNavigateServices}
          onNavigateContact={handleNavigateContact}
        />
      )}

      {lightbox.isOpen && (
        <Suspense fallback={null}>
          <ImageLightbox
            isOpen={lightbox.isOpen}
            images={lightbox.images}
            initialIndex={lightbox.index}
            title={lightbox.title}
            onClose={() => setLightbox(prev => ({ ...prev, isOpen: false }))}
          />
        </Suspense>
      )}
    </div>
  );
};

export default App;