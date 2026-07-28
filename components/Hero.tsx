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

const GEOPRESETS = [
  { name: 'Sede Central (Neuquén)', lat: -38.95156, lng: -68.05888 },
  { name: 'Área Centro (Neuquén)', lat: -38.95116, lng: -68.05948 },
  { name: 'Palermo Hollywood (CABA)', lat: -34.586200, lng: -58.432600 },
  { name: 'Nordelta (Tigre)', lat: -34.422300, lng: -58.628800 },
  { name: 'Cipolletti (Río Negro)', lat: -38.937748, lng: -67.994461 },
  { name: 'Plottier (Neuquén)', lat: -38.9482, lng: -68.2299 }
];

export const Hero: React.FC<HeroProps> = ({ onSearch }) => {
  const [activeTab, setActiveTab] = useState<'Sale' | 'Rent'>('Sale');
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minBeds, setMinBeds] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);

  // Geolocation States
  const [useGeo, setUseGeo] = useState(false);
  const [geoLat, setGeoLat] = useState<number>(-38.95156);
  const [geoLng, setGeoLng] = useState<number>(-68.05888);
  const [geoRadius, setGeoRadius] = useState<number>(10);
  const [selectedGeoName, setSelectedGeoName] = useState<string>('Sede Central (Neuquén)');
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
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 6000); // Cycles every 6 seconds for deep visibility
    return () => clearInterval(interval);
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
          <div className="flex border-b border-gray-100 dark:border-gray-800 mb-4 pb-2 items-center justify-between">
            <div className="flex space-x-4">
              <button 
                id="search-tab-sale"
                type="button"
                className={`py-3 font-bold text-base transition-all cursor-pointer ${activeTab === 'Sale' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                onClick={() => setActiveTab('Sale')}
              >
                Comprar
              </button>
              <button 
                id="search-tab-rent"
                type="button"
                className={`py-3 font-bold text-base transition-all cursor-pointer ${activeTab === 'Rent' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                onClick={() => setActiveTab('Rent')}
              >
                Alquilar
              </button>
            </div>

            {/* Geolocation Filter Toggler */}
            <button
              type="button"
              onClick={() => setUseGeo(!useGeo)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer select-none leading-none ${
                useGeo 
                  ? 'bg-red-50 text-red-600 border border-red-200 dark:bg-red-950/20 dark:border-red-900/50' 
                  : 'bg-gray-50 text-gray-500 border border-gray-150/80 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-300 hover:dark:bg-gray-750'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              🛰️ Geolocalización: {useGeo ? 'Activa' : 'Inactiva'}
            </button>
          </div>

          {useGeo && geoStatusMsg && (
            <div className="text-[10px] sm:text-xs font-bold text-red-650 dark:text-red-405 text-left bg-red-50/50 dark:bg-red-950/20 px-4 py-2 rounded-xl border border-red-100/50 dark:border-red-900/30 mb-3 animate-fade-in flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping shrink-0" />
              {geoStatusMsg}
            </div>
          )}

          <div className="flex flex-col gap-4 p-1">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {useGeo ? (
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-red-50/20 dark:bg-red-950/10 border border-red-150/50 dark:border-red-900/30 rounded-xl items-center text-left animate-fade-in">
                  <div className="sm:col-span-5 relative">
                    <label className="block text-[9px] font-black text-red-600 uppercase tracking-widest leading-none mb-1.5 select-none">Ubicación Origen</label>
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
                      className="w-full px-2 py-2 bg-white dark:bg-gray-850 rounded-lg border border-gray-250 text-gray-750 dark:text-gray-200 text-xs font-bold focus:outline-none cursor-pointer"
                    >
                      <option value="current">📍 Obtener mi ubicación (GPS)</option>
                      {GEOPRESETS.map((p, idx) => (
                        <option key={idx} value={idx}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-4 flex flex-col justify-center">
                    <div className="flex justify-between items-center text-[9px] leading-none mb-1.5 select-none">
                      <label className="font-black text-red-600 uppercase tracking-widest">Radio de búsqueda</label>
                      <span className="font-black text-blue-900 dark:text-blue-400">{geoRadius} km</span>
                    </div>
                    <div className="flex items-center gap-1.5 h-6">
                      <span className="text-[9px] text-gray-400 font-bold">1k</span>
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={geoRadius}
                        onChange={(e) => setGeoRadius(Number(e.target.value))}
                        className="w-full accent-red-600 bg-gray-200 dark:bg-gray-750 rounded-lg appearance-none cursor-pointer h-1.5"
                      />
                      <span className="text-[9px] text-gray-400 font-bold">100k</span>
                    </div>
                  </div>

                  <div className="sm:col-span-3 text-[10px] text-gray-500 dark:text-gray-400 border-t sm:border-t-0 sm:border-l border-gray-150/80 dark:border-gray-805/50 pt-2 sm:pt-0 sm:pl-3 flex flex-col">
                    <span className="font-extrabold text-gray-750 dark:text-gray-300 select-none">Coordenadas:</span>
                    <span className="font-mono text-[9px] mt-0.5 text-blue-900 dark:text-blue-400 font-bold truncate select-all">{geoLat.toFixed(4)}, {geoLng.toFixed(4)}</span>
                  </div>
                </div>
              ) : (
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
              )}
              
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

