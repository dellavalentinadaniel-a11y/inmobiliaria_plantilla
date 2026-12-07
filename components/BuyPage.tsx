import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { PropertyCard } from './PropertyCard';
import { getProperties } from '../services/dataService';
import { Property, FilterState } from '../types';
import { filterProperties, fromFilterState, getLocationSuggestions } from '../utils/search';
import { Search, MapPin, Filter, X, ChevronDown, ChevronUp, Bed, Bath, Move, Map as MapIcon, List as ListIcon, Building2 } from 'lucide-react';
import { Pagination } from './Pagination';
import { PropertyHeatMap } from './PropertyHeatMap';

interface BuyPageProps {
  onPropertyClick: (property: Property) => void;
  /** Filtros que llegan desde el buscador de la portada. */
  initialFilters?: Partial<FilterState> | null;
}

export const BuyPage: React.FC<BuyPageProps> = ({ onPropertyClick, initialFilters }) => {
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    setCurrentPage(1);
  }, [properties]);

  useEffect(() => {
    const fetchProps = async () => {
      try {
        const data = await getProperties();
        const saleProps = data.filter(p => p.operation === 'Sale' && p.status === 'available');
        setAllProperties(saleProps);
        if (initialFilters) {
          const search = fromFilterState(initialFilters);
          setLocation(initialFilters.useGeolocation ? '' : initialFilters.location || '');
          setType(initialFilters.type || '');
          setMaxPrice(search.maxPrice ? String(search.maxPrice) : '');
          setMinPrice(search.minPrice ? String(search.minPrice) : '');
          setBeds(search.minBeds ? String(search.minBeds) : '');
          setGeo(search.geo ? { ...search.geo, label: (initialFilters.location || '').replace(/^Cerca de /, '') } : null);
          setProperties(filterProperties(saleProps, search));
        } else {
          setProperties(saleProps);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProps();
  }, []);

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  // Filter states
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [geo, setGeo] = useState<{ lat: number; lng: number; radiusKm: number; label: string } | null>(null);
  
  // Advanced filters
  const [beds, setBeds] = useState('');
  const [baths, setBaths] = useState('');
  const [minSqft, setMinSqft] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const handleFilter = () => {
    setProperties(
      filterProperties(allProperties, {
        location,
        type,
        minPrice: parseInt(minPrice) || undefined,
        maxPrice: parseInt(maxPrice) || undefined,
        minBeds: parseInt(beds) || undefined,
        minBaths: parseInt(baths) || undefined,
        minSqft: parseInt(minSqft) || undefined,
        geo,
      })
    );
  };

  // Al escribir una ubicación nueva se deja de buscar "cerca de".
  const handleLocationChange = (value: string) => {
    setLocation(value);
    if (geo) setGeo(null);
  };

  const locationSuggestions = getLocationSuggestions(allProperties);

  const clearFilters = () => {
    setLocation('');
    setType('');
    setMaxPrice('');
    setMinPrice('');
    setGeo(null);
    setBeds('');
    setBaths('');
    setMinSqft('');
    setProperties(allProperties);
  };

  const hasActiveFilters = location || type || maxPrice || minPrice || beds || baths || minSqft || geo;

  return (
    <div className="min-h-screen bg-gray-50 animate-fade-in flex flex-col dark:bg-gray-950">
      {/* Premium Hero Banner Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-slate-900 to-blue-900 text-white py-12 md:py-24">
        {/* Background Image / Overlay pattern */}
        <div className="absolute inset-0 opacity-15 mix-blend-overlay">
          <img 
            src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1080&q=75" 
            alt="Modern luxury house"
            className="w-full h-full object-cover"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/25 text-blue-100 border border-blue-400/30 uppercase tracking-widest mb-4">
              <Building2 className="w-4 h-4 text-blue-300" />
              Catálogo de Ventas
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-3 [text-wrap:balance]">
              Propiedades en Venta
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-blue-100/90 leading-relaxed font-normal max-w-2xl mx-auto">
              Explorá nuestra selección exclusiva de casas, departamentos y terrenos listos para escriturar en la provincia de Neuquén.
            </p>
          </div>
        </div>
      </div>

      <datalist id="sale-locations">
        {locationSuggestions.map((loc) => <option key={loc} value={loc} />)}
      </datalist>

      {/* Filter Bar */}
      <div className="container mx-auto px-4 -mt-8 md:-mt-12 mb-8 z-20 relative font-sans">
        {/* DESKTOP FILTER BAR (Hidden on mobile) */}
        <div className="hidden md:block bg-white rounded-xl shadow-lg p-6 border border-gray-100 dark:bg-gray-900 dark:border-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end mb-4">
            {/* Location */}
            <div className="w-full">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1 dark:text-gray-400">Ubicación</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="Barrio o Ciudad" 
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm dark:bg-gray-950 dark:border-gray-700"
                  value={location}
                  onChange={(e) => handleLocationChange(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleFilter()}
                  list="sale-locations"
                />
              </div>
            </div>

            {/* Type */}
            <div className="w-full">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1 dark:text-gray-400">Tipo</label>
              <select 
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm text-gray-700 dark:bg-gray-950 dark:text-gray-200 dark:border-gray-700"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="">Todos</option>
                <option value="House">Casa</option>
                <option value="Apartment">Departamento</option>
                <option value="Condo">Oficina</option>
                <option value="Land">Terreno</option>
              </select>
            </div>

            {/* Price */}
            <div className="w-full">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1 dark:text-gray-400">Precio Máximo (USD)</label>
              <input 
                type="number" 
                placeholder="Ej: 150000" 
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm dark:bg-gray-950 dark:border-gray-700"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button 
                onClick={handleFilter}
                className="flex-1 bg-blue-900 hover:bg-blue-800 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center justify-center text-sm shadow-md"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filtrar
              </button>
              
              <button 
                onClick={() => setShowAdvanced(!showAdvanced)}
                className={`px-3 py-2 rounded-lg border transition-colors flex items-center justify-center ${showAdvanced ? 'bg-blue-50 border-blue-200 text-blue-900' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-gray-900 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-800'}`}
                title="Filtros avanzados"
              >
                {showAdvanced ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>

              {hasActiveFilters && (
                <button 
                  onClick={clearFilters}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  title="Limpiar filtros"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Advanced Filters Section */}
          {showAdvanced && (
            <div className="pt-4 mt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in dark:border-gray-800">
              <div className="w-full">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex items-center dark:text-gray-400">
                  <Bed className="w-3 h-3 mr-1" /> Habitaciones (Mín)
                </label>
                <select 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm text-gray-700 dark:bg-gray-950 dark:text-gray-200 dark:border-gray-700"
                  value={beds}
                  onChange={(e) => setBeds(e.target.value)}
                >
                  <option value="">Cualquiera</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>

              <div className="w-full">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex items-center dark:text-gray-400">
                  <Bath className="w-3 h-3 mr-1" /> Baños (Mín)
                </label>
                <select 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm text-gray-700 dark:bg-gray-950 dark:text-gray-200 dark:border-gray-700"
                  value={baths}
                  onChange={(e) => setBaths(e.target.value)}
                >
                  <option value="">Cualquiera</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                </select>
              </div>

              <div className="w-full">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex items-center dark:text-gray-400">
                  <Move className="w-3 h-3 mr-1" /> Metros Cuadrados (Mín)
                </label>
                <input 
                  type="number" 
                  placeholder="Ej: 60" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm dark:bg-gray-950 dark:border-gray-700"
                  value={minSqft}
                  onChange={(e) => setMinSqft(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {/* MOBILE FILTER TRIGGER BAR (Only shown on mobile) */}
        <div className="md:hidden">
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-3.5 flex items-center justify-between dark:bg-gray-900 dark:border-gray-800">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Búsqueda</span>
              <span className="text-xs text-gray-800 font-semibold truncate max-w-[170px] mt-0.5 dark:text-gray-100">
                {location.trim() ? location : 'Todas las ubicaciones'}
                {type && ` • ${type === 'House' ? 'Casa' : type === 'Apartment' ? 'Depto' : type === 'Condo' ? 'Ofic' : 'Lote'}`}
              </span>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setShowMobileFilters(true)}
                className="bg-blue-900 hover:bg-blue-800 active:scale-95 text-white font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Filter className="w-3.5 h-3.5" />
                Filtrar
                {hasActiveFilters && (
                  <span className="bg-accent-600 text-blue-950 rounded-full w-4 h-4 text-[9px] flex items-center justify-center font-bold">
                    !
                  </span>
                )}
              </button>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-2.5 rounded-lg transition-colors dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  title="Limpiar"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Mobile Filter Sheet Overlay */}
          {showMobileFilters && (
            <>
              {/* Dark transparent Backdrop */}
              <div 
                className="fixed inset-0 bg-black/60 z-50 backdrop-blur-xs"
                onClick={() => setShowMobileFilters(false)}
              />

              {/* Slide-Up Bottom Drawer Sheet */}
              <div className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-white rounded-t-3xl z-50 shadow-2xl flex flex-col overflow-hidden animate-slide-in-up dark:bg-gray-900">
                {/* Drag Handle Affordance */}
                <div className="pt-2.5 pb-1 bg-gray-50 flex justify-center dark:bg-gray-950">
                  <div className="w-10 h-1.5 bg-gray-300 rounded-full" />
                </div>
                {/* Header of Drawer */}
                <div className="flex justify-between items-center px-4 pb-3 border-b border-gray-100 bg-gray-50 dark:bg-gray-950 dark:border-gray-800">
                  <div className="flex flex-col">
                    <h3 className="font-bold text-gray-900 text-base flex items-center gap-2 dark:text-white">
                      <Filter className="w-4 h-4 text-blue-900" />
                      Filtros de Búsqueda
                    </h3>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">Personalizá tu búsqueda inmobiliaria</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMobileFilters(false)}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-200 rounded-xl text-gray-500 hover:text-gray-900 transition-colors dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
                    aria-label="Cerrar filtros"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Form fields - Scrollable list with touch friendliness (16px font to prevent iOS zoom) */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                  {/* Location field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 dark:text-gray-400">Ubicación</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input 
                        type="text" 
                        placeholder="Barrio, Ciudad o Provincia" 
                        className="w-full min-h-[46px] pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none text-base dark:bg-gray-950 dark:border-gray-700"
                        value={location}
                        onChange={(e) => handleLocationChange(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleFilter()}
                  list="sale-locations"
                      />
                    </div>
                  </div>

                  {/* Type select */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 dark:text-gray-400">Tipo de Propiedad</label>
                    <select 
                      className="w-full min-h-[46px] px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none text-base text-gray-700 dark:bg-gray-950 dark:text-gray-200 dark:border-gray-700"
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                    >
                      <option value="">Todos los tipos</option>
                      <option value="House">Casa</option>
                      <option value="Apartment">Departamento</option>
                      <option value="Condo">Oficina</option>
                      <option value="Land">Terreno</option>
                    </select>
                  </div>

                  {/* Price input */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 dark:text-gray-400">Precio Máximo (USD)</label>
                    <input 
                      type="number" 
                      inputMode="numeric"
                      placeholder="Ej: 150000" 
                      className="w-full min-h-[46px] px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none text-base dark:bg-gray-950 dark:border-gray-700"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                    />
                  </div>

                  {/* Advanced settings row inside mobile */}
                  <div className="pt-3 border-t border-gray-100 dark:border-gray-800">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Especificaciones Técnicas</h4>
                    
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5 dark:text-gray-400">Habitaciones (Mín)</label>
                        <select 
                          className="w-full min-h-[44px] px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base dark:bg-gray-950 dark:border-gray-700"
                          value={beds}
                          onChange={(e) => setBeds(e.target.value)}
                        >
                          <option value="">Cualquiera</option>
                          <option value="1">1+</option>
                          <option value="2">2+</option>
                          <option value="3">3+</option>
                          <option value="4">4+</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5 dark:text-gray-400">Baños (Mín)</label>
                        <select 
                          className="w-full min-h-[44px] px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base dark:bg-gray-950 dark:border-gray-700"
                          value={baths}
                          onChange={(e) => setBaths(e.target.value)}
                        >
                          <option value="">Cualquiera</option>
                          <option value="1">1+</option>
                          <option value="2">2+</option>
                          <option value="3">3+</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5 dark:text-gray-400">Superficie Mínima (m²)</label>
                      <input 
                        type="number" 
                        inputMode="numeric"
                        placeholder="Ej: 60" 
                        className="w-full min-h-[44px] px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base dark:bg-gray-950 dark:border-gray-700"
                        value={minSqft}
                        onChange={(e) => setMinSqft(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer buttons pinned to bottom */}
                <div className="p-4 border-t border-gray-100 bg-gray-50 flex gap-3 pb-safe dark:bg-gray-950 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={() => { clearFilters(); setShowMobileFilters(false); }}
                    className="flex-1 min-h-[48px] py-3 border border-gray-200 hover:border-gray-300 text-gray-700 rounded-xl font-bold text-sm bg-white active:scale-[0.98] dark:bg-gray-900 dark:text-gray-200 dark:border-gray-700"
                  >
                    Limpiar todo
                  </button>
                  <button
                    type="button"
                    onClick={() => { handleFilter(); setShowMobileFilters(false); }}
                    className="flex-1 min-h-[48px] py-3 bg-blue-900 text-white rounded-xl font-bold text-sm hover:bg-blue-800 active:scale-[0.98]"
                  >
                    Aplicar filtros
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="container mx-auto px-4 flex-grow flex flex-col">
        {/* Toggle View & Count */}
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            {properties.length} {properties.length === 1 ? 'Propiedad encontrada' : 'Propiedades encontradas'}
          </h2>
          {geo && (
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-blue-900 bg-blue-50 border border-blue-100 rounded-full pl-3 pr-1 py-1 dark:text-accent-400 dark:bg-blue-950/50 dark:border-blue-900">
              <MapPin className="w-4 h-4" />
              A menos de {geo.radiusKm} km de {geo.label}
              <button
                type="button"
                onClick={() => { setGeo(null); setProperties(filterProperties(allProperties, { location, type, minPrice: parseInt(minPrice) || undefined, maxPrice: parseInt(maxPrice) || undefined, minBeds: parseInt(beds) || undefined, minBaths: parseInt(baths) || undefined, minSqft: parseInt(minSqft) || undefined })); }}
                className="p-1 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900"
                aria-label="Quitar búsqueda por cercanía"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          
          <div className="flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm dark:bg-gray-900 dark:border-gray-700">
            <button 
              onClick={() => setViewMode('list')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'list' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800'}`}
            >
              <ListIcon className="w-4 h-4 mr-2" />
              Lista
            </button>
            <button 
              onClick={() => setViewMode('map')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'map' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800'}`}
            >
              <MapIcon className="w-4 h-4 mr-2" />
              Mapa
            </button>
          </div>
        </div>

        {/* View Content */}
        <div className="flex-grow relative min-h-[420px]">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 pb-10">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse dark:bg-gray-900 dark:border-gray-800">
                  <div className="h-52 sm:h-64 bg-gray-200 dark:bg-gray-700" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-gray-200 rounded w-3/4 dark:bg-gray-700" />
                    <div className="h-4 bg-gray-100 rounded w-1/2 dark:bg-gray-800" />
                    <div className="h-12 bg-gray-100 rounded dark:bg-gray-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : viewMode === 'list' ? (
            properties.length > 0 ? (
              <>
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 pb-10"
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.06
                      }
                    }
                  }}
                  initial="hidden"
                  animate="show"
                >
                  {properties.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((property, idx) => (
                    <motion.div
                      key={property.id}
                      variants={{
                        hidden: { opacity: 0, y: 25, scale: 0.97 },
                        show: { 
                          opacity: 1, 
                          y: 0, 
                          scale: 1,
                          transition: { 
                            type: 'spring', 
                            stiffness: 120, 
                            damping: 16 
                          } 
                        }
                      }}
                    >
                      <PropertyCard 
                        property={property} 
                        onClick={onPropertyClick} 
                      />
                    </motion.div>
                  ))}
                </motion.div>
                <div className="pb-16">
                  <Pagination
                    currentPage={currentPage}
                    totalItems={properties.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                    accentColorClass="bg-blue-900"
                  />
                </div>
              </>
            ) : (
              <div className="text-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm dark:bg-gray-900 dark:border-gray-800">
                <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2 dark:text-white">Sin resultados</h3>
                <p className="text-gray-500 dark:text-gray-400">No encontramos propiedades con esos filtros.</p>
                <button onClick={clearFilters} className="mt-4 text-blue-900 font-bold hover:underline">
                  Limpiar filtros
                </button>
              </div>
            )
          ) : (
            <PropertyHeatMap 
              properties={properties} 
              onPropertyClick={onPropertyClick} 
              operationType="Sale"
            />
          )}
        </div>
      </div>
    </div>
  );
};