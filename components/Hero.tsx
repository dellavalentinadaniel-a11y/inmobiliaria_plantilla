import React, { useState, useEffect } from 'react';
import { Search, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { FilterState } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface HeroProps {
  onSearch: (filters: Partial<FilterState>) => void;
}

const CAROUSEL_IMAGES = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=80"
];

export const Hero: React.FC<HeroProps> = ({ onSearch }) => {
  const [activeTab, setActiveTab] = useState<'Sale' | 'Rent'>('Sale');
  const [location, setLocation] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 6000); // Cycles every 6 seconds for deep visibility
    return () => clearInterval(interval);
  }, []);

  const handleSearch = () => {
    onSearch({ operation: activeTab, location: location });
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + CAROUSEL_IMAGES.length) % CAROUSEL_IMAGES.length);
  };

  return (
    <div id="home-hero-carousel" className="relative h-[650px] w-full bg-gray-900 flex flex-col justify-center items-center text-white overflow-hidden">
      {/* Background Slideshow with crossfade animations */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.55, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ 
              backgroundImage: `url("${CAROUSEL_IMAGES[currentSlide]}")`,
            }}
          />
        </AnimatePresence>
      </div>

      {/* Shadow overlay and bottom ambient glow gradient */}
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-black/50"></div>

      {/* Carousel Manual Controls (Subtle arrows visible on hover) */}
      <button 
        id="hero-carousel-prev"
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/30 backdrop-blur-sm text-white/70 hover:text-white hover:bg-black/50 active:scale-95 transition-all opacity-0 hover:opacity-100 group-hover:opacity-100 focus:opacity-100 hidden md:flex items-center justify-center cursor-pointer"
        aria-label="Imagen Anterior"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button 
        id="hero-carousel-next"
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/30 backdrop-blur-sm text-white/70 hover:text-white hover:bg-black/50 active:scale-95 transition-all opacity-0 hover:opacity-100 group-hover:opacity-100 focus:opacity-100 hidden md:flex items-center justify-center cursor-pointer"
        aria-label="Imagen Siguiente"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Visual content */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight drop-shadow-md select-none">
          Encontrá la propiedad de tus sueños
        </h1>
        <p className="text-lg md:text-xl mb-10 text-gray-200 drop-shadow-sm max-w-2xl mx-auto select-none font-medium">
          La red inmobiliaria más grande te ayuda a encontrar tu próximo hogar.
        </p>

        {/* Search Box */}
        <div id="hero-search-box" className="bg-white/95 backdrop-blur-sm p-4 rounded-[2rem] shadow-2xl max-w-4xl mx-auto text-gray-800 border border-white/20">
          <div className="flex border-b border-gray-100 mb-4">
            <button 
              id="search-tab-sale"
              className={`flex-1 py-3 font-bold text-base transition-all ${activeTab === 'Sale' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-400 hover:text-gray-700'}`}
              onClick={() => setActiveTab('Sale')}
            >
              Comprar
            </button>
            <button 
              id="search-tab-rent"
              className={`flex-1 py-3 font-bold text-base transition-all ${activeTab === 'Rent' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-400 hover:text-gray-700'}`}
              onClick={() => setActiveTab('Rent')}
            >
              Alquilar
            </button>
          </div>

          <div className="flex flex-col md:flex-row gap-4 p-1">
            <div className="flex-1 relative">
              <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input 
                id="hero-search-location"
                type="text" 
                placeholder="Barrio, Ciudad o Provincia" 
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 rounded-xl border border-transparent focus:bg-white focus:ring-2 focus:ring-red-100 focus:border-red-200 focus:outline-none transition-all font-semibold"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            
            <div className="flex-1 relative">
              <select 
                id="hero-search-type"
                className="w-full px-4 py-3.5 bg-gray-50 rounded-xl border border-transparent focus:bg-white focus:ring-2 focus:ring-red-100 focus:border-red-200 focus:outline-none appearance-none text-gray-500 font-semibold"
              >
                <option value="">Tipo de Propiedad</option>
                <option value="House">Casa</option>
                <option value="Apartment">Departamento</option>
                <option value="Condo">Oficina</option>
                <option value="Land">Terreno</option>
              </select>
            </div>

            <button 
              id="hero-search-button"
              onClick={handleSearch}
              className="bg-red-600 hover:bg-red-700 text-white font-black py-4 px-10 rounded-xl transition-all flex items-center justify-center shadow-lg shadow-red-250 cursor-pointer active:scale-98"
            >
              <Search className="w-5 h-5 mr-2" />
              Buscar
            </button>
          </div>
        </div>
      </div>

      {/* Slide Navigation Dots at the absolute bottom of the Hero frame */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2.5 bg-black/20 backdrop-blur-md px-4 py-2.5 rounded-full">
        {CAROUSEL_IMAGES.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
              currentSlide === index ? 'w-7 bg-red-600' : 'w-2.5 bg-white/50 hover:bg-white/80'
            }`}
            aria-label={`Ir a diapositiva ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

