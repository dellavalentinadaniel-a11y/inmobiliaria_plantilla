import React, { useState, useEffect } from 'react';
import { formatPrice } from '../utils/format';
import { Property, openLightbox } from '../types';
import { Bed, Bath, Move, Heart, Maximize2, GitCompare } from 'lucide-react';
import { useCompare } from './CompareContext';
import { agentForPropertyName, useAgentProfiles } from '../services/agentProfiles';
import { BRAND } from '../config/brand';

interface PropertyCardProps {
  property: Property;
  onClick: (property: Property) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, onClick }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const { comparedProperties, addPropertyToCompare, removePropertyFromCompare } = useCompare();

  const isCompared = comparedProperties.some(p => p.id === property.id);
  // Agente actualizado desde "Mi perfil"; sin agente asignado se muestra la inmobiliaria.
  useAgentProfiles();
  const hasAgent = property.hasAgent !== false && !!property.agent?.name;
  const profile = hasAgent ? agentForPropertyName(property.agent.name) : undefined;
  const agentName = hasAgent ? profile?.name || property.agent.name : BRAND.name;
  const agentPhoto = hasAgent ? profile?.photo || property.agent.photo : BRAND.logoUrl;

  useEffect(() => {
    // Check localStorage for favorite status on mount
    try {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      if (Array.isArray(favorites)) {
        setIsFavorite(favorites.includes(property.id));
      }
    } catch (e) {
      console.error('Error parsing favorites from localStorage', e);
    }
  }, [property.id]);

  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the card's onClick
    
    try {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      let newFavorites: string[] = Array.isArray(favorites) ? favorites : [];

      if (newFavorites.includes(property.id)) {
        newFavorites = newFavorites.filter(id => id !== property.id);
        setIsFavorite(false);
      } else {
        newFavorites.push(property.id);
        setIsFavorite(true);
      }

      localStorage.setItem('favorites', JSON.stringify(newFavorites));
    } catch (e) {
      console.error('Error updating favorites in localStorage', e);
    }
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCompared) {
      removePropertyFromCompare(property.id);
    } else {
      addPropertyToCompare(property);
    }
  };

  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the card's onClick details view
    const gallery = property.images && property.images.length > 0 
      ? property.images 
      : [property.imageUrl];
    openLightbox(gallery, 0, property.title);
  };

  return (
    <div 
      className="group bg-white dark:bg-gray-900 rounded-xl shadow-sm hover:shadow-xl dark:shadow-none transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-800 cursor-pointer flex flex-col h-full relative active:scale-[0.99]"
      onClick={() => onClick(property)}
    >
      {/* Operation & Compare Controls */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
        <div className="bg-blue-900 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-lg uppercase tracking-wide shadow-sm">
          {property.operation === 'Sale' ? 'Venta' : 'Alquiler'}
        </div>
        <button
          type="button"
          onClick={handleCompareClick}
          title={isCompared ? "Quitar de comparar" : "Agregar a comparar"}
          className={`min-h-[36px] min-w-[36px] sm:min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1 border active:scale-95 ${
            isCompared 
            ? 'bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-blue-200 border-blue-200 dark:border-blue-800' 
            : 'bg-white/95 dark:bg-gray-850/95 text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-800 hover:text-blue-900 dark:hover:text-blue-400 border-transparent'
          }`}
        >
          <GitCompare className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isCompared ? 'Agregado' : 'Comparar'}</span>
        </button>
      </div>

      {/* Image Container */}
      <div className="relative h-52 sm:h-64 overflow-hidden bg-gray-100 dark:bg-gray-800" onClick={handleImageClick}>
        <img 
          src={property.imageUrl} 
          alt={property.seo?.imageAlt || property.title}
          title={property.seo?.imageTitle}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
        
        {/* Hover zoom center overlay */}
        <div className="hidden md:flex absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 items-center justify-center pointer-events-none">
          <div className="bg-white/95 text-blue-900 font-bold px-4 py-2 rounded-full shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300 flex items-center gap-1.5 text-xs uppercase tracking-wider dark:bg-gray-900/95">
            <Maximize2 className="w-4 h-4" />
            <span>Ver Fotos</span>
          </div>
        </div>

        {/* Favorite Button (44x44px hitbox) */}
        <button 
          type="button"
          onClick={toggleFavorite}
          className={`absolute top-2 right-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-all duration-200 shadow-sm z-10 active:scale-90 ${
            isFavorite 
              ? 'bg-white text-blue-800 dark:text-accent-400 scale-105' 
              : 'bg-white/90 dark:bg-gray-900/85 text-gray-600 dark:text-gray-300 hover:bg-white hover:text-blue-800'
          }`}
          title={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
          aria-label={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current text-red-500' : ''}`} />
        </button>

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3.5 sm:p-4 flex justify-between items-end">
          <p className="text-white font-bold text-xl sm:text-2xl drop-shadow-md tabular-nums">
            {formatPrice(property.price, property.currency)}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-grow flex flex-col">
        <h3 className="text-base sm:text-lg font-bold text-gray-800 dark:text-white mb-1 line-clamp-1 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
          {property.title}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-1">{property.location}</p>

        {/* Features Grid */}
        <div className="grid grid-cols-3 gap-2 py-3 sm:py-4 border-t border-b border-gray-100 dark:border-gray-800 mb-3 sm:mb-4">
          <div className="flex flex-col items-center justify-center text-gray-600 dark:text-gray-300">
            <Bed className="w-4 h-4 sm:w-5 sm:h-5 mb-1 text-blue-900 dark:text-blue-400" />
            <span className="text-xs sm:text-sm font-medium tabular-nums">{property.beds} <span className="text-[11px] font-normal">Dorm.</span></span>
          </div>
          <div className="flex flex-col items-center justify-center text-gray-600 dark:text-gray-300 border-l border-r border-gray-100 dark:border-gray-800">
            <Bath className="w-4 h-4 sm:w-5 sm:h-5 mb-1 text-blue-900 dark:text-blue-400" />
            <span className="text-xs sm:text-sm font-medium tabular-nums">{property.baths} <span className="text-[11px] font-normal">Baños</span></span>
          </div>
          <div className="flex flex-col items-center justify-center text-gray-600 dark:text-gray-300">
            <Move className="w-4 h-4 sm:w-5 sm:h-5 mb-1 text-blue-900 dark:text-blue-400" />
            <span className="text-xs sm:text-sm font-medium tabular-nums">{property.sqft} <span className="text-[11px] font-normal">m²</span></span>
          </div>
        </div>

        {/* Agent Info */}
        <div className="flex items-center mt-auto">
          <img 
            src={agentPhoto} 
            alt={agentName} 
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border-2 border-white dark:border-gray-800 shadow-sm mr-3"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0">
            <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">{hasAgent ? 'Agente' : 'Inmobiliaria'}</p>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{agentName}</p>
          </div>
        </div>
      </div>
      
      {/* Footer accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-blue-900 via-accent-600 to-blue-900"></div>
    </div>
  );
};
