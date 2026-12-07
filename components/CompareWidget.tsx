import React, { useState } from 'react';
import { formatPrice } from '../utils/format';
import { useCompare } from './CompareContext';
import { 
  X, ArrowRight, Bed, Bath, Expand, Grid, MapPin, 
  Eye, CheckCircle2, Sparkles, Sliders, LayoutGrid
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { openPropertyDetail } from '../types';
import { BRAND } from '../config/brand';

export const CompareWidget: React.FC = () => {
  const { comparedProperties, removePropertyFromCompare, clearCompared } = useCompare();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'cards' | 'table'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'cards' : 'table'
  );

  if (comparedProperties.length === 0) return null;

  // Gather all unique features across all compared properties for the dynamic checklist matrix
  const allUniqueFeatures: string[] = Array.from(
    new Set<string>(
      comparedProperties.flatMap((p) => p.features || [])
    )
  ).filter(Boolean);

  return (
    <>
      {/* Floating Button / Dock (left side on mobile to avoid colliding with WhatsApp button) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-[84px] left-4 md:left-auto md:bottom-24 md:right-8 z-30"
          >
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="min-h-[46px] bg-blue-900 text-white font-extrabold py-3 px-5 rounded-full shadow-2xl flex items-center gap-2.5 hover:bg-blue-800 dark:bg-blue-800 dark:hover:bg-blue-700 transition-all active:scale-95 border border-blue-800/50 text-sm"
            >
              <span className="inline-flex rounded-full h-5 w-5 bg-accent-500 text-blue-950 text-[11px] font-bold items-center justify-center tabular-nums">
                {comparedProperties.length}
              </span>
              Comparar ({comparedProperties.length})
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compare Modal Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 lg:p-8"
            onClick={() => setIsOpen(false)}
          >
            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.96, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-950 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] overflow-hidden flex flex-col border border-gray-150 dark:border-gray-800 text-gray-900 dark:text-gray-100 transition-colors duration-200"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 md:p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-900/80 gap-4">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-50 dark:bg-blue-950/40 p-2 rounded-xl text-blue-900 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg md:text-xl font-extrabold text-blue-900 dark:text-blue-400 tracking-tight leading-none">
                      Comparador Profesional de Propiedades
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">
                      Análisis detallado de características, dimensiones y comodidades ({comparedProperties.length} de 3 seleccionadas)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <button 
                    onClick={clearCompared} 
                    className="text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-blue-800 dark:hover:text-accent-400 px-3 py-2 rounded-lg transition-colors"
                  >
                    Limpiar lista
                  </button>
                  <button 
                    onClick={() => setIsOpen(false)} 
                    className="bg-white dark:bg-gray-900 hover:bg-accent-50 dark:hover:bg-accent-950 text-gray-500 dark:text-gray-400 hover:text-blue-800 dark:hover:text-accent-400 rounded-full p-2 transition-all border border-gray-150 dark:border-gray-800 shadow-sm flex items-center justify-center"
                    title="Cerrar comparador"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Subheader tabs control */}
              <div className="px-6 py-3 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-wrap justify-between items-center gap-3">
                <div className="inline-flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                  <button
                    onClick={() => setActiveTab('table')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                      activeTab === 'table'
                        ? 'bg-white dark:bg-gray-700 text-blue-900 dark:text-blue-400 shadow-sm'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    Tabla Comparativa
                  </button>
                  <button
                    onClick={() => setActiveTab('cards')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                      activeTab === 'cards'
                        ? 'bg-white dark:bg-gray-700 text-blue-900 dark:text-blue-400 shadow-sm'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    Tarjetas Rápidas
                  </button>
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-550 font-medium hidden md:block">
                  Comparando {comparedProperties.length} {comparedProperties.length === 1 ? 'propiedad' : 'propiedades'}
                </div>
              </div>

              {/* Modal Core Scrollable Content */}
              <div className="flex-grow overflow-y-auto p-4 md:p-6 bg-slate-50/30 dark:bg-slate-950/20 custom-scrollbar">
                
                {/* Mode 1: Detailed Table Comparison */}
                {activeTab === 'table' && (
                  <div className="w-full overflow-x-auto border border-gray-150 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900 shadow-sm custom-scrollbar">
                    <table className="w-full text-left border-collapse min-w-[750px]">
                      <thead>
                        <tr className="bg-slate-50/80 dark:bg-gray-950/40 border-b border-gray-150 dark:border-gray-850">
                          <th className="p-4 text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4 select-none">
                            Características
                          </th>
                          {comparedProperties.map((prop) => (
                            <th key={prop.id} className="p-4 w-1/4 border-l border-gray-100 dark:border-gray-800">
                              <div className="flex flex-col gap-1.5 relative group">
                                <div className="w-full h-24 rounded-xl overflow-hidden relative mb-2 shadow-sm bg-slate-100 dark:bg-gray-800">
                                  <img 
                                    src={prop.imageUrl || 'https://via.placeholder.com/800x600'} 
                                    alt={prop.title} 
                                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" 
                                  />
                                  <button 
                                    onClick={() => removePropertyFromCompare(prop.id)}
                                    className="absolute top-1.5 right-1.5 bg-black/70 hover:text-blue-950 hover:bg-accent-600 text-white p-1 rounded-full shadow-md z-10 transition-colors"
                                    title="Quitar de la lista"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <h4 className="text-xs font-bold text-gray-900 dark:text-white line-clamp-2 leading-tight min-h-[32px]" title={prop.title}>
                                  {prop.title}
                                </h4>
                                <span className={`text-[10px] font-black uppercase tracking-wide self-start px-2 py-0.5 rounded-md ${
                                  prop.operation === 'Sale' 
                                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40' 
                                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40'
                                }`}>
                                  {prop.operation === 'Sale' ? 'Venta' : 'Alquiler'}
                                </span>
                              </div>
                            </th>
                          ))}
                          
                          {/* Empty state columns to keep visual structure for 3 slots */}
                          {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                            <th key={`empty-th-${i}`} className="p-4 w-1/4 border-l border-gray-100 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/10 text-center select-none font-normal text-xs text-gray-400 dark:text-gray-550">
                              <div className="flex flex-col items-center justify-center py-6">
                                <div className="w-10 h-10 rounded-full border border-dashed border-gray-300 dark:border-gray-750 flex items-center justify-center text-gray-300 dark:text-gray-400 mb-1.5">
                                  +
                                </div>
                                <span>Espacio Libre</span>
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {/* Row: Precio */}
                        <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                          <td className="p-4 font-bold text-gray-600 dark:text-gray-400 text-sm">
                            Precio
                          </td>
                          {comparedProperties.map((prop) => (
                            <td key={prop.id} className="p-4 border-l border-gray-100 dark:border-gray-800 text-lg font-black text-blue-900 dark:text-blue-400">
                              {formatPrice(prop.price, prop.currency)}
                            </td>
                          ))}
                          {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                            <td key={`empty-p-${i}`} className="p-4 border-l border-gray-100 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/10 text-center text-gray-300 dark:text-gray-700">—</td>
                          ))}
                        </tr>

                        {/* Row: Superficie */}
                        <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                          <td className="p-4 font-bold text-gray-600 dark:text-gray-400 text-sm flex items-center gap-2">
                            <Expand className="w-4 h-4 text-gray-500 dark:text-gray-400" /> Superficie (m²)
                          </td>
                          {comparedProperties.map((prop) => (
                            <td key={prop.id} className="p-4 border-l border-gray-100 dark:border-gray-800 text-sm font-bold text-gray-900 dark:text-gray-100">
                              {prop.sqft ? `${prop.sqft} m²` : 'Consultar'}
                            </td>
                          ))}
                          {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                            <td key={`empty-sq-${i}`} className="p-4 border-l border-gray-100 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/10 text-center text-gray-300 dark:text-gray-700">—</td>
                          ))}
                        </tr>

                        {/* Row: Habitaciones */}
                        <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                          <td className="p-4 font-bold text-gray-600 dark:text-gray-400 text-sm flex items-center gap-2">
                            <Bed className="w-4 h-4 text-gray-500 dark:text-gray-400" /> Dormitorios
                          </td>
                          {comparedProperties.map((prop) => (
                            <td key={prop.id} className="p-4 border-l border-gray-100 dark:border-gray-800 text-sm font-bold text-gray-900 dark:text-gray-100">
                              {prop.beds ? `${prop.beds} ${prop.beds === 1 ? 'dormitorio' : 'dormitorios'}` : 'Sin definir'}
                            </td>
                          ))}
                          {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                            <td key={`empty-b-${i}`} className="p-4 border-l border-gray-100 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/10 text-center text-gray-300 dark:text-gray-700">—</td>
                          ))}
                        </tr>

                        {/* Row: Baños */}
                        <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                          <td className="p-4 font-bold text-gray-600 dark:text-gray-400 text-sm flex items-center gap-2">
                            <Bath className="w-4 h-4 text-gray-500 dark:text-gray-400" /> Baños
                          </td>
                          {comparedProperties.map((prop) => (
                            <td key={prop.id} className="p-4 border-l border-gray-100 dark:border-gray-800 text-sm font-bold text-gray-900 dark:text-gray-100">
                              {prop.baths ? `${prop.baths} ${prop.baths === 1 ? 'baño' : 'baños'}` : 'Sin definir'}
                            </td>
                          ))}
                          {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                            <td key={`empty-ba-${i}`} className="p-4 border-l border-gray-100 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/10 text-center text-gray-300 dark:text-gray-700">—</td>
                          ))}
                        </tr>

                        {/* Row: Tipo */}
                        <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                          <td className="p-4 font-bold text-gray-600 dark:text-gray-400 text-sm">
                            Tipo de Propiedad
                          </td>
                          {comparedProperties.map((prop) => {
                            let typeLabel = prop.type;
                            if (prop.type === 'Apartment') typeLabel = 'Departamento';
                            else if (prop.type === 'House') typeLabel = 'Casa';
                            else if (prop.type === 'Condo') typeLabel = 'Duplex / Barrio Cerrado';
                            else if (prop.type === 'Land') typeLabel = 'Lote / Terreno';
                            return (
                              <td key={prop.id} className="p-4 border-l border-gray-100 dark:border-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-300">
                                {typeLabel}
                              </td>
                            );
                          })}
                          {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                            <td key={`empty-t-${i}`} className="p-4 border-l border-gray-100 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/10 text-center text-gray-300 dark:text-gray-700">—</td>
                          ))}
                        </tr>

                        {/* Row: Ubicación */}
                        <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                          <td className="p-4 font-bold text-gray-600 dark:text-gray-400 text-sm flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-gray-500 dark:text-gray-400" /> Ubicación
                          </td>
                          {comparedProperties.map((prop) => (
                            <td key={prop.id} className="p-4 border-l border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-700 dark:text-gray-300 leading-normal" title={prop.location}>
                              {prop.location}
                            </td>
                          ))}
                          {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                            <td key={`empty-l-${i}`} className="p-4 border-l border-gray-100 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/10 text-center text-gray-300 dark:text-gray-700">—</td>
                          ))}
                        </tr>

                        {/* Section Header: Amenities */}
                        <tr className="bg-slate-50/60 dark:bg-gray-950/45 border-b border-gray-100 dark:border-gray-850">
                          <td colSpan={4} className="p-3 px-4 text-xs font-black text-blue-900 dark:text-blue-400 uppercase tracking-widest bg-gray-50/40 dark:bg-gray-900/20">
                            Equipamiento, Amenities y Comodidades
                          </td>
                        </tr>

                        {/* Unique Features Comparison List */}
                        {allUniqueFeatures.length > 0 ? (
                          allUniqueFeatures.map((feature) => (
                            <tr key={feature} className="border-b border-gray-100 dark:border-gray-800 hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                              <td className="p-3 px-4 font-medium text-gray-500 dark:text-gray-500 dark:text-gray-400 text-xs truncate max-w-[190px]" title={feature}>
                                {feature}
                              </td>
                              {comparedProperties.map((prop) => {
                                const hasFeature = prop.features?.some(
                                  (f) => f.toLowerCase().trim() === feature.toLowerCase().trim()
                                );
                                return (
                                  <td key={prop.id} className="p-3 border-l border-gray-100 dark:border-gray-800 text-left">
                                    {hasFeature ? (
                                      <div className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 px-2.5 py-1 rounded-full text-[11px] font-black border border-emerald-100 dark:border-emerald-900/40">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Si
                                      </div>
                                    ) : (
                                      <span className="text-gray-300 dark:text-gray-650 text-xs ml-3">—</span>
                                    )}
                                  </td>
                                );
                              })}
                              {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                                <td key={`empty-feat-${i}`} className="p-3 border-l border-gray-100 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/10 text-center text-gray-300 dark:text-gray-700">—</td>
                              ))}
                            </tr>
                          ))
                        ) : (
                          <tr className="border-b border-gray-100 dark:border-gray-800">
                            <td colSpan={4} className="p-4 text-center text-xs text-gray-500 dark:text-gray-400 italic">
                              No hay características particulares definidas para comparar.
                            </td>
                          </tr>
                        )}

                        {/* Action Buttons Row */}
                        <tr className="bg-slate-50/30 dark:bg-gray-950/20">
                          <td className="p-4 text-xs font-bold text-gray-400 dark:text-gray-550 uppercase select-none">
                            Acciones de Consulta
                          </td>
                          {comparedProperties.map((prop) => (
                            <td key={prop.id} className="p-4 border-l border-gray-100 dark:border-gray-800 text-center">
                              <div className="flex flex-col gap-2">
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    openPropertyDetail(prop);
                                  }}
                                  className="w-full bg-blue-900 hover:bg-blue-800 text-white font-extrabold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all hover:scale-[1.02]"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Ver Ficha
                                </button>
                                <button
                                  onClick={() => removePropertyFromCompare(prop.id)}
                                  className="text-[10px] text-gray-500 dark:text-gray-400 hover:text-blue-800 dark:hover:text-accent-400 font-bold hover:underline transition-colors block text-center"
                                >
                                  Quitar de la lista
                                </button>
                              </div>
                            </td>
                          ))}
                          {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                            <td key={`empty-act-${i}`} className="p-4 border-l border-gray-100 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-950/10"></td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Mode 2: Cards Side-by-Side Overview */}
                {activeTab === 'cards' && (
                  <div className="flex flex-col md:flex-row justify-start gap-4 md:gap-6 pb-2">
                    {comparedProperties.map((prop) => (
                      <div 
                        key={prop.id} 
                        className="w-full md:flex-1 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col group"
                      >
                        <button 
                          onClick={() => removePropertyFromCompare(prop.id)}
                          className="absolute top-3 right-3 bg-white/90 dark:bg-gray-850/95 hover:bg-white text-gray-500 dark:text-gray-400 hover:text-blue-800 p-1.5 rounded-full shadow-md z-10 transition-all border border-gray-200 dark:border-gray-700"
                          title="Eliminar de comparación"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        
                        <div className="h-44 rounded-xl overflow-hidden mb-4 relative bg-gray-100 dark:bg-gray-800">
                          <img 
                            src={prop.imageUrl || 'https://via.placeholder.com/800x600'} 
                            alt={prop.title} 
                            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" 
                          />
                        </div>
                        
                        <div className="mb-4 flex-grow">
                          <span className="text-[9px] font-black text-blue-900 dark:text-blue-400 uppercase tracking-widest block mb-1">
                            {prop.type === 'Apartment' ? 'Departamento' : prop.type === 'House' ? 'Casa' : 'Propiedad'}
                          </span>
                          <h3 className="text-sm font-bold text-gray-900 dark:text-white leading-tight mb-2 line-clamp-2 h-10">
                            {prop.title}
                          </h3>
                          <p className="text-xl font-black text-blue-900 dark:text-blue-400 leading-none">
                            {formatPrice(prop.price, prop.currency)}
                          </p>
                        </div>

                        <div className="space-y-3.5 border-t border-gray-100 dark:border-gray-800 pt-4 mb-5 text-xs">
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-850 pb-2">
                            <span className="font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-blue-900 dark:text-blue-400" /> Ubicación
                            </span>
                            <span className="font-semibold text-gray-900 dark:text-gray-150 truncate max-w-[130px]" title={prop.location}>
                              {prop.location.split(',')[0]}
                            </span>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-850 pb-2">
                            <span className="font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                              <Bed className="w-3.5 h-3.5 text-blue-900 dark:text-blue-400" /> Dormitorios
                            </span>
                            <span className="font-bold text-gray-900 dark:text-gray-100">{prop.beds || '—'}</span>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-850 pb-2">
                            <span className="font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                              <Bath className="w-3.5 h-3.5 text-blue-900 dark:text-blue-400" /> Baños
                            </span>
                            <span className="font-bold text-gray-900 dark:text-gray-100">{prop.baths || '—'}</span>
                          </div>
                          <div className="flex justify-between items-center pb-1">
                            <span className="font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                              <Expand className="w-3.5 h-3.5 text-blue-900 dark:text-blue-400" /> Superficie
                            </span>
                            <span className="font-bold text-gray-900 dark:text-gray-100">{prop.sqft ? `${prop.sqft} m²` : 'Consultar'}</span>
                          </div>
                        </div>

                        <button 
                          onClick={() => {
                            setIsOpen(false);
                            openPropertyDetail(prop);
                          }}
                          className="w-full bg-blue-900 hover:bg-blue-800 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all mt-auto shadow-sm"
                        >
                          <Eye className="w-4 h-4" /> Ver Ficha Detallada
                        </button>
                      </div>
                    ))}

                    {/* Empty state slots for visual consistency if less than 3 */}
                    {Array.from({ length: Math.max(0, 3 - comparedProperties.length) }).map((_, i) => (
                      <div 
                        key={`empty-slot-${i}`} 
                        className="hidden md:flex flex-col items-center justify-center w-full md:flex-1 bg-gray-50/50 dark:bg-gray-950/20 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl p-6 text-center select-none"
                      >
                        <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-full flex items-center justify-center shadow-sm border border-gray-100 dark:border-gray-800 mb-3 text-gray-300 dark:text-gray-400">
                          +
                        </div>
                        <p className="text-xs font-bold text-gray-500 dark:text-gray-400">Espacio Disponible</p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 max-w-[160px]">
                          Podés agregar hasta {3 - comparedProperties.length} propiedades más desde la grilla de búsqueda.
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Footer notice */}
              <div className="bg-gray-50 dark:bg-gray-950 p-4 border-t border-gray-100 dark:border-gray-850 flex flex-col sm:flex-row justify-between items-center gap-2 text-center sm:text-left select-none">
                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
                  * Las especificaciones, superficies y precios comparados son provistos directamente por el agente de {BRAND.name}.
                </p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold hidden md:block">
                  Soporta scroll horizontal en dispositivos móviles
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
