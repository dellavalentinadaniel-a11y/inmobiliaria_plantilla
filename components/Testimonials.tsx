import React from 'react';
import { Star, Quote, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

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
    content: 'Excelente atención de todo el equipo de Roos Propiedades. Son muy profesionales, cordiales y transparentes. Totalmente recomendados.',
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
    content: 'Alquilé mi unidad a través de Roos Propiedades y el trato fue impecable. Sumamente profesionales, cumplidores y atentos a cada detalle del inmueble.',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
    stars: 5,
    date: 'Hace 4 meses'
  }
];

export const Testimonials: React.FC = () => {
  return (
    <section className="py-24 bg-gray-50 overflow-hidden" id="testimonials">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-red-600 font-black uppercase tracking-[0.2em] text-xs mb-4 block">Confianza Real</span>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-4">Lo que dicen nuestros clientes</h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto mb-6">Experiencias reales de personas que ya encontraron su lugar ideal con nosotros en Neuquén.</p>
          
          {/* Real Google Maps Rating Highlights */}
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 bg-white px-6 py-4 rounded-3xl shadow-sm border border-gray-150/80 mb-6">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-black text-gray-900">4.8</span>
              <div className="flex flex-col items-start leading-none">
                <div className="flex space-x-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-[11px] text-gray-400 font-bold mt-1">EXCELENTE COMPAÑÍA</span>
              </div>
            </div>
            <div className="hidden sm:block w-px h-8 bg-gray-250" />
            <div className="text-center sm:text-left">
              <p className="text-xs text-gray-500 font-medium">Calificación promedio basada en opiniones reales en Google Maps</p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 mt-1">
                <a 
                  href="https://share.google/vUGfB2KdMJusu86WA" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-xs font-black text-red-600 hover:text-red-500 inline-flex items-center gap-1 leading-none transition-colors"
                >
                  📍 Reseñas Compartidas (Google Share Link) <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <span className="text-gray-300 hidden sm:inline">|</span>
                <a 
                  href="https://maps.app.goo.gl/nUFrRQKnVRMTmKqq9" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-xs font-black text-blue-900 hover:text-blue-700 inline-flex items-center gap-1 leading-none transition-colors"
                >
                  Ver todas las opiniones en Google <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((t, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-100 flex flex-col items-center text-center relative group hover:border-blue-200/80 hover:shadow-2xl hover:shadow-gray-300/40 transition-all duration-300"
            >
              <Quote className="absolute top-6 left-6 w-10 h-10 text-gray-100 opacity-60 pointer-events-none" />
              
              {/* Badge indicating Google review */}
              <div className="absolute top-6 right-6 flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-red-650 animate-pulse" />
                Google Maps
              </div>

              <div className="relative mb-6 mt-2">
                <img src={t.avatar} alt={t.name} className="w-16 h-16 rounded-2xl object-cover shadow-md border-2 border-white" />
                <div className="absolute -bottom-1 -right-1 bg-red-600 p-1.5 rounded-lg text-white shadow-sm">
                  <Star className="w-2.5 h-2.5 fill-white text-white" />
                </div>
              </div>

              <div className="flex space-x-1 mb-3">
                {[...Array(t.stars)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              <p className="text-gray-600 italic leading-relaxed text-sm mb-6 flex-grow">
                "{t.content}"
              </p>

              <div className="border-t border-gray-50 pt-4 w-full">
                <h4 className="font-extrabold text-gray-900 text-base tracking-tight">{t.name}</h4>
                <div className="flex justify-between items-center mt-2 px-2">
                  <span className="text-red-600 text-[10px] font-black uppercase tracking-widest">{t.role}</span>
                  <span className="text-gray-350 text-[10px] uppercase font-bold">{t.date}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-12">
          <a
            href="https://maps.app.goo.gl/nUFrRQKnVRMTmKqq9"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-950 to-slate-900 hover:from-blue-900 hover:to-slate-800 text-white font-extrabold text-sm md:text-base px-8 py-4 rounded-2xl shadow-md hover:shadow-lg active:scale-95 transition-all text-center"
          >
            Escribir Reseña en Google Maps
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
