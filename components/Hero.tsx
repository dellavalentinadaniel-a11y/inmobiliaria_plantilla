import React, { useState, useEffect } from 'react';
import { Search, MapPin, ChevronLeft, ChevronRight, SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import { FilterState } from '../types';
import { NEUQUEN_PLACES, getLocationSuggestions } from '../utils/search';
import { getPublicProperties as getProperties } from '../services/dataService';
import { motion, AnimatePresence } from 'motion/react';

interface HeroProps {
  onSearch: (filters: Partial<FilterState>) => void;
}

const CAROUSEL_SLIDES = [
  {
    base: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
    alt: "Casa moderna con jardín iluminado"
  },
  {
    base: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9",
    alt: "Residencia contemporánea con piscina"
  },
  {
    base: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
    alt: "Living luminoso de diseño"
  },
  {
    base: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f",
    alt: "Cocina moderna integrada"
  },
  {
    base: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750",
    alt: "Arquitectura residencial de categoría"
  }
];

const GEOPRESETS = NEUQUEN_PLACES;

export const Hero: React.FC<HeroProps> = ({ onSearch }) => {
  const [activeTab, setActiveTab] = useState<'Sale' | 'Rent'>('Sale');
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minBeds, setMinBeds] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showMobileExtraFilters, setShowMobileExtraFilters] = useState(false);

  // Geolocation States
  const [useGeo, setUseGeo] = useState(false);
  const [geoLat, setGeoLat] = useState<number>(-38.95156);
  const [geoLng, setGeoLng] = useState<number>(-68.05888);
  const [geoRadius, setGeoRadius] = useState<number>(10);
  const [selectedGeoName, setSelectedGeoName] = useState<string>(NEUQUEN_PLACES[0].name);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoStatusMsg, setGeoStatusMsg] = useState('');

  const handleGetDeviceGeo = () => {
    if (!navigator.geolocation) {
      setGeoStatusMsg('Tu navegador no soporta geolocalización.');
      return;
    }
    setGeoLoading(true);
    setGeoStatusMsg('Obteniendo ubicación del dispositivo...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoLat(position.coords.latitude);
        setGeoLng(position.coords.longitude);
        setGeoLoading(false);
        setSelectedGeoName('Mi ubicación actual');
        setGeoStatusMsg(`¡Ubicación cargada! (${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)})`);
      },
      (error) => {
        setGeoLoading(false);
        setGeoStatusMsg('No pudimos acceder a tu ubicación. Se usará la ubicación manual seleccionada.');
        console.error(error);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 6500);
    return () => clearInterval(interval);
  }, []);

  // Barrios y ciudades del catálogo para sugerir mientras se escribe.
  const [locationOptions, setLocationOptions] = useState<string[]>([]);
  useEffect(() => {
    getProperties().then((data) => setLocationOptions(getLocationSuggestions(data)));
  }, []);

  const handleSearch = () => {
    onSearch({ 
      operation: activeTab, 
      location: useGeo ? `Cerca de ${selectedGeoName}` : location,
      type: propertyType,
      minPrice: minPrice ? Number(minPrice) : 0,
      maxPrice: maxPrice ? Number(maxPrice) : 9999999999,
      minBeds: minBeds ? Number(minBeds) : 0,
      useGeolocation: useGeo,
      geoLat: useGeo ? geoLat : undefined,
      geoLng: useGeo ? geoLng : undefined,
      geoRadius: useGeo ? geoRadius : undefined
    });
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length);
  };

  const activeSlide = CAROUSEL_SLIDES[currentSlide];

  return (
    <div id="home-hero-carousel" className="relative min-h-[590px] md:min-h-[660px] w-full bg-gray-900 flex flex-col justify-center items-center text-white overflow-hidden pt-24 pb-14 md:pt-24 md:pb-10">
      {/* Background Slideshow using responsive srcset img for fast mobile LCP */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.img
            key={currentSlide}
            src={`${activeSlide.base}?auto=format&fit=crop&w=800&q=75`}
            srcSet={`${activeSlide.base}?auto=format&fit=crop&w=640&q=70 640w, ${activeSlide.base}?auto=format&fit=crop&w=1080&q=75 1080w, ${activeSlide.base}?auto=format&fit=crop&w=1600&q=80 1600w`}
            sizes="100vw"
            alt={activeSlide.alt}
            fetchPriority={currentSlide === 0 ? 'high' : 'auto'}
            decoding="async"
            referrerPolicy="no-referrer"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 0.55, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>
      </div>

      {/* Shadow overlay and bottom ambient glow gradient */}
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-gray-900 via-gray-900/45 to-black/55"></div>

      {/* Carousel Manual Controls */}
      <button 
        id="hero-carousel-prev"
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/30 backdrop-blur-sm text-white/70 hover:text-white hover:bg-black/50 active:scale-95 transition-all opacity-0 hover:opacity-100 focus:opacity-100 hidden md:flex items-center justify-center cursor-pointer"
        aria-label="Imagen Anterior"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button 
        id="hero-carousel-next"
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/30 backdrop-blur-sm text-white/70 hover:text-white hover:bg-black/50 active:scale-95 transition-all opacity-0 hover:opacity-100 focus:opacity-100 hidden md:flex items-center justify-center cursor-pointer"
        aria-label="Imagen Siguiente"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Visual content */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        <h1 className="text-3xl sm:text-4xl md:text-6xl font-black mb-3 md:mb-5 tracking-tight drop-shadow-md select-none leading-tight [text-wrap:balance] max-w-4xl mx-auto">
          Encontrá la propiedad de tus sueños
        </h1>
        <p className="text-sm sm:text-base md:text-xl mb-6 md:mb-9 text-gray-200 drop-shadow-sm max-w-2xl mx-auto select-none font-medium">
          La red inmobiliaria más grande te ayuda a encontrar tu próximo hogar.
        </p>

        {/* Search Box */}
        <div id="hero-search-box" className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm p-3.5 sm:p-4 md:p-5 rounded-2xl md:rounded-[2rem] shadow-2xl max-w-4xl mx-auto text-gray-800 dark:text-gray-100 border border-white/20 dark:border-gray-800">
          <div className="flex flex-wrap border-b border-gray-100 dark:border-gray-800 mb-3.5 pb-2 items-center justify-between gap-2">
            <div className="flex space-x-2 sm:space-x-4">
              <button 
                id="search-tab-sale"
                type="button"
                className={`min-h-[44px] px-3 py-2 font-bold text-sm sm:text-base transition-all cursor-pointer ${activeTab === 'Sale' ? 'text-blue-800 dark:text-accent-400 border-b-2 border-accent-600' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'}`}
                onClick={() => { setActiveTab('Sale'); setMinPrice(''); setMaxPrice(''); }}
              >
                Comprar
              </button>
              <button 
                id="search-tab-rent"
                type="button"
                className={`min-h-[44px] px-3 py-2 font-bold text-sm sm:text-base transition-all cursor-pointer ${activeTab === 'Rent' ? 'text-blue-800 dark:text-accent-400 border-b-2 border-accent-600' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'}`}
                onClick={() => { setActiveTab('Rent'); setMinPrice(''); setMaxPrice(''); }}
              >
                Alquilar
              </button>
            </div>

            {/* Geolocation Filter Toggler */}
            <button
              type="button"
              onClick={() => setUseGeo(!useGeo)}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer select-none leading-none whitespace-nowrap ${
                useGeo 
                  ? 'bg-accent-50 text-blue-800 dark:text-accent-400 border border-accent-200 dark:bg-accent-950/30 dark:border-accent-900/50' 
                  : 'bg-gray-100 text-gray-600 border border-gray-200/80 hover:bg-gray-200/70 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Cerca mío: {useGeo ? 'Sí' : 'No'}</span>
            </button>
          </div>

          {useGeo && geoStatusMsg && (
            <div className="text-xs font-semibold text-blue-800 dark:text-accent-400 text-left bg-accent-50/70 dark:bg-accent-950/20 px-3.5 py-2 rounded-xl border border-accent-100 dark:border-accent-900/30 mb-3 animate-fade-in">
              {geoStatusMsg}
            </div>
          )}

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {useGeo ? (
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-accent-50/30 dark:bg-accent-950/10 border border-accent-200/60 dark:border-accent-900/30 rounded-xl items-center text-left animate-fade-in">
                  <div className="sm:col-span-6 relative">
                    <label className="block text-[10px] font-bold text-blue-800 dark:text-accent-400 uppercase tracking-wider leading-none mb-1.5 select-none">Ubicación Origen</label>
                    <select
                      value={selectedGeoName === 'Mi ubicación actual' ? 'current' : GEOPRESETS.findIndex(p => p.name === selectedGeoName)}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'current') {
                          handleGetDeviceGeo();
                        } else {
                          const idx = parseInt(val);
                          const preset = GEOPRESETS[idx];
                          setGeoLat(preset.lat);
                          setGeoLng(preset.lng);
                          setSelectedGeoName(preset.name);
                          setGeoStatusMsg(`Ubicación seleccionada: ${preset.name}`);
                        }
                      }}
                      disabled={geoLoading}
                      className="w-full min-h-[44px] px-3 py-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 text-base md:text-xs font-semibold focus:outline-none cursor-pointer"
                    >
                      <option value="current">Obtener mi ubicación (GPS)</option>
                      {GEOPRESETS.map((p, idx) => (
                        <option key={idx} value={idx}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-6 flex flex-col justify-center">
                    <div className="flex justify-between items-center text-[10px] leading-none mb-2 select-none">
                      <label className="font-bold text-blue-800 dark:text-accent-400 uppercase tracking-wider">Radio de búsqueda</label>
                      <span className="font-extrabold text-blue-900 dark:text-blue-400 tabular-nums">{geoRadius} km</span>
                    </div>
                    <div className="flex items-center gap-2 min-h-[32px]">
                      <span className="text-[10px] text-gray-500 font-semibold dark:text-gray-400">1k</span>
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={geoRadius}
                        onChange={(e) => setGeoRadius(Number(e.target.value))}
                        className="w-full accent-accent-600 bg-gray-200 dark:bg-gray-700 rounded-lg cursor-pointer h-2"
                      />
                      <span className="text-[10px] text-gray-500 font-semibold dark:text-gray-400">100k</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="md:col-span-2 relative">
                  <MapPin className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 w-5 h-5 pointer-events-none" />
                  <input 
                    id="hero-search-location"
                    type="text" 
                    placeholder="Barrio o ciudad (ej: Plottier, Alta Barda)" 
                    className="w-full min-h-[46px] pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200/70 dark:border-gray-700 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-accent-100 focus:border-accent-300 focus:outline-none transition-all font-medium text-base md:text-sm dark:text-white"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    list="hero-locations"
                    autoComplete="off"
                  />
                  <datalist id="hero-locations">
                    {locationOptions.map((loc) => <option key={loc} value={loc} />)}
                  </datalist>
                </div>
              )}
              
              <div className="relative">
                <select 
                  id="hero-search-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full min-h-[46px] px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200/70 dark:border-gray-700 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-accent-100 focus:border-accent-300 focus:outline-none text-gray-700 dark:text-gray-200 font-medium text-base md:text-sm"
                >
                  <option value="" className="dark:bg-gray-900">Tipo de Propiedad</option>
                  <option value="House" className="dark:bg-gray-900">Casa</option>
                  <option value="Apartment" className="dark:bg-gray-900">Departamento</option>
                  <option value="Condo" className="dark:bg-gray-900">Oficina</option>
                  <option value="Land" className="dark:bg-gray-900">Terreno</option>
                </select>
              </div>
            </div>

            {/* Mobile toggle for extra filters */}
            <div className="md:hidden flex justify-between items-center">
              <button
                type="button"
                onClick={() => setShowMobileExtraFilters(!showMobileExtraFilters)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-300 py-1.5 px-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{showMobileExtraFilters ? 'Menos filtros' : 'Más filtros (ambientes, precio)'}</span>
                {showMobileExtraFilters ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className={`grid grid-cols-1 md:grid-cols-4 gap-3`}>
              <div className={`${showMobileExtraFilters ? 'grid' : 'hidden'} md:contents grid-cols-1 sm:grid-cols-3 gap-3`}>
                <div className="relative">
                  <select 
                    id="hero-search-beds"
                    value={minBeds}
                    onChange={(e) => setMinBeds(e.target.value)}
                    className="w-full min-h-[46px] px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200/70 dark:border-gray-700 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-accent-100 focus:border-accent-300 focus:outline-none text-gray-700 dark:text-gray-200 font-medium text-base md:text-sm"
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
                    className="w-full min-h-[46px] px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200/70 dark:border-gray-700 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-accent-100 focus:border-accent-300 focus:outline-none text-gray-700 dark:text-gray-200 font-medium text-base md:text-sm"
                  >
                    <option value="" className="dark:bg-gray-900">Precio Mínimo</option>
                    {activeTab === 'Sale' ? (
                      <>
                        <option value="50000" className="dark:bg-gray-900">US$ 50.000</option>
                        <option value="100000" className="dark:bg-gray-900">US$ 100.000</option>
                        <option value="150000" className="dark:bg-gray-900">US$ 150.000</option>
                        <option value="200000" className="dark:bg-gray-900">US$ 200.000</option>
                        <option value="300000" className="dark:bg-gray-900">US$ 300.000</option>
                      </>
                    ) : (
                      <>
                        <option value="500000" className="dark:bg-gray-900">$ 500.000</option>
                        <option value="800000" className="dark:bg-gray-900">$ 800.000</option>
                        <option value="1000000" className="dark:bg-gray-900">$ 1.000.000</option>
                        <option value="1500000" className="dark:bg-gray-900">$ 1.500.000</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="relative">
                  <select 
                    id="hero-search-max-price"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full min-h-[46px] px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200/70 dark:border-gray-700 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-accent-100 focus:border-accent-300 focus:outline-none text-gray-700 dark:text-gray-200 font-medium text-base md:text-sm"
                  >
                    <option value="" className="dark:bg-gray-900">Precio Máximo</option>
                    {activeTab === 'Sale' ? (
                      <>
                        <option value="100000" className="dark:bg-gray-900">US$ 100.000</option>
                        <option value="150000" className="dark:bg-gray-900">US$ 150.000</option>
                        <option value="200000" className="dark:bg-gray-900">US$ 200.000</option>
                        <option value="300000" className="dark:bg-gray-900">US$ 300.000</option>
                        <option value="500000" className="dark:bg-gray-900">US$ 500.000</option>
                      </>
                    ) : (
                      <>
                        <option value="800000" className="dark:bg-gray-900">$ 800.000</option>
                        <option value="1000000" className="dark:bg-gray-900">$ 1.000.000</option>
                        <option value="1500000" className="dark:bg-gray-900">$ 1.500.000</option>
                        <option value="2000000" className="dark:bg-gray-900">$ 2.000.000</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <button 
                id="hero-search-button"
                type="button"
                onClick={handleSearch}
                className="min-h-[48px] bg-accent-600 hover:bg-accent-700 text-blue-950 font-black py-3 px-6 rounded-xl transition-all flex items-center justify-center shadow-lg cursor-pointer active:scale-[0.98] text-sm w-full"
              >
                <Search className="w-4 h-4 mr-2" />
                Buscar Propiedades
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Slide Navigation Dots */}
      <div className="absolute bottom-3.5 md:bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex items-center space-x-2 bg-black/25 backdrop-blur-md px-3.5 py-2 rounded-full">
        {CAROUSEL_SLIDES.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setCurrentSlide(index)}
            className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
              currentSlide === index ? 'w-7 bg-accent-600' : 'w-2.5 bg-white/50 hover:bg-white/80'
            }`}
            aria-label={`Ir a diapositiva ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

