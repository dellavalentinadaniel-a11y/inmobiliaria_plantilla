import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDetail } from './components/PropertyDetail';
import { Login } from './components/Login';
import { AgentDashboard } from './components/AgentDashboard';
import { BuyPage } from './components/BuyPage';
import { RentPage } from './components/RentPage';
import { AboutUs } from './components/AboutUs';
import { BlogPage } from './components/BlogPage';
import { Services } from './components/Services';
import { ContactPage } from './components/ContactPage';
import { LegalPages } from './components/LegalPages';
import { WorkWithUs } from './components/WorkWithUs';
import { CookieBanner } from './components/CookieBanner';
import { MortgageCalculator } from './components/MortgageCalculator';
import { Testimonials } from './components/Testimonials';
import { Newsletter } from './components/Newsletter';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Logo } from './components/Logo';
import { MOCK_PROPERTIES } from './services/mockData';
import { getProperties, getBlogPosts } from './services/dataService';
import { Property, FilterState, Development, BlogPost } from './types';
import { MapPin, ArrowRight, Instagram, Facebook, Calendar, User as UserIcon } from 'lucide-react';
import { initFirebase, auth } from './services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { ImageLightbox } from './components/ImageLightbox';
import { CompareWidget } from './components/CompareWidget';

const getDistanceInKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'home' | 'property' | 'login' | 'buy' | 'rent' | 'about' | 'blog' | 'agent-dashboard' | 'servicios' | 'contacto' | 'legal' | 'trabaja'>('home');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [legalSubTab, setLegalSubTab] = useState<'aviso-legal' | 'privacidad' | 'cookies'>('aviso-legal');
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
        setSelectedProperty(property);
        setCurrentView('property');
        window.scrollTo(0, 0);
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
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    initFirebase();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
      if (!user) {
        // If user logged out forcefully, return to home
        setCurrentView('home'); 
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
        
        // Soporte de enlaces directos para propiedades compartidas
        const params = new URLSearchParams(window.location.search);
        const propertyId = params.get('property');
        if (propertyId) {
          const prop = props.find(p => p.id === propertyId);
          if (prop) {
            setSelectedProperty(prop);
            setCurrentView('property');
          }
        }
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
    
    return () => unsubscribe();
  }, []);

  const handlePropertyClick = (property: Property) => {
    setSelectedProperty(property);
    setCurrentView('property');
    window.scrollTo(0, 0);
  };

  const handleDevelopmentClick = (dev: Development) => {
    // Adapter to convert Development to Property for the Detail View
    const adaptedProperty: Property = {
      id: dev.id,
      title: dev.title,
      price: dev.priceFrom,
      currency: dev.currency,
      type: 'Apartment', 
      operation: 'Sale', 
      location: dev.location,
      coordinates: dev.coordinates,
      beds: 0,
      baths: 0,
      sqft: 0,
      imageUrl: dev.imageUrl,
      images: dev.images,
      description: dev.description + `\n\nEntrega estimada: ${dev.deliveryDate}\nUnidades disponibles: ${dev.unitsAvailable}`,
      features: dev.features,
      agent: {
        name: 'Roos Proyectos',
        photo: 'https://picsum.photos/100/100?random=99',
        phone: '+54 11 9999 8888'
      }
    };
    
    setSelectedProperty(adaptedProperty);
    setCurrentView('property');
    window.scrollTo(0, 0);
  }

  const handleBackToHome = () => {
    setSelectedProperty(null);
    setCurrentView('home');
  };
  
  const handleNavigateLogin = () => {
    setCurrentView('login');
    window.scrollTo(0, 0);
  };

  const handleNavigateBuy = () => {
    setCurrentView('buy');
    window.scrollTo(0, 0);
  };

  const handleNavigateRent = () => {
    setCurrentView('rent');
    window.scrollTo(0, 0);
  };

  const handleNavigateAbout = () => {
    setCurrentView('about');
    window.scrollTo(0, 0);
  };

  const handleNavigateBlog = () => {
    setCurrentView('blog');
    window.scrollTo(0, 0);
  };

  const handleNavigateServices = () => {
    setCurrentView('servicios');
    window.scrollTo(0, 0);
  };

  const handleNavigateContact = () => {
    setCurrentView('contacto');
    window.scrollTo(0, 0);
  };

  const handleNavigateTrabaja = () => {
    setCurrentView('trabaja');
    window.scrollTo(0, 0);
  };

  const handleNavigateLegal = (tab: 'aviso-legal' | 'privacidad' | 'cookies') => {
    setLegalSubTab(tab);
    setCurrentView('legal');
    window.scrollTo(0, 0);
  };

  const handleLoginSuccess = () => {
    setCurrentView('agent-dashboard');
    window.scrollTo(0, 0);
  };

  const handleSearch = (filters: Partial<FilterState>) => {
    let result = allProperties;

    if (filters.operation) {
      result = result.filter(p => p.operation === filters.operation);
    }
    
    if (filters.useGeolocation && filters.geoLat !== undefined && filters.geoLng !== undefined && filters.geoRadius !== undefined) {
      const { geoLat, geoLng, geoRadius } = filters;
      result = result.filter(p => {
        if (!p.coordinates) return false;
        const distance = getDistanceInKm(geoLat, geoLng, p.coordinates.lat, p.coordinates.lng);
        return distance <= geoRadius;
      });
    } else if (filters.location && filters.location.trim() !== '') {
      const loc = filters.location.toLowerCase();
      result = result.filter(p => p.location.toLowerCase().includes(loc) || p.title.toLowerCase().includes(loc));
    }

    if (filters.type && filters.type !== '') {
      result = result.filter(p => p.type === filters.type);
    }

    if (filters.minPrice !== undefined && filters.minPrice > 0) {
      result = result.filter(p => p.price >= filters.minPrice!);
    }

    if (filters.maxPrice !== undefined && filters.maxPrice < 9999999999) {
      result = result.filter(p => p.price <= filters.maxPrice!);
    }

    if (filters.minBeds !== undefined && filters.minBeds > 0) {
      result = result.filter(p => p.beds >= filters.minBeds!);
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
    setFilteredProperties(allProperties);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col font-sans text-gray-900 dark:text-gray-100 transition-colors duration-200">
      <Header 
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
            <Hero onSearch={handleSearch} />
            
            <Services />

            <MortgageCalculator />

            {/* Featured Section */}
            <div id="listings" className="container mx-auto px-4 py-16">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8">
                <div>
                  <span className="text-red-600 font-black uppercase tracking-[0.2em] text-xs mb-3 block">Selección Exclusiva</span>
                  <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-tight mb-3">Propiedades Destacadas</h2>
                  <p className="text-gray-500 dark:text-gray-400 text-base max-w-md">Nuestra selección curada de las mejores propiedades del mercado.</p>
                </div>
                
                {/* Visual quick filters */}
                <div className="bg-white dark:bg-gray-900 p-2 rounded-3xl shadow-xl dark:shadow-none border border-gray-100 dark:border-gray-800 flex flex-wrap gap-2">
                  <button 
                    onClick={() => handleSearch({})} 
                    className="px-6 py-3 bg-gray-900 dark:bg-gray-800 text-white dark:text-gray-100 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-black dark:hover:bg-gray-750 transition-all"
                  >
                    Todos
                  </button>
                  <button 
                    onClick={() => handleSearch({ operation: 'Sale' })} 
                    className="px-6 py-3 bg-gray-50 dark:bg-gray-850 text-gray-600 dark:text-gray-400 border border-gray-100 dark:border-gray-800 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-white dark:hover:bg-gray-800 hover:text-red-600 dark:hover:text-red-400 transition-all"
                  >
                    Venta
                  </button>
                  <button 
                    onClick={() => handleSearch({ operation: 'Rent' })} 
                    className="px-6 py-3 bg-gray-50 dark:bg-gray-850 text-gray-600 dark:text-gray-400 border border-gray-100 dark:border-gray-800 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-white dark:hover:bg-gray-800 hover:text-red-600 dark:hover:text-red-400 transition-all"
                  >
                    Alquiler
                  </button>
                </div>
              </div>

              {filteredProperties.length > 0 ? (
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.15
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
                        hidden: { opacity: 0, y: 30, scale: 0.95 },
                        show: { 
                          opacity: 1, 
                          y: 0, 
                          scale: 1,
                          transition: { 
                            type: 'spring', 
                            stiffness: 100, 
                            damping: 15 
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
                <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
                  <MapPin className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No encontramos propiedades</h3>
                  <p className="text-gray-500 dark:text-gray-400">Intenta ajustar tu búsqueda con otros términos.</p>
                  <button onClick={resetFilters} className="mt-4 text-blue-900 dark:text-blue-400 font-bold hover:underline">
                    Ver todo el catálogo
                  </button>
                </div>
              )}

              <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 text-center">
                <button 
                  onClick={handleNavigateBuy}
                  className="inline-flex justify-center items-center text-blue-900 dark:text-blue-400 font-bold hover:text-blue-700 dark:hover:text-blue-300 transition-colors text-sm"
                >
                  Ver catálogo completo en Venta <ArrowRight className="w-4 h-4 ml-2" />
                </button>
                <div className="hidden sm:block w-1.5 h-1.5 bg-gray-300 dark:bg-gray-750 rounded-full"></div>
                <button 
                  onClick={handleNavigateRent}
                  className="inline-flex justify-center items-center text-gray-650 dark:text-gray-400 font-bold hover:text-blue-900 dark:hover:text-blue-400 transition-colors text-sm"
                >
                  Ver opciones en Alquiler <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              </div>
            </div>

            <Testimonials />

            {/* Novedades Section */}
            <section className="py-20 bg-gray-50 dark:bg-gray-950/60 border-t border-gray-100 dark:border-gray-900 transition-colors duration-200">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-end mb-12">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Novedades e Información</h2>
                    <p className="text-gray-500 dark:text-gray-400">Mantenete al tanto del mercado inmobiliario y consejos útiles.</p>
                  </div>
                  <button 
                    onClick={handleNavigateBlog}
                    className="hidden md:flex items-center text-blue-900 dark:text-blue-400 font-bold hover:underline"
                  >
                    Ver todas las noticias <ArrowRight className="w-5 h-5 ml-2" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {blogPosts.slice(0, 3).map(post => (
                    <article key={post.id} className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-lg dark:hover:shadow-none transition-all group flex flex-col h-full">
                      <div className="relative overflow-hidden h-48">
                        <img 
                          src={post.imageUrl} 
                          alt={post.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                          {post.category}
                        </div>
                      </div>
                      <div className="p-6 flex flex-col flex-grow">
                        <div className="flex items-center text-xs text-gray-400 dark:text-gray-500 mb-3 space-x-4">
                          <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {post.date}</span>
                          <span className="flex items-center"><UserIcon className="w-3 h-3 mr-1" /> {post.author}</span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 line-clamp-2 group-hover:text-blue-900 dark:group-hover:text-blue-400 transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-3 mb-6">
                          {post.excerpt}
                        </p>
                        <button 
                          onClick={handleNavigateBlog}
                          className="mt-auto text-blue-900 dark:text-blue-400 font-bold text-sm flex items-center hover:underline"
                        >
                          Leer más <ArrowRight className="w-4 h-4 ml-1" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <Newsletter />
          </>
        )}

        {currentView === 'property' && selectedProperty && (
          <PropertyDetail 
            property={selectedProperty} 
            onBack={handleBackToHome} 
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
          <BuyPage onPropertyClick={handlePropertyClick} />
        )}

        {currentView === 'rent' && (
          <RentPage onPropertyClick={handlePropertyClick} />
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
          <LegalPages initialTab={legalSubTab} key={legalSubTab} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center mb-6">
                <Logo size={45} className="mr-3" />
                <div className="flex flex-col justify-center">
                  <span className="text-xl font-extrabold tracking-tight text-white leading-none font-sans">
                    ROOS
                  </span>
                  <span className="text-[10px] font-bold tracking-[0.25em] text-gray-400 uppercase leading-none mt-1 font-sans">
                    propiedades
                  </span>
                </div>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Somos parte de la red inmobiliaria más grande del país. Comprometidos con brindarte el mejor servicio para encontrar tu lugar en el mundo.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-6">Propiedades</h4>
              <ul className="space-y-3 text-gray-400 text-sm">
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateBuy(); }} className="hover:text-white transition-colors">Casas en Venta</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateRent(); }} className="hover:text-white transition-colors">Departamentos en Alquiler</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6">La Empresa</h4>
              <ul className="space-y-3 text-gray-400 text-sm">
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateAbout(); }} className="hover:text-white transition-colors">Sobre Nosotros</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateBlog(); }} className="hover:text-white transition-colors">Novedades</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateContact(); }} className="hover:text-white transition-colors">Contacto</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavigateTrabaja(); }} className="hover:text-white transition-colors">Trabajá con nosotros</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6">Seguinos</h4>
              <div className="flex space-x-4">
                <a 
                  href="https://www.facebook.com/RoosPropiedades/?ref=NONE_xav_ig_profile_page_web#" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="bg-gray-800 p-2 rounded-full hover:bg-blue-600 transition-colors"
                >
                  <Facebook className="w-5 h-5"/>
                </a>
                <a 
                  href="https://www.instagram.com/roospropiedades/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="bg-gray-800 p-2 rounded-full hover:bg-gradient-to-tr hover:from-amber-500 hover:via-red-500 hover:to-purple-600 transition-all"
                >
                  <Instagram className="w-5 h-5"/>
                </a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
            <p>&copy; 2024 Roos propiedades. Todos los derechos reservados.</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 md:mt-0">
              <a href="#" onClick={(e) => { e.preventDefault(); handleNavigateLegal('aviso-legal'); }} className="hover:text-white transition-colors">Términos y Aviso Legal</a>
              <a href="#" onClick={(e) => { e.preventDefault(); handleNavigateLegal('privacidad'); }} className="hover:text-white transition-colors">Política de Privacidad</a>
              <a href="#" onClick={(e) => { e.preventDefault(); handleNavigateLegal('cookies'); }} className="hover:text-white transition-colors">Política de Cookies</a>
            </div>
          </div>
        </div>
      </footer>

      <WhatsAppButton />
      <CompareWidget />
      <CookieBanner onNavigateToCookies={() => handleNavigateLegal('cookies')} />

      <ImageLightbox
        isOpen={lightbox.isOpen}
        images={lightbox.images}
        initialIndex={lightbox.index}
        title={lightbox.title}
        onClose={() => setLightbox(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default App;