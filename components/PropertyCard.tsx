import React, { useState, useEffect } from 'react';
import { Property, openLightbox } from '../types';
import { Bed, Bath, Move, Heart, Maximize2, GitCompare } from 'lucide-react';
import { useCompare } from './CompareContext';

interface PropertyCardProps {
  property: Property;
  onClick: (property: Property) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, onClick }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const { comparedProperties, addPropertyToCompare, removePropertyFromCompare } = useCompare();

  const isCompared = comparedProperties.some(p => p.id === property.id);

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
      className="group bg-white dark:bg-gray-900 rounded-lg shadow-sm hover:shadow-xl dark:shadow-none transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-800 cursor-pointer flex flex-col h-full relative"
      onClick={() => onClick(property)}
    >
      {/* Compare Button */}
      <div className="absolute top-3 left-3 z-20 flex gap-2">
        <div className="bg-blue-900 text-white text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide shadow-sm">
          {property.operation === 'Sale' ? 'Venta' : 'Alquiler'}
        </div>
        <button
          onClick={handleCompareClick}
          title={isCompared ? "Quitar de comparar" : "Agregar a comparar"}
          className={`px-2 py-1 rounded-md text-xs font-bold shadow-sm transition-all flex items-center gap-1 border ${
            isCompared 
            ? 'bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-blue-200 border-blue-200 dark:border-blue-800' 
            : 'bg-white/90 dark:bg-gray-850/95 text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-800 hover:text-blue-900 dark:hover:text-blue-400 border-transparent hover:border-blue-100'
          }`}
        >
          <GitCompare className="w-3 h-3" />
          <span className="hidden sm:inline">{isCompared ? 'Agregado' : 'Comparar'}</span>
        </button>
      </div>

      {/* Image Container */}
      <div className="relative h-64 overflow-hidden" onClick={handleImageClick}>
        <img 
          src={property.imageUrl || 'https://via.placeholder.com/800x600'} 
          alt={property.title} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Hover zoom center overlay */}
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
          <div className="bg-white/95 text-blue-900 font-bold px-4 py-2 rounded-full shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300 flex items-center gap-1.5 text-xs uppercase tracking-wider">
            <Maximize2 className="w-4 h-4" />
            <span>Ver Fotos</span>
          </div>
        </div>

        {/* Favorite Button */}
        <button 
          onClick={toggleFavorite}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-200 shadow-sm z-10 ${
            isFavorite 
              ? 'bg-white text-red-600 transform scale-110' 
              : 'bg-white/90 dark:bg-gray-850/90 text-gray-500 dark:text-gray-300 hover:bg-white hover:text-red-500'
          }`}
          title={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current text-red-500' : ''}`} />
        </button>

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 flex justify-between items-end">
          <p className="text-white font-bold text-2xl drop-shadow-md">
            $ {property.price.toLocaleString('es-AR')}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-grow flex flex-col">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1 line-clamp-1 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
          {property.title}
        </h3>
        <p className="text-gray-500 dark:text-gray-405 text-sm mb-4">{property.location}</p>

        {/* Features Grid */}
        <div className="grid grid-cols-3 gap-2 py-4 border-t border-b border-gray-100 dark:border-gray-850 mb-4">
          <div className="flex flex-col items-center justify-center text-gray-600 dark:text-gray-305">
            <Bed className="w-5 h-5 mb-1 text-blue-900 dark:text-blue-400" />
            <span className="text-sm font-medium">{property.beds} <span className="text-xs font-normal">Dorm.</span></span>
          </div>
          <div className="flex flex-col items-center justify-center text-gray-600 dark:text-gray-305 border-l border-r border-gray-100 dark:border-gray-850">
            <Bath className="w-5 h-5 mb-1 text-blue-900 dark:text-blue-400" />
            <span className="text-sm font-medium">{property.baths} <span className="text-xs font-normal">Baños</span></span>
          </div>
          <div className="flex flex-col items-center justify-center text-gray-600 dark:text-gray-305">
            <Move className="w-5 h-5 mb-1 text-blue-900 dark:text-blue-400" />
            <span className="text-sm font-medium">{property.sqft} <span className="text-xs font-normal">m²</span></span>
          </div>
        </div>

        {/* Agent Info */}
        <div className="flex items-center mt-auto">
          <img 
            src={property.agent.photo || 'https://via.placeholder.com/40'} 
            alt={property.agent.name} 
            className="w-10 h-10 rounded-full border-2 border-white dark:border-gray-800 shadow-sm mr-3"
            loading="lazy"
          />
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">Agente</p>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{property.agent.name}</p>
          </div>
        </div>
      </div>
      
      {/* Footer bar for Remax style */}
      <div className="h-1 w-full bg-gradient-to-r from-blue-900 via-red-600 to-blue-900"></div>
    </div>
  );
};
