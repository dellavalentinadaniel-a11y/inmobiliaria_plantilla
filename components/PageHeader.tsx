import React, { useState, useEffect } from 'react';
import { Search, MapPin } from 'lucide-react';
import { FilterState } from '../types';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showSearch?: boolean;
  onSearch?: (filters: Partial<FilterState>) => void;
  heightClass?: string;
}

const IMAGES = [
  "https://lh3.googleusercontent.com/aida/ADBb0ug3z46xaWn3InpLBHWO-RPTQ5DJ5cM7D9_o75Cbu2BsGTt4dzLHfcHF4ht_YIiOpV7LXFS4mhyO_rvJDNL0OmEqsNcuwrrqen82nKdiul56kdPOpd3RFb2cn63YYDC23TuRZ-yjeJvlZXLAiFJ1OlOoDafzc00Htq-Co8Y-CZCQ4fWqvUcAT-QhhM9QBB68lOKx2gqctT9VWNxIYaTYrU_U2QrfFo4p6otL6UvoMgQK3incNuLmZe4R6Wo",
  "https://lh3.googleusercontent.com/aida/ADBb0ujuxCFPoKGMVNHE3Ba4jJSQ5Db79jIbHiSFh4UItUFdDLoQy-SPnmH7DAx7mHYUBPVLny23uz7zRNa_Y0B9-ON_w66Ua5NcNVSHb8tcfEFuhYA57FKYTfIfhkMZUwNsHqpAK69G425RNeoS09JO5pOCXhKVdGfQNFBKTNXtK18LqZOEAWOuPxwCm43KY_gF8ZlHkm-joHFYR-_x8K1MMtaXCvVheIIi5uKIFRWU-N6EXHE8j0nZZnkyS_8",
  "https://lh3.googleusercontent.com/aida/ADBb0ugmJXn0FBblOJNPXgh8p5fSognO-irFDKLMzzkeyAg-eBN9STASTexma6t3ttbxl9lBE441owc3kSfxdoLLd2gNvC-wdWlOfuE7gpg8ELPLjghlnPHZuVpzTGbl7-GRm0w5exmQARYObyk_trsPn6cmI0BIaPH2QA78q8dKVK7md6rO3_zg35jViDcAC2a_Ie9Ar-VOZkH3N4TjAZULl4S-AIOBAHPoua9HHz8MM0FT65tDwjpIozFHHd0",
  "https://lh3.googleusercontent.com/aida/ADBb0ujGzJpBf-mlQMGPDlSa5M56Bm05jCEdJ2EkxTqEqkyeLbSVGSjfgVdlfugQhiqzlevSksUQ5HlK1rbTc8I-Vsrd6xhEUAOLp4ichLcgGaFlnh8PyHoYK2iTyv5kktCRoRixeTByLzcmIPvx7ay88B__GSYDnTarzoCA1JrYQ9hDSi51ekuDMIfGx9hj55KKmh0JJ5Cp815mc72yJR7RgYhET08pAa5TY3tvMZ212GiC2QJ56ysIJN9rS94"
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
      {/* Background Carrusel con transiciones suaves de opacidad */}
      {IMAGES.map((img, index) => (
        <div
          key={index}
          className={`absolute inset-0 z-0 bg-cover bg-center transition-opacity duration-1000 ${
            index === currentImageIndex ? 'opacity-50' : 'opacity-0'
          }`}
          style={{ 
            backgroundImage: `url("${img}")`
          }}
        ></div>
      ))}
      
      {/* Oscurecimiento con degradado */}
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-black/70 to-transparent"></div>

      {/* Contenido */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        <h1 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight drop-shadow-md">
          {title}
        </h1>
        {subtitle && (
          <p className="text-base md:text-lg mb-8 text-gray-200 drop-shadow-sm max-w-2xl mx-auto">
            {subtitle}
          </p>
        )}

        {/* Buscador Condicional (generalmente para el Hero en la Home) */}
        {showSearch && onSearch && (
          <div className="bg-white/95 backdrop-blur-sm p-2 rounded-xl shadow-2xl max-w-4xl mx-auto text-gray-800 animate-fade-in-up">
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
          </div>
        )}
      </div>
    </div>
  );
};
