import React, { useState, useEffect } from 'react';
import { Search, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FilterState } from '../types';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showSearch?: boolean;
  onSearch?: (filters: Partial<FilterState>) => void;
  heightClass?: string;
}

const IMAGES = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1600566753086-00f18efc2291?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=2000"
];

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  showSearch = false,
  onSearch,
  heightClass = 'h-[320px]'
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'Sale' | 'Rent'>('Sale');
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % IMAGES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = () => {
    if (onSearch) {
      onSearch({ 
        operation: activeTab, 
        location: location,
        type: propertyType || undefined
      });
    }
  };

  return (
    <div className={`relative ${heightClass} w-full bg-gray-900 flex flex-col justify-center items-center text-white overflow-hidden transition-all duration-500`}>
      {/* Background Carrusel con transiciones suaves de opacidad y zoom lento */}
      <AnimatePresence>
        <motion.div
          key={currentImageIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 0.6, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${IMAGES[currentImageIndex]}")` }}
        />
      </AnimatePresence>
      
      {/* Oscurecimiento con degradado */}
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-gray-900/90 via-gray-900/40 to-transparent"></div>

      {/* Contenido */}
      <div className="relative z-10 container mx-auto px-4 text-center mt-12">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight drop-shadow-xl"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl mb-10 text-gray-200 drop-shadow-md max-w-2xl mx-auto"
          >
            {subtitle}
          </motion.p>
        )}

        {/* Buscador Condicional (generalmente para el Hero en la Home) */}
        {showSearch && onSearch && (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-2xl max-w-4xl mx-auto text-gray-800"
          >
            <div className="flex border-b border-gray-200 mb-4">
              <button 
                className={`flex-1 py-3 font-semibold text-lg transition-colors ${activeTab === 'Sale' ? 'text-blue-900 border-b-2 border-blue-900 bg-blue-50/10' : 'text-gray-500 hover:text-gray-800'}`}
                onClick={() => setActiveTab('Sale')}
              >
                Comprar
              </button>
              <button 
                className={`flex-1 py-3 font-semibold text-lg transition-colors ${activeTab === 'Rent' ? 'text-blue-900 border-b-2 border-blue-900 bg-blue-50/10' : 'text-gray-500 hover:text-gray-800'}`}
                onClick={() => setActiveTab('Rent')}
              >
                Alquilar
              </button>
            </div>

            <div className="flex flex-col md:flex-row gap-4 p-2">
              <div className="flex-1 relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type="text" 
                  placeholder="Barrio, Ciudad o Provincia" 
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              
              <div className="flex-1 relative">
                <select 
                  className="w-full px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none appearance-none text-gray-600"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                >
                  <option value="">Tipo de Propiedad</option>
                  <option value="House">Casa</option>
                  <option value="Apartment">Departamento</option>
                  <option value="Condo">Oficina</option>
                  <option value="Land">Terreno</option>
                </select>
              </div>

              <button 
                onClick={handleSearch}
                className="bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 px-8 rounded-lg transition-colors flex items-center justify-center shadow-lg"
              >
                <Search className="w-5 h-5 mr-2" />
                Buscar
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
