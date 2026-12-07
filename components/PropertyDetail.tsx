import React, { useState, useEffect } from 'react';
import { formatPrice } from '../utils/format';
import { Property, Agent, openLightbox } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, MapPin, Bed, Bath, Move, Share2, Printer, 
  CheckCircle, Phone, MessageCircle, ChevronLeft, ChevronRight, 
  Maximize2, Instagram, Facebook, Linkedin, Link2, Check,
  Sparkles, Expand, Shrink
} from 'lucide-react';
import { getPublicProperties as getProperties } from '../services/dataService';
import { PropertyCard } from './PropertyCard';
import { BRAND } from '../config/brand';
import { crm } from '../services/crmStore';
import { agentForPropertyName } from '../services/agentProfiles';
import { useAgentProfiles } from '../services/agentProfiles';
import { AgentPublicCard } from './AgentProfileEditor';
import { usePropertySeoHead } from './PropertySeoHead';
import { propertyUrl } from '../utils/propertySeo';
import { ClipboardList, Tag } from 'lucide-react';

interface PropertyDetailProps {
  property: Property;
  onBack: () => void;
  onPropertyClick: (property: Property) => void;
}

export const PropertyDetail: React.FC<PropertyDetailProps> = ({ property, onBack, onPropertyClick }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  // Perfil actualizado del agente responsable (lo edita desde "Mi perfil" del panel).
  useAgentProfiles();
  const profile = agentForPropertyName(property.agent.name);
  // Sin agente asignado, la ficha muestra el contacto de la inmobiliaria.
  const hasAgent = property.hasAgent !== false && !!property.agent?.name;
  const agent: Agent = !hasAgent
    ? { id: '', name: BRAND.name, photo: BRAND.logoUrl, phone: BRAND.phone.display, whatsapp: BRAND.whatsapp, role: 'Atención al cliente', email: BRAND.emails.contact, location: '', listingsCount: 0 }
    : profile || { id: '', name: property.agent.name, photo: property.agent.photo, phone: property.agent.phone, role: 'Agente Inmobiliario', email: '', location: '', listingsCount: 0 };
  // Título, descripción, miniatura y datos estructurados para Google.
  usePropertySeoHead(property);
  const altFor = (i: number) =>
    (i === 0 && property.seo?.imageAlt) || property.seo?.galleryAlts?.[i] || `${property.title} - Vista ${i + 1}`;
  const [recommended, setRecommended] = useState<Property[]>([]);
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [instagramNotification, setInstagramNotification] = useState(false);
  const [imageFit, setImageFit] = useState<'cover' | 'contain'>('contain');
  const [autoEnhance, setAutoEnhance] = useState(false);

  // Use property.images if available, otherwise fallback to imageUrl inside an array
  const galleryImages = property.images && property.images.length > 0 
    ? property.images 
    : [property.imageUrl];

  useEffect(() => {
    // Reset image index when switching properties
    setCurrentImageIndex(0);
    crm.countView(property.id);
    
    let isMounted = true;
    const loadRecommended = async () => {
      try {
        const allProps = await getProperties();
        if (!isMounted) return;
        
        // Filter out current property
        const candidates = allProps.filter(p => p.id !== property.id);
        
        // Score based on matches: same operation, same type, same city
        const scored = candidates.map(p => {
          let score = 0;
          if (p.operation === property.operation) score += 3;
          if (p.type === property.type) score += 2;
          if (p.location.split(',')[0].trim() === property.location.split(',')[0].trim()) score += 1;
          return { prop: p, score };
        });
        
        // Sort descending, filter top 3
        const sorted = scored
          .sort((a, b) => b.score - a.score)
          .map(x => x.prop)
          .slice(0, 3);
          
        setRecommended(sorted);
      } catch (err) {
        console.error('Error loading recommended properties:', err);
      }
    };
    
    loadRecommended();
    return () => {
      isMounted = false;
    };
  }, [property.id]);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
  };

  const selectImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  const handleMainImageClick = () => {
    openLightbox(galleryImages, currentImageIndex, property.title);
  };

  const shareUrl = propertyUrl(property);

  // Enlaces de Google Maps a partir de las coordenadas de la propiedad.
  const coords = property.coordinates ? `${property.coordinates.lat},${property.coordinates.lng}` : '';
  const mapsQuery = coords || `${property.location}, Neuquén`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapsQuery)}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapsQuery)}&z=15&output=embed`;
  const shareText = `Mira esta propiedad en ${BRAND.name}: ${property.title}`;
  
  const shareLinks = {
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleInstagramShare = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setInstagramNotification(true);
      setTimeout(() => setInstagramNotification(false), 3500);
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="animate-fade-in pb-28 lg:pb-20">
      {/* Contextual Integrated Back & Breadcrumb */}
      <div className="container mx-auto px-4 pt-2 md:pt-3 pb-1 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:text-blue-900 dark:hover:text-blue-400 hover:border-blue-900/30 dark:hover:border-blue-400/40 shadow-sm text-xs sm:text-sm font-bold transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Volver atrás</span>
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 font-medium truncate max-w-md">
          <span>{property.operation === 'Sale' ? 'Venta' : 'Alquiler'}</span>
          <span>/</span>
          <span className="truncate text-gray-800 dark:text-gray-200 font-semibold">{property.title}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 mt-4 md:mt-6">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Column: Images & Details */}
          <div className="lg:w-2/3">
            
            {/* Gallery Component */}
            <div className="mb-6 md:mb-8 select-none">
              {/* Main Image Stage */}
              <div 
                className="relative rounded-2xl overflow-hidden shadow-xl h-[280px] sm:h-[420px] md:h-[540px] bg-slate-950 group flex flex-col justify-between border border-gray-200 dark:border-gray-800"
                title="Haga clic para ampliar imagen"
              >
                {/* Background Layer: Blurred image for visual depth and padding-fill */}
                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                  <img 
                    src={galleryImages[currentImageIndex]} 
                    alt="" 
                    aria-hidden="true"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover blur-2xl opacity-30 scale-105"
                  />
                </div>

                {/* Top Action Bar (Inside the Stage) */}
                <div className="relative z-10 w-full p-3 sm:p-4 flex justify-between items-center bg-gradient-to-b from-black/65 via-black/30 to-transparent">
                  <div className="flex gap-2">
                    <span className="bg-accent-600 text-blue-950 font-bold py-1.5 px-3 rounded-lg text-xs uppercase shadow-sm">
                      {property.operation === 'Sale' ? 'En Venta' : 'En Alquiler'}
                    </span>
                    {autoEnhance && (
                      <span className="bg-blue-700 text-white font-bold py-1.5 px-2.5 rounded-lg text-xs uppercase flex items-center gap-1 shadow-sm">
                        <Sparkles className="w-3.5 h-3.5" /> HD
                      </span>
                    )}
                  </div>

                  <div className="flex gap-1.5 sm:gap-2" onClick={(e) => e.stopPropagation()}>
                    {/* Auto-Enhance Switch */}
                    <button
                      type="button"
                      onClick={() => setAutoEnhance(!autoEnhance)}
                      className={`min-h-[40px] min-w-[40px] py-1.5 px-2.5 sm:px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 backdrop-blur-md shadow border ${
                        autoEnhance 
                          ? 'bg-blue-650/90 text-white border-blue-500' 
                          : 'bg-black/45 text-gray-200 border-white/15 hover:bg-black/65 hover:text-white'
                      }`}
                      title="Auto-Mejorar iluminación y nitidez"
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${autoEnhance ? 'text-yellow-300' : ''}`} />
                      <span className="hidden sm:inline">Auto-Mejora</span>
                    </button>

                    {/* Image Aspect ratio Fit / Cover */}
                    <button
                      type="button"
                      onClick={() => setImageFit(imageFit === 'contain' ? 'cover' : 'contain')}
                      className="min-h-[40px] min-w-[40px] py-1.5 px-2.5 sm:px-3 bg-black/45 hover:bg-black/65 text-gray-200 hover:text-white rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 backdrop-blur-md border border-white/15 shadow"
                      title={imageFit === 'contain' ? 'Expandir imagen (Rellenar)' : 'Ajustar imagen (Proporción original)'}
                    >
                      {imageFit === 'contain' ? <Expand className="w-3.5 h-3.5" /> : <Shrink className="w-3.5 h-3.5" />}
                      <span className="hidden sm:inline">{imageFit === 'contain' ? 'Rellenar' : 'Ajustar'}</span>
                    </button>

                    {/* Expand Button */}
                    <button
                      type="button"
                      onClick={handleMainImageClick}
                      className="min-h-[40px] min-w-[40px] bg-black/45 hover:bg-black/65 text-white p-2 rounded-full backdrop-blur-md border border-white/15 transition-all flex items-center justify-center shadow"
                      title="Pantalla Completa / Visor"
                      aria-label="Abrir galería en pantalla completa"
                    >
                      <Maximize2 className="w-4 h-4 text-gray-150" />
                    </button>
                  </div>
                </div>

                {/* Main Interactive Stage Area */}
                <div 
                  onClick={handleMainImageClick}
                  className="flex-grow w-full relative flex items-center justify-center overflow-hidden cursor-zoom-in px-2 sm:px-4 py-1"
                >
                  <AnimatePresence mode="wait">
                    <motion.img 
                      key={currentImageIndex}
                      src={galleryImages[currentImageIndex]} 
                      alt={altFor(currentImageIndex)}
                      title={property.seo?.imageTitle}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`max-w-full max-h-full rounded-lg transition-all duration-300 shadow-md ${
                        imageFit === 'cover' ? 'w-full h-full object-cover' : 'object-contain'
                      }`}
                      style={{
                        filter: autoEnhance 
                          ? 'brightness(1.08) contrast(1.03) saturate(1.06)' 
                          : 'none',
                        backfaceVisibility: 'hidden'
                      }}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                    />
                  </AnimatePresence>

                  {/* Navigation Arrows (always accessible on touch mobile, hover reveal on desktop) */}
                  {galleryImages.length > 1 && (
                    <>
                      <button 
                        type="button"
                        onClick={(e) => { e.stopPropagation(); prevImage(); }}
                        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center bg-black/55 hover:bg-white text-white hover:text-black rounded-full shadow-lg opacity-85 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 z-10 border border-white/15 active:scale-90 dark:hover:text-white"
                        aria-label="Imagen anterior"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      
                      <button 
                        type="button"
                        onClick={(e) => { e.stopPropagation(); nextImage(); }}
                        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center bg-black/55 hover:bg-white text-white hover:text-black rounded-full shadow-lg opacity-85 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 z-10 border border-white/15 active:scale-90 dark:hover:text-white"
                        aria-label="Imagen siguiente"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Bottom Overlay Info */}
                <div className="relative z-10 w-full p-3 sm:p-4 flex justify-between items-end bg-gradient-to-t from-black/65 to-transparent pointer-events-none">
                  <p className="text-[11px] text-gray-200 font-medium hidden sm:block">
                    Clic para abrir visor interactivo (Soporta zoom y pantalla completa)
                  </p>
                  <p className="text-[11px] text-gray-200 font-medium sm:hidden">
                    Tocá la foto para ampliar
                  </p>
                  <div className="bg-black/60 text-white px-3 py-1 rounded-full text-xs font-bold border border-white/10 tabular-nums">
                    {currentImageIndex + 1} / {galleryImages.length}
                  </div>
                </div>
              </div>

              {/* Thumbnails */}
              {galleryImages.length > 1 && (
                <div className="flex gap-2.5 mt-3 overflow-x-auto pb-2 scrollbar-hide snap-x">
                  {galleryImages.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => selectImage(idx)}
                      className={`relative flex-shrink-0 w-18 h-18 sm:w-22 sm:h-22 rounded-xl overflow-hidden border-2 transition-all duration-200 snap-center shadow-sm ${
                        currentImageIndex === idx 
                          ? 'border-blue-900 ring-2 ring-blue-900/30 scale-[0.98]' 
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={altFor(idx)} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="w-16 h-16 sm:w-20 sm:h-20 object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mb-6 animate-fade-in">
              <span className="text-[10px] bg-accent-50 text-blue-800 dark:text-accent-400 font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider border border-accent-100 inline-block mb-2">
                📍 Ubicación disponible
              </span>
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3 tracking-tight dark:text-white">{property.title}</h1>
              
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-gray-50/50 p-3.5 rounded-xl border border-gray-150 text-gray-600 text-sm md:text-base dark:bg-gray-950/50 dark:text-gray-300 dark:border-gray-800">
                <div className="flex items-center gap-2 font-medium text-gray-800 dark:text-gray-100">
                  <MapPin className="w-5 h-5 text-blue-800 dark:text-accent-400 shrink-0 animate-bounce" />
                  <span>{property.address ? `${property.address}, ` : ''}{property.location}</span>
                </div>
                
                <div className="flex items-center gap-2 sm:border-l sm:border-gray-350 sm:pl-3">
                  <a 
                    href={mapsUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-950 rounded-lg transition-all border border-emerald-250/60 active:scale-95 shadow-sm"
                    title="Visualizar ubicación en Google Maps"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    Ver en Google Maps
                  </a>
                </div>
              </div>
            </div>

            {/* Mobile-Only Accent Action Panel & Pricing */}
            <div className="lg:hidden bg-white border border-gray-150 rounded-xl p-5 shadow-sm mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 dark:bg-gray-900 dark:border-gray-800">
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Precio de Lista</span>
                <p className="text-3xl font-extrabold text-blue-900 mt-0.5">{formatPrice(property.price, property.currency)}</p>
              </div>
              <div className="flex w-full sm:w-auto gap-2.5">
                <a 
                  href={`https://wa.me/${(agent.whatsapp || agent.phone).replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hola ' + agent.name + ', quisiera consultar sobre la propiedad: ' + property.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none text-center bg-green-600 hover:bg-green-500 active:scale-95 text-white font-bold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
                >
                  <MessageCircle className="w-5 h-5 fill-current" />
                  WhatsApp
                </a>
                <a 
                  href={`tel:${agent.phone.replace(/[^\d+]/g, '')}`}
                  className="flex-1 sm:flex-none text-center border-2 border-blue-900 text-blue-900 font-bold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 transition-all hover:bg-blue-50"
                >
                  <Phone className="w-4 h-4" />
                  Llamar
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 py-6 border-t border-b border-gray-200 mb-8 dark:border-gray-700">
              <div className="flex items-center text-gray-700 dark:text-gray-200">
                <Bed className="w-6 h-6 mr-2 text-blue-900" />
                <span className="font-semibold text-xl">{property.beds}</span>
                <span className="ml-1 text-gray-500 dark:text-gray-400">Dormitorios</span>
              </div>
              <div className="flex items-center text-gray-700 dark:text-gray-200">
                <Bath className="w-6 h-6 mr-2 text-blue-900" />
                <span className="font-semibold text-xl">{property.baths}</span>
                <span className="ml-1 text-gray-500 dark:text-gray-400">Baños</span>
              </div>
              <div className="flex items-center text-gray-700 dark:text-gray-200">
                <Move className="w-6 h-6 mr-2 text-blue-900" />
                <span className="font-semibold text-xl">{property.sqft}</span>
                <span className="ml-1 text-gray-500 dark:text-gray-400">m² Totales</span>
              </div>
            </div>

            <div className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 dark:text-white">Descripción</h2>
              {property.tags && property.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4" aria-label="Etiquetas">
                  {property.tags.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-900 ring-1 ring-blue-200 dark:bg-blue-950 dark:text-accent-300 dark:ring-blue-900">
                      <Tag className="w-3 h-3" /> {t}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-gray-700 leading-relaxed whitespace-pre-line text-lg dark:text-gray-200">
                {property.description}
                <br /><br />
                {`La propiedad se ubica en ${property.location}${property.address ? ` (${property.address})` : ''} y cuenta con ${property.sqft} m²${property.beds > 0 ? `, ${property.beds} ${property.beds === 1 ? 'dormitorio' : 'dormitorios'}` : ''}${property.baths > 0 ? ` y ${property.baths} ${property.baths === 1 ? 'baño' : 'baños'}` : ''}. Coordiná una visita con nuestro equipo para conocerla y recibir asesoramiento personalizado.`}
              </p>
            </div>

            <div className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 dark:text-white">Características</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                {property.features.map((feature, idx) => (
                  <div
                    key={idx}
                    className="group flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 bg-white border-blue-200 shadow-sm hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 dark:bg-gray-900 dark:border-gray-700 dark:shadow-none dark:hover:border-accent-600 dark:hover:bg-gray-800"
                  >
                    <span className="flex items-center justify-center w-10 h-10 rounded-lg shrink-0 bg-blue-50 text-blue-800 ring-1 ring-blue-100 group-hover:bg-blue-900 group-hover:text-white transition-colors dark:bg-blue-950 dark:text-accent-400 dark:ring-blue-900 dark:group-hover:bg-accent-500 dark:group-hover:text-blue-950">
                      <CheckCircle className="w-5 h-5" />
                    </span>
                    <span className="font-semibold leading-snug text-gray-800 dark:text-gray-100">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {property.requirements && property.requirements.length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold text-gray-900 mb-2 dark:text-white">
                  {property.operation === 'Rent' ? 'Requisitos para alquilar' : 'Requisitos para comprar'}
                </h2>
                <p className="text-gray-600 mb-4 dark:text-gray-300">Tené a mano esta documentación para agilizar la operación.</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {property.requirements.map((r) => (
                    <li key={r.name} className="flex items-start gap-3 p-4 rounded-xl border bg-white border-blue-200 shadow-sm dark:bg-gray-900 dark:border-gray-700">
                      <span className="flex items-center justify-center w-9 h-9 rounded-lg shrink-0 bg-blue-50 text-blue-800 ring-1 ring-blue-100 dark:bg-blue-950 dark:text-accent-400 dark:ring-blue-900">
                        <ClipboardList className="w-4 h-4" />
                      </span>
                      <span>
                        <span className="block font-semibold text-gray-800 dark:text-gray-100">{r.name}</span>
                        {r.detail && <span className="block text-sm text-gray-600 dark:text-gray-300">{r.detail}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Ubicación en Google Maps */}
            <div className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-2 dark:text-white">Ubicación</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-800 dark:text-accent-400 shrink-0" />
                {property.address ? `${property.address}, ` : ''}{property.location}, Neuquén
              </p>
              <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm h-[320px] bg-gray-100 dark:bg-gray-900">
                <iframe
                  title={`Mapa de ${property.title}`}
                  src={mapsEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
              <div className="flex flex-wrap gap-3 mt-4">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold text-white bg-blue-900 hover:bg-blue-800 transition-colors"
                >
                  <MapPin className="w-4 h-4" /> Abrir en Google Maps
                </a>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-100 transition-colors dark:text-accent-400 dark:bg-blue-950/50 dark:border-blue-900 dark:hover:bg-blue-950"
                >
                  Cómo llegar
                </a>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">La ubicación es aproximada. La dirección exacta se informa al coordinar la visita.</p>
            </div>
          </div>

          {/* Right Column: Price & Agent */}
          <div className="lg:w-1/3">
            <div className="sticky top-24 space-y-6">
              {/* Price Card */}
              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 dark:bg-gray-900 dark:border-gray-800">
                <div className="mb-4">
                  <span className="text-gray-500 text-sm uppercase tracking-wide font-semibold dark:text-gray-400">Precio de lista</span>
                  <div className="text-4xl font-bold text-blue-900 mt-1">
                    {formatPrice(property.price, property.currency)}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowShare(!showShare)}
                    className={`flex-1 border rounded-lg py-2 flex items-center justify-center font-semibold transition-all ${
                      showShare 
                        ? 'bg-blue-900 border-blue-900 text-white shadow-md' 
                        : 'border-gray-300 text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Share2 className="w-4 h-4 mr-2" /> Compartir
                  </button>
                  <button 
                    onClick={handlePrint}
                    className="flex-1 border border-gray-300 rounded-lg py-2 flex items-center justify-center text-gray-600 hover:bg-gray-50 font-semibold transition-colors dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-800"
                  >
                    <Printer className="w-4 h-4 mr-2" /> Imprimir
                  </button>
                </div>

                {/* Social Share Drawer */}
                {showShare && (
                  <div className="mt-5 pt-5 border-t border-gray-100 animate-fade-in font-sans dark:border-gray-800">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Compartir publicación</p>
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      {/* WhatsApp */}
                      <a 
                        href={shareLinks.whatsapp} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-1 justify-center p-2 rounded-xl bg-green-50 hover:bg-green-100 text-green-600 hover:text-green-700 active:scale-95 transition-all"
                        title="WhatsApp"
                      >
                        <MessageCircle className="w-5 h-5 fill-current" />
                        <span className="text-[10px] font-semibold">WhatsApp</span>
                      </a>
                      
                      {/* Facebook */}
                      <a 
                        href={shareLinks.facebook} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-1 justify-center p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 active:scale-95 transition-all"
                        title="Facebook"
                      >
                        <Facebook className="w-5 h-5 fill-current" />
                        <span className="text-[10px] font-semibold">Facebook</span>
                      </a>

                      {/* LinkedIn */}
                      <a 
                        href={shareLinks.linkedin} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-1 justify-center p-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0077b5] hover:text-[#006294] active:scale-95 transition-all"
                        title="LinkedIn"
                      >
                        <Linkedin className="w-5 h-5 fill-current" />
                        <span className="text-[10px] font-semibold">LinkedIn</span>
                      </a>

                      {/* Instagram Help */}
                      <button 
                        onClick={handleInstagramShare}
                        className="flex flex-col items-center gap-1 justify-center p-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-600 hover:text-pink-700 active:scale-95 transition-all"
                        title="Historias de Instagram"
                      >
                        <Instagram className="w-5 h-5" />
                        <span className="text-[10px] font-semibold">Instagram</span>
                      </button>
                    </div>

                    {/* Copy Box */}
                    <div className="relative flex items-center bg-gray-50 border border-gray-200 rounded-lg p-1 dark:bg-gray-950 dark:border-gray-700">
                      <input 
                        type="text" 
                        readOnly 
                        value={shareUrl} 
                        className="bg-transparent text-xs text-gray-500 px-2 py-1.5 focus:outline-none flex-grow truncate select-all dark:text-gray-400"
                      />
                      <button 
                        onClick={handleCopyLink}
                        className={`text-xs font-bold px-3 py-1.5 rounded-md transition-all flex items-center gap-1 shrink-0 ${
                          copied 
                            ? 'bg-green-650 text-white' 
                            : 'bg-blue-900 hover:bg-blue-800 text-white'
                        }`}
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Listo
                          </>
                        ) : (
                          <>
                            <Link2 className="w-3.5 h-3.5" />
                            Copiar
                          </>
                        )}
                      </button>
                    </div>
                    
                    {instagramNotification && (
                      <p className="text-[10px] text-pink-600 font-semibold mt-1.5 animate-pulse text-center">
                        📸 ¡Enlace copiado! Ya puedes pegarlo en tus Historias o MDs de Instagram.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Agent Card */}
              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 overflow-hidden relative dark:bg-gray-900 dark:border-gray-800">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-900 to-accent-600"></div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 dark:text-white">{hasAgent ? 'Contactar al Agente' : 'Contactar a la inmobiliaria'}</h3>
                <AgentPublicCard agent={agent} propertyTitle={property.title} />
                <div className="mt-3">
                  <ContactAgentForm property={property} />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Seccion Propiedades Recomendadas */}
      {recommended.length > 0 && (
        <div className="container mx-auto px-4 mt-16 border-t border-gray-100 pt-12 dark:border-gray-800">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
            <div>
              <span className="text-xs font-bold text-blue-800 dark:text-accent-400 uppercase tracking-widest">Opciones similares</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-blue-900 mt-1">Propiedades Recomendadas</h2>
              <p className="text-gray-500 mt-1 dark:text-gray-400">Otras propiedades que coinciden con tus criterios de búsqueda en la región</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recommended.map((item) => (
              <PropertyCard 
                key={item.id} 
                property={item} 
                onClick={onPropertyClick} 
              />
            ))}
          </div>
        </div>
      )}
      {/* Sticky Bottom Actions Bar (On Mobiles Only - hidden on LG) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 py-3 px-4 pb-safe flex justify-between items-center shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase leading-none">Precio</span>
          <span className="text-lg sm:text-xl font-extrabold text-blue-900 dark:text-blue-400 leading-tight mt-0.5 tabular-nums">
            {formatPrice(property.price, property.currency)}
          </span>
        </div>
        
        <div className="flex gap-2">
          <a
            href={`tel:${agent.phone.replace(/[^\d+]/g, '')}`}
            className="min-h-[44px] min-w-[44px] border border-blue-900 dark:border-blue-400 text-blue-900 dark:text-blue-400 font-bold px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
            aria-label="Llamar al agente"
          >
            <Phone className="w-4 h-4" />
          </a>
          <a
            href={`https://wa.me/${(agent.whatsapp || agent.phone).replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hola ' + agent.name + ', quisiera realizar una consulta por la propiedad: ' + property.title)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] bg-green-600 hover:bg-green-500 active:scale-95 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition-all uppercase tracking-wider"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            Contactar
          </a>
        </div>
      </div>
    </div>
  );
};
/** Formulario "Enviar mensaje" de la ficha. En la demo, la consulta llega al panel (Formularios web y CRM). */
const ContactAgentForm: React.FC<{ property: Property }> = ({ property }) => {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ nombre: '', email: '', tel: '', mensaje: `Hola, me interesa "${property.title}". ¿Está disponible para visitar?` });
  const field = 'w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100 dark:bg-gray-950 dark:border-gray-700 dark:text-gray-100 dark:focus:border-accent-500 dark:focus:ring-accent-900';

  if (sent) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
        <b className="block mb-1">¡Consulta enviada!</b>
        Un asesor te va a contactar a la brevedad.
        <button type="button" onClick={() => { setSent(false); setOpen(false); }} className="block mt-2 font-bold underline">Enviar otra consulta</button>
      </div>
    );
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="w-full border-2 border-blue-900 text-blue-900 font-bold py-3 px-4 rounded-lg flex items-center justify-center hover:bg-blue-50 transition-colors dark:border-accent-500 dark:text-accent-400 dark:hover:bg-blue-950">
        Enviar Mensaje
      </button>
    );
  }
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        crm.submitForm({ form: 'Contacto de propiedad', nombre: form.nombre, email: form.email, tel: form.tel, mensaje: form.mensaje, prop: property.id, pagina: `/propiedad/${property.id}` });
        setSent(true);
      }}
      className="space-y-2.5 pt-1"
    >
      <input className={field} required placeholder="Nombre y apellido" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} />
      <input className={field} required type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      <input className={field} type="tel" placeholder="Teléfono (opcional)" value={form.tel} onChange={e => setForm({ ...form, tel: e.target.value })} />
      <textarea className={`${field} min-h-[90px]`} value={form.mensaje} onChange={e => setForm({ ...form, mensaje: e.target.value })} />
      <button type="submit" className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 px-4 rounded-lg transition-colors dark:bg-accent-500 dark:text-blue-950 dark:hover:bg-accent-400">Enviar consulta</button>
    </form>
  );
};
