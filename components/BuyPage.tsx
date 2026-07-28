import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { PropertyCard } from './PropertyCard';
import { getProperties } from '../services/dataService';
import { Property } from '../types';
import { Search, MapPin, Filter, X, ChevronDown, ChevronUp, Bed, Bath, Move, Map as MapIcon, List as ListIcon, Building2, ShieldCheck } from 'lucide-react';
import ReactDOMServer from 'react-dom/server';
import { Pagination } from './Pagination';

interface BuyPageProps {
  onPropertyClick: (property: Property) => void;
}

export const BuyPage: React.FC<BuyPageProps> = ({ onPropertyClick }) => {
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
        setProperties(saleProps);
      } finally {
        setLoading(false);
      }
    };
    fetchProps();
  }, []);

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Filter states
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  
  // Advanced filters
  const [beds, setBeds] = useState('');
  const [baths, setBaths] = useState('');
  const [minSqft, setMinSqft] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const handleFilter = () => {
    let result = allProperties;

    // Basic Filters
    if (location.trim()) {
      const loc = location.toLowerCase();
      result = result.filter(p => 
        p.location.toLowerCase().includes(loc) || 
        p.title.toLowerCase().includes(loc)
      );
    }

    if (type) {
      result = result.filter(p => p.type === type);
    }

    if (maxPrice) {
      const price = parseInt(maxPrice);
      if (!isNaN(price)) {
        result = result.filter(p => p.price <= price);
      }
    }

    // Advanced Filters
    if (beds) {
      const minBeds = parseInt(beds);
      if (!isNaN(minBeds)) {
        result = result.filter(p => p.beds >= minBeds);
      }
    }

    if (baths) {
      const minBaths = parseInt(baths);
      if (!isNaN(minBaths)) {
        result = result.filter(p => p.baths >= minBaths);
      }
    }

    if (minSqft) {
      const sqft = parseInt(minSqft);
      if (!isNaN(sqft)) {
        result = result.filter(p => p.sqft >= sqft);
      }
    }

    setProperties(result);
  };

  const clearFilters = () => {
    setLocation('');
    setType('');
    setMaxPrice('');
    setBeds('');
    setBaths('');
    setMinSqft('');
    setProperties(allProperties);
  };

  // Initialize Map
  useEffect(() => {
    if (viewMode === 'map' && mapContainerRef.current) {
      const L = (window as any).L;
      if (!L) return;

      // Clean up existing map
      if (mapRef.current) {
        mapRef.current.remove();
      }

      // Default to Buenos Aires
      const map = L.map(mapContainerRef.current).setView([-34.6037, -58.3816], 12);
      
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(map);

      // Add markers
      const markers = L.featureGroup();
      
      properties.forEach((property) => {
        // Create custom popup content string
        // We use a simplified version of the card for the popup
        const popupContent = `
          <div class="cursor-pointer" onclick="window.dispatchEvent(new CustomEvent('property-click', { detail: '${property.id}' }))">
            <div class="w-full h-32 relative">
              <img src="${property.imageUrl}" class="w-full h-full object-cover rounded-t-lg" />
              <div class="absolute top-2 left-2 bg-blue-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded uppercase">
                ${property.operation === 'Sale' ? 'Venta' : 'Alquiler'}
              </div>
            </div>
            <div class="p-3 bg-white rounded-b-lg shadow-sm">
              <h3 class="font-bold text-gray-800 text-sm mb-1 truncate">${property.title}</h3>
              <p class="text-blue-900 font-bold text-base mb-1">$ ${property.price.toLocaleString('es-AR')}</p>
              <div class="flex items-center text-gray-500 text-xs gap-2">
                <span class="flex items-center"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="mr-1"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg> ${property.beds}</span>
                <span class="flex items-center"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="mr-1"><path d="M9 21h6"/><path d="M10 4h4"/><path d="M5 21V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v14"/><path d="M10 10h4v4h-4z"/></svg> ${property.baths}</span>
              </div>
            </div>
          </div>
        `;

        const marker = L.marker([property.coordinates.lat, property.coordinates.lng])
          .bindPopup(popupContent, {
            maxWidth: 280,
            className: 'custom-popup'
          });
        
        marker.addTo(markers);
      });

      markers.addTo(map);
      
      if (properties.length > 0) {
        map.fitBounds(markers.getBounds(), { padding: [50, 50] });
      }

      mapRef.current = map;
    }

    // Listener for custom event from popup
    const handlePopupClick = (e: any) => {
      const propId = e.detail;
      const prop = properties.find(p => p.id === propId);
      if (prop) onPropertyClick(prop);
    };
    
    window.addEventListener('property-click', handlePopupClick);

    return () => {
      window.removeEventListener('property-click', handlePopupClick);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [viewMode, properties, onPropertyClick]);

  const hasActiveFilters = location || type || maxPrice || beds || baths || minSqft;

  return (
    <div className="min-h-screen bg-gray-50 animate-fade-in flex flex-col">
      {/* Premium Hero Banner Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-slate-900 to-blue-900 text-white py-20 md:py-28">
        {/* Background Image / Overlay pattern */}
        <div className="absolute inset-0 opacity-15 mix-blend-overlay">
          <img 
            src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=80" 
            alt="Modern luxury house"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-500/25 text-blue-100 border border-blue-400/30 uppercase tracking-widest mb-6">
              <Building2 className="w-4 h-4 text-blue-300" />
              Catálogo de Ventas
            </span>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">
              Propiedades en Venta
            </h1>
            <p className="text-base md:text-lg text-blue-100/90 leading-relaxed font-normal max-w-2xl mx-auto">
              Explorá nuestra selección exclusiva de casas, departamentos y terrenos listos para escriturar en la provincia de Neuquén.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="container mx-auto px-4 -mt-8 md:-mt-12 mb-8 z-20 relative font-sans">
        {/* DESKTOP FILTER BAR (Hidden on mobile) */}
        <div className="hidden md:block bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end mb-4">
            {/* Location */}
            <div className="w-full">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ubicación</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="Barrio o Ciudad" 
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            {/* Type */}
            <div className="w-full">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tipo</label>
              <select 
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm text-gray-700"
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
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Precio Máximo (ARS)</label>
              <input 
                type="number" 
                placeholder="Ej: 150000000" 
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm"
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
                className={`px-3 py-2 rounded-lg border transition-colors flex items-center justify-center ${showAdvanced ? 'bg-blue-50 border-blue-200 text-blue-900' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                title="Filtros avanzados"
              >
                {showAdvanced ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>

              {hasActiveFilters && (
                <button 
                  onClick={clearFilters}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors"
                  title="Limpiar filtros"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Advanced Filters Section */}
          {showAdvanced && (
            <div className="pt-4 mt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
              <div className="w-full">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex items-center">
                  <Bed className="w-3 h-3 mr-1" /> Habitaciones (Mín)
                </label>
                <select 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm text-gray-700"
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
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex items-center">
                  <Bath className="w-3 h-3 mr-1" /> Baños (Mín)
                </label>
                <select 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm text-gray-700"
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
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex items-center">
                  <Move className="w-3 h-3 mr-1" /> Metros Cuadrados (Mín)
                </label>
                <input 
                  type="number" 
                  placeholder="Ej: 60" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm"
                  value={minSqft}
                  onChange={(e) => setMinSqft(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {/* MOBILE FILTER TRIGGER BAR (Only shown on mobile) */}
        <div className="md:hidden">
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-3.5 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Búsqueda</span>
              <span className="text-xs text-gray-800 font-semibold truncate max-w-[170px] mt-0.5">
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
                  <span className="bg-red-600 text-white rounded-full w-4 h-4 text-[9px] flex items-center justify-center font-bold">
                    !
                  </span>
                )}
              </button>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-2.5 rounded-lg transition-colors"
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
              <div className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-white rounded-t-2xl z-55 shadow-2xl flex flex-col overflow-hidden animate-slide-in-up">
                {/* Header of Drawer */}
                <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50">
                  <div className="flex flex-col">
                    <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                      <Filter className="w-4 h-4 text-blue-900" />
                      Filtros de Búsqueda
                    </h3>
                    <p className="text-[10px] text-gray-400">Personalizá tu búsqueda inmobiliaria</p>
                  </div>
                  <button
                    onClick={() => setShowMobileFilters(false)}
                    className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-400 hover:text-gray-900 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Form fields - Scrollable list with touch friendliness */}
                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                  {/* Location field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Ubicación</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-450 w-4 h-4" />
                      <input 
                        type="text" 
                        placeholder="Barrio, Ciudad o Provincia" 
                        className="w-full pl-9 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Type select */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Tipo de Propiedad</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm text-gray-750"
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
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Precio Máximo (ARS)</label>
                    <input 
                      type="number" 
                      placeholder="Ej: 150000000" 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-900 focus:outline-none text-sm"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                    />
                  </div>

                  {/* Advanced settings row inside mobile */}
                  <div className="pt-4 border-t border-gray-100">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Especificaciones Técnicas</h4>
                    
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-500 mb-1.5">Habitaciones (Mín)</label>
                        <select 
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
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
                        <label className="block text-[11px] font-semibold text-gray-500 mb-1.5">Baños (Mín)</label>
                        <select 
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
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
                      <label className="block text-[11px] font-semibold text-gray-500 mb-1.5">Superficie Mínima (m²)</label>
                      <input 
                        type="number" 
                        placeholder="Ej: 60" 
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                        value={minSqft}
                        onChange={(e) => setMinSqft(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer buttons pinned to bottom */}
                <div className="p-4 border-t border-gray-100 bg-gray-50 flex gap-3">
                  <button
                    onClick={() => { clearFilters(); setShowMobileFilters(false); }}
                    className="flex-1 py-3 border border-gray-200 hover:border-gray-300 text-gray-650 rounded-xl font-bold text-sm bg-white"
                  >
                    Limpiar todo
                  </button>
                  <button
                    onClick={() => { handleFilter(); setShowMobileFilters(false); }}
                    className="flex-1 py-3 bg-blue-900 text-white rounded-xl font-bold text-sm hover:bg-blue-800"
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
          <h2 className="text-xl font-bold text-gray-800">
            {properties.length} {properties.length === 1 ? 'Propiedad encontrada' : 'Propiedades encontradas'}
          </h2>
          
          <div className="flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
            <button 
              onClick={() => setViewMode('list')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'list' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <ListIcon className="w-4 h-4 mr-2" />
              Lista
            </button>
            <button 
              onClick={() => setViewMode('map')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'map' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <MapIcon className="w-4 h-4 mr-2" />
              Mapa
            </button>
          </div>
        </div>

        {/* View Content */}
        <div className="flex-grow relative min-h-[500px]">
          {viewMode === 'list' ? (
            properties.length > 0 ? (
              <>
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-10"
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.1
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
              <div className="text-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm">
                <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">Sin resultados</h3>
                <p className="text-gray-500">No encontramos propiedades con esos filtros.</p>
                <button onClick={clearFilters} className="mt-4 text-blue-900 font-bold hover:underline">
                  Limpiar filtros
                </button>
              </div>
            )
          ) : (
            <div className="w-full h-[600px] rounded-xl overflow-hidden shadow-lg border border-gray-200 relative">
               <div ref={mapContainerRef} className="w-full h-full z-10" />
               {properties.length === 0 && (
                 <div className="absolute inset-0 z-20 bg-white/80 flex items-center justify-center">
                    <div className="text-center">
                      <Search className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600 font-medium">No hay propiedades para mostrar en el mapa</p>
                    </div>
                 </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};