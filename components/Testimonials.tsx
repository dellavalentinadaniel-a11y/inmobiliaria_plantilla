import React from 'react';
import { Star, Quote, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { BRAND, mapsSearchUrl } from '../config/brand';

const testimonials = [
  {
    name: 'Mariano Silva',
    role: 'Inquilino en Neuquén',
    content: 'Excelente atención y asesoramiento de principio a fin. Súper profesionales a la hora de buscar y alquilar una propiedad.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
    stars: 5,
    date: 'Hace 3 meses'
  },
  {
    name: 'Gustavo Benítez',
    role: 'Propietario en Santa Genoveva',
    content: `Excelente atención de todo el equipo de ${BRAND.name}. Son muy profesionales, cordiales y transparentes. Totalmente recomendados.`,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
    stars: 5,
    date: 'Hace 5 meses'
  },
  {
    name: 'Sofía Pereyra',
    role: 'Alquiler Temporario',
    content: 'Excelente experiencia alquilando con ellos. Siempre predispuestos, responden rápido a cualquier duda o inconveniente en la propiedad.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
    stars: 5,
    date: 'Hace 1 mes'
  },
  {
    name: 'Facundo Rossi',
    role: 'Inversor / Propietario',
    content: 'La mejor inmobiliaria de Neuquén Capital. Atención de primera, confiables, eficientes y muy claros con todos los contratos de alquiler.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
    stars: 5,
    date: 'Hace 6 meses'
  },
  {
    name: 'Laura Gutiérrez',
    role: 'Inquilina en Centro',
    content: 'Atención personalizada impecable, súper atentos y cordiales en todo el proceso de tasación y firma del contrato de alquiler. Altamente recomendables.',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80',
    stars: 5,
    date: 'Hace 2 meses'
  },
  {
    name: 'Silvina Valenzuela',
    role: 'Propietaria Departamento',
    content: `Alquilé mi unidad a través de ${BRAND.name} y el trato fue impecable. Sumamente profesionales, cumplidores y atentos a cada detalle del inmueble.`,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
    stars: 5,
    date: 'Hace 4 meses'
  }
];

export const Testimonials: React.FC = () => {
  return (
    <section className="py-14 md:py-24 bg-gray-50 dark:bg-gray-950/40 overflow-hidden" id="testimonials">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10 md:mb-12">
          <span className="text-blue-800 dark:text-accent-400 font-black uppercase tracking-[0.2em] text-xs mb-3 block">Confianza Real</span>
          <h2 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-3 [text-wrap:balance]">Lo que dicen nuestros clientes</h2>
          <p className="text-gray-500 dark:text-gray-400 text-base md:text-lg max-w-2xl mx-auto mb-6">Experiencias reales de personas que ya encontraron su lugar ideal con nosotros en Neuquén.</p>
          
          {/* Real Google Maps Rating Highlights */}
          <div className="inline-flex flex-col sm:flex-row items-center gap-3 sm:gap-4 bg-white dark:bg-gray-900 px-5 py-3.5 rounded-2xl sm:rounded-3xl shadow-sm border border-gray-150/80 dark:border-gray-800 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-black text-gray-900 dark:text-white tabular-nums">4.8</span>
              <div className="flex flex-col items-start leading-none">
                <div className="flex space-x-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-[11px] text-gray-500 dark:text-gray-400 font-bold mt-1">EXCELENTE COMPAÑÍA</span>
              </div>
            </div>
            <div className="hidden sm:block w-px h-8 bg-gray-200 dark:bg-gray-700" />
            <div className="text-center sm:text-left">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Calificación promedio basada en opiniones reales en Google Maps</p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 mt-1">
                <a 
                  href="https://share.google/vUGfB2KdMJusu86WA" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-xs font-black text-blue-800 dark:text-accent-400 hover:text-blue-800 inline-flex items-center gap-1 leading-none transition-colors py-1"
                >
                  Reseñas Compartidas <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <span className="text-gray-300 hidden sm:inline">|</span>
                <a 
                  href={mapsSearchUrl()} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-xs font-black text-blue-900 dark:text-blue-400 hover:text-blue-700 inline-flex items-center gap-1 leading-none transition-colors py-1"
                >
                  Ver todas en Google <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
          <p className="md:hidden text-[11px] text-gray-400 font-medium mt-2">
            Deslizá lateralmente para ver más reseñas
          </p>
        </div>

        {/* Horizontal snap-carousel on mobile, 2-3 col grid on desktop */}
        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 max-w-6xl mx-auto overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-4 md:pb-0 -mx-4 px-4 md:mx-auto md:px-0 scrollbar-hide">
          {testimonials.map((t, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: idx * 0.04 }}
              className="w-[82vw] sm:w-[360px] md:w-auto flex-shrink-0 snap-center bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-3xl shadow-md md:shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-800 flex flex-col items-center text-center relative group hover:border-blue-200/80 transition-all duration-300"
            >
              <Quote className="absolute top-5 left-5 w-8 h-8 text-gray-100 dark:text-gray-800 opacity-70 pointer-events-none" />
              
              {/* Google Maps label */}
              <div className="absolute top-5 right-5 flex items-center gap-1 bg-accent-50 dark:bg-accent-950/30 text-blue-800 dark:text-accent-400 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                Google Maps
              </div>

              <div className="relative mb-5 mt-2">
                <img
                  src={t.avatar}
                  alt={t.name}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover shadow-md border-2 border-white dark:border-gray-800"
                />
                <div className="absolute -bottom-1 -right-1 bg-accent-600 p-1.5 rounded-lg text-blue-950 shadow-sm">
                  <Star className="w-2.5 h-2.5 fill-white text-white" />
                </div>
              </div>

              <div className="flex space-x-1 mb-3">
                {[...Array(t.stars)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              <p className="text-gray-600 dark:text-gray-300 italic leading-relaxed text-sm mb-5 flex-grow">
                "{t.content}"
              </p>

              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 w-full">
                <h4 className="font-extrabold text-gray-900 dark:text-white text-base tracking-tight">{t.name}</h4>
                <div className="flex justify-between items-center mt-2 px-1">
                  <span className="text-blue-800 dark:text-accent-400 text-[10px] font-black uppercase tracking-wider">{t.role}</span>
                  <span className="text-gray-500 dark:text-gray-400 text-[10px] uppercase font-bold">{t.date}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-8 md:mt-12">
          <a
            href={mapsSearchUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[48px] bg-gradient-to-r from-blue-950 to-slate-900 hover:from-blue-900 hover:to-slate-800 text-white font-extrabold text-sm md:text-base px-7 py-3.5 rounded-2xl shadow-md hover:shadow-lg active:scale-95 transition-all text-center"
          >
            Escribir Reseña en Google Maps
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
