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
  const [propertyType, setPropertyType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minBeds, setMinBeds] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 6000); // Cycles every 6 seconds for deep visibility
    return () => clearInterval(interval);
  }, []);

  const handleSearch = () => {
    onSearch({ 
      operation: activeTab, 
      location: location,
      type: propertyType,
      minPrice: minPrice ? Number(minPrice) : 0,
      maxPrice: maxPrice ? Number(maxPrice) : 9999999999,
      minBeds: minBeds ? Number(minBeds) : 0
    });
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
        <div id="hero-search-box" className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm p-4 rounded-[2rem] shadow-2xl max-w-4xl mx-auto text-gray-800 dark:text-gray-100 border border-white/20 dark:border-gray-800">
          <div className="flex border-b border-gray-100 dark:border-gray-800 mb-4">
            <button 
              id="search-tab-sale"
              className={`flex-1 py-3 font-bold text-base transition-all ${activeTab === 'Sale' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
              onClick={() => setActiveTab('Sale')}
            >
              Comprar
            </button>
            <button 
              id="search-tab-rent"
              className={`flex-1 py-3 font-bold text-base transition-all ${activeTab === 'Rent' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
              onClick={() => setActiveTab('Rent')}
            >
              Alquilar
            </button>
          </div>

          <div className="flex flex-col gap-4 p-1">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 relative">
                <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
                <input 
                  id="hero-search-location"
                  type="text" 
                  placeholder="Barrio, Ciudad o Provincia" 
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 dark:bg-gray-850 rounded-xl border border-transparent focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-red-100 focus:border-red-200 focus:outline-none transition-all font-semibold text-sm dark:text-white"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              
              <div className="relative">
                <select 
                  id="hero-search-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-4 py-3.5 bg-gray-50 dark:bg-gray-850 rounded-xl border border-transparent focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-red-100 focus:border-red-200 focus:outline-none appearance-none text-gray-500 dark:text-gray-300 font-semibold text-sm"
                >
                  <option value="" className="dark:bg-gray-900">Tipo de Propiedad</option>
                  <option value="House" className="dark:bg-gray-900">Casa</option>
                  <option value="Apartment" className="dark:bg-gray-900">Departamento</option>
                  <option value="Condo" className="dark:bg-gray-900">Oficina</option>
                  <option value="Land" className="dark:bg-gray-900">Terreno</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <select 
                  id="hero-search-beds"
                  value={minBeds}
                  onChange={(e) => setMinBeds(e.target.value)}
                  className="w-full px-4 py-3.5 bg-gray-50 dark:bg-gray-850 rounded-xl border border-transparent focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-red-100 focus:border-red-200 focus:outline-none appearance-none text-gray-500 dark:text-gray-300 font-semibold text-sm"
                >
                  <option value="" className="dark:bg-gray-900">Habitaciones</option>
                  <option value="1" className="dark:bg-gray-900">1+ Habitaciones</option>
                  <option value="2" className="dark:bg-gray-900">2+ Habitaciones</option>
                  <option value="3" className="dark:bg-gray-900">3+ Habitaciones</option>
                  <option value="4" className="dark:bg-gray-900">4+ Habitaciones</option>
                  <option value="5" className="dark:bg-gray-900">5+ Habitaciones</option>
                </select>
              </div>

              <div className="relative">
                <select 
                  id="hero-search-min-price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-4 py-3.5 bg-gray-50 dark:bg-gray-850 rounded-xl border border-transparent focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-red-100 focus:border-red-200 focus:outline-none appearance-none text-gray-500 dark:text-gray-300 font-semibold text-sm"
                >
                  <option value="" className="dark:bg-gray-900">Precio Mínimo</option>
                  {activeTab === 'Sale' ? (
                    <>
                      <option value="50000000" className="dark:bg-gray-900">$50.000.000</option>
                      <option value="100000000" className="dark:bg-gray-900">$100.000.000</option>
                      <option value="150000000" className="dark:bg-gray-900">$150.000.000</option>
                      <option value="200000000" className="dark:bg-gray-900">$200.000.000</option>
                      <option value="300000000" className="dark:bg-gray-900">$300.000.000</option>
                    </>
                  ) : (
                    <>
                      <option value="100000" className="dark:bg-gray-900">$100.000</option>
                      <option value="300000" className="dark:bg-gray-900">$300.000</option>
                      <option value="500000" className="dark:bg-gray-900">$500.000</option>
                      <option value="800000" className="dark:bg-gray-900">$800.000</option>
                      <option value="1200000" className="dark:bg-gray-900">$1.200.000</option>
                    </>
                  )}
                </select>
              </div>

              <div className="relative">
                <select 
                  id="hero-search-max-price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-4 py-3.5 bg-gray-50 dark:bg-gray-850 rounded-xl border border-transparent focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-red-100 focus:border-red-200 focus:outline-none appearance-none text-gray-500 dark:text-gray-300 font-semibold text-sm"
                >
                  <option value="" className="dark:bg-gray-900">Precio Máximo</option>
                  {activeTab === 'Sale' ? (
                    <>
                      <option value="100000000" className="dark:bg-gray-900">$100.000.000</option>
                      <option value="150000000" className="dark:bg-gray-900">$150.000.000</option>
                      <option value="200000000" className="dark:bg-gray-900">$200.000.000</option>
                      <option value="300000000" className="dark:bg-gray-900">$300.000.000</option>
                      <option value="500000000" className="dark:bg-gray-900">$500.000.000</option>
                      <option value="1000000000" className="dark:bg-gray-900">+$1.000.000.000</option>
                    </>
                  ) : (
                    <>
                      <option value="300000" className="dark:bg-gray-900">$300.000</option>
                      <option value="500000" className="dark:bg-gray-900">$500.000</option>
                      <option value="800000" className="dark:bg-gray-900">$800.000</option>
                      <option value="1200000" className="dark:bg-gray-900">$1.200.000</option>
                      <option value="2000000" className="dark:bg-gray-900">+$2.000.000</option>
                    </>
                  )}
                </select>
              </div>

              <button 
                id="hero-search-button"
                onClick={handleSearch}
                className="bg-red-600 hover:bg-red-700 text-white font-black py-3.5 px-6 rounded-xl transition-all flex items-center justify-center shadow-lg shadow-red-250 cursor-pointer active:scale-98 text-sm w-full"
              >
                <Search className="w-4 h-4 mr-2" />
                Buscar
              </button>
            </div>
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

