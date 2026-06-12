import React, { useState } from 'react';
import { useCompare } from './CompareContext';
import { X, ArrowRight, Bed, Bath, Expand, Grid } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CompareWidget: React.FC = () => {
  const { comparedProperties, removePropertyFromCompare, clearCompared } = useCompare();
  const [isOpen, setIsOpen] = useState(false);

  if (comparedProperties.length === 0) return null;

  return (
    <>
      {/* Floating Button / Dock */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-24 right-4 md:right-8 z-40"
          >
            <button
              onClick={() => setIsOpen(true)}
              className="bg-blue-900 text-white font-bold py-3 px-6 rounded-full shadow-2xl flex items-center gap-3 hover:bg-blue-800 transition-all hover:scale-105"
            >
              <div className="bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">
                {comparedProperties.length}
              </div>
              Comparar Propiedades
              <ArrowRight className="w-5 h-5 ml-1" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compare Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                <div className="flex items-center gap-3">
                  <Grid className="w-6 h-6 text-blue-900" />
                  <h2 className="text-xl md:text-2xl font-extrabold text-blue-900 tracking-tight">Comparar Propiedades</h2>
                </div>
                <div className="flex items-center gap-4">
                  <button onClick={clearCompared} className="text-sm font-bold text-gray-500 hover:text-red-500 transition-colors">
                    Limpiar todo
                  </button>
                  <button onClick={() => setIsOpen(false)} className="bg-white hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full p-2 transition-colors border border-gray-150 shadow-sm">
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-x-auto p-6 md:p-8 custom-scrollbar">
                <div className="min-w-max md:min-w-0 md:w-full flex justify-start gap-4 md:gap-6">
                  {comparedProperties.map((prop) => (
                    <div key={prop.id} className="w-72 md:flex-1 bg-white border border-gray-150 rounded-2xl p-5 shadow-sm relative overflow-hidden flex-shrink-0 relative group">
                      <button 
                        onClick={() => removePropertyFromCompare(prop.id)}
                        className="absolute top-3 right-3 bg-white/80 hover:bg-white text-gray-500 hover:text-red-500 p-1.5 rounded-full shadow-sm z-10 transition-all opacity-0 group-hover:opacity-100"
                        title="Eliminar de comparación"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      
                      <div className="h-40 rounded-xl overflow-hidden mb-5">
                        <img src={prop.imageUrl} alt={prop.title} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                      </div>
                      
                      <div className="mb-6">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">{prop.type}</span>
                        <h3 className="text-base font-bold text-gray-900 leading-tight mb-2 line-clamp-2 h-10">{prop.title}</h3>
                        <p className="text-2xl font-black text-blue-900">$ {prop.price.toLocaleString('es-AR')}</p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                          <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2"><MapPin className="w-4 h-4 text-red-500" /> Ubicación</span>
                          <span className="text-sm font-semibold text-gray-900 truncate max-w-[120px]" title={prop.location}>{prop.location.split(',')[0]}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                          <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2"><Bed className="w-4 h-4 text-red-500" /> Habitaciones</span>
                          <span className="text-sm font-semibold text-gray-900">{prop.beds}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                          <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2"><Bath className="w-4 h-4 text-red-500" /> Baños</span>
                          <span className="text-sm font-semibold text-gray-900">{prop.baths}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                          <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2"><Expand className="w-4 h-4 text-red-500" /> Superficie</span>
                          <span className="text-sm font-semibold text-gray-900">{prop.sqft} m²</span>
                        </div>
                         <div className="flex justify-between items-center pb-1">
                          <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">Operación</span>
                          <span className={`text-xs font-black uppercase px-2 py-1 rounded-md ${prop.operation === 'Sale' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'}`}>
                            {prop.operation === 'Sale' ? 'Venta' : 'Alquiler'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Empty state slots for visual consistency if less than 3 */}
                  {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                    <div key={`empty-${i}`} className="hidden md:flex flex-col items-center justify-center w-72 md:flex-1 bg-gray-50 border border-dashed border-gray-300 rounded-2xl p-5 flex-shrink-0 text-center opacity-70">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                        <Grid className="w-6 h-6 text-gray-300" />
                      </div>
                      <p className="text-sm font-bold text-gray-400">Añadir propiedad</p>
                      <p className="text-xs text-gray-400 mt-1">Podés seleccionar hasta {3 - comparedProperties.length} más</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-gray-50/50 p-4 min-h-[60px] border-t border-gray-100 flex items-center justify-center">
                 <p className="text-xs text-gray-400 font-medium">Deslizá hacia los lados en móviles para ver más propiedades</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
