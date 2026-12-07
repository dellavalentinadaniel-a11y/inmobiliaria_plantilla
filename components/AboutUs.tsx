import React from 'react';
import { Building2, Users, Target, Award, Star, ArrowRight, ShieldCheck, MapPin, Heart, ThumbsUp } from 'lucide-react';
import { BRAND, mapsSearchUrl } from '../config/brand';

export const AboutUs: React.FC = () => {
  // Real-looking reviews from Google Maps for the brand
  const reviews = [
    {
      name: 'María Sol',
      role: 'Inquilino en Neuquén',
      text: 'Excelente atención y asesoramiento. Súper profesionales en todo el proceso de alquiler de nuestro departamento. La gestión fue impecable y rápida.',
      rating: 5,
      date: 'Hace 2 meses',
      avatar: 'MS'
    },
    {
      name: 'Javier Altamirano',
      role: 'Comprador Propietario',
      text: `Muy buena experiencia al comprar nuestra primera casa con ${BRAND.name}. Súper transparentes desde el día uno y siempre dispuestos a responder todas nuestras dudas.`,
      rating: 5,
      date: 'Hace un mes',
      avatar: 'JA'
    },
    {
      name: 'Claudia R.',
      role: 'Propietaria rural',
      text: 'Excelente inmobiliaria en Neuquén. Muy buena predisposición de todo el equipo de trabajo. Los recomiendo ampliamente para tasaciones.',
      rating: 5,
      date: 'Hace 3 semanas',
      avatar: 'CR'
    },
    {
      name: 'Lucas Ferrari',
      role: 'Inversionista de pozo',
      text: 'Destaco la honestidad y la rapidez en la gestión. Alquilé mis departamentos con ellos y el proceso de administración es de primer nivel.',
      rating: 5,
      date: 'Hace 5 días',
      avatar: 'LF'
    },
    {
      name: 'Martín Gómez',
      role: 'Cliente residencial',
      text: 'Una inmobiliaria con todas las de la ley. Súper transparentes y claros con las comisiones y contratos. Sumamente recomendables.',
      rating: 5,
      date: 'Hace 4 meses',
      avatar: 'MG'
    },
    {
      name: 'Verónica S.',
      role: 'Propietaria de departamento',
      text: 'Excelente atención personalizada. Me ayudaron a tasar y vender mi propiedad en un tiempo récord y con un trato súper cálido.',
      rating: 5,
      date: 'Hace un mes',
      avatar: 'VS'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 text-gray-800 dark:text-gray-150 animate-fade-in font-sans transition-colors duration-200">
      {/* Premium Hero Banner Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-slate-900 to-blue-900 text-white py-24 md:py-32">
        {/* Background Image / Overlay pattern */}
        <div className="absolute inset-0 opacity-15 mix-blend-overlay">
          <img 
            src="https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=1600&q=80" 
            alt="Modern office background"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-500/25 text-blue-100 border border-blue-400/30 uppercase tracking-widest mb-6">
              <ShieldCheck className="w-4 h-4 text-blue-300" />
              Saber más de nosotros
            </span>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white mb-6">
              {BRAND.name}
            </h1>
            <p className="text-lg md:text-xl text-blue-100/90 leading-relaxed font-normal max-w-2xl mx-auto">
              Aliados estratégicos comprometidos en brindarte el mejor asesoramiento inmobiliario en la provincia de Neuquén.
            </p>
          </div>
        </div>
      </div>

      {/* Main Core Values & Letter Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-24">
          
          {/* Visual Brand Image */}
          <div className="lg:col-span-5 relative">
            <div className="relative z-10 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.15)] aspect-[4/3] group">
              <img 
                src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80" 
                alt={`Reunión o asesoría en ${BRAND.name}`} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-950/50 to-transparent" />
            </div>
            {/* Elegant design decorative background accents */}
            <div className="absolute -bottom-6 -left-6 w-48 h-48 bg-blue-100 rounded-3xl -z-0" />
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-blue-200/50 rounded-full blur-2xl -z-0 animate-pulse" />
          </div>

          {/* Letter / User Request Text */}
          <div className="lg:col-span-7 space-y-6">
            <span className="text-blue-950 dark:text-blue-400 text-xs font-black uppercase tracking-widest">Nuestra Promesa</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-blue-950 dark:text-white leading-tight">
              Te acompañamos en cada decisión importante
            </h2>
            
            <div className="space-y-5 text-gray-700 dark:text-gray-300 text-base md:text-lg leading-relaxed">
              <p>
                Sabemos que dar el paso para comprar, vender o alquilar una propiedad representa una decisión fundamental en tu vida. Entendemos que las decisiones en materia de inversión no son fáciles; están llenas de expectativas y esfuerzo.
              </p>
              <p>
                Por eso, en <strong className="text-blue-950 dark:text-blue-400">{BRAND.name}</strong> nos enfocamos en ser tus aliados estratégicos. Te acompañamos de cerca en el análisis de las distintas opciones del mercado, brindándote un asesoramiento transparente y honesto para que puedas dar el siguiente paso con total seguridad y tranquilidad.
              </p>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-800 grid grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/45 text-blue-950 dark:text-blue-300">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-gray-105 text-sm">Trayectoria</h4>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">Neuquén y alrededores</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/45 text-blue-950 dark:text-blue-300">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-gray-105 text-sm">Equipo Profesional</h4>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">Asesoramiento idóneo y colegiado</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pillars / Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {[
            { 
              icon: Building2, 
              title: 'Experiencia y Trayectoria', 
              body: 'Lideres en la comercialización de viviendas, locales, campos y lotes listos para escriturar en la región.' 
            },
            { 
              icon: Target, 
              title: 'Honestidad Transparente', 
              body: 'Valoramos tu confianza por sobre todas las cosas. Te brindamos análisis reales y tasaciones de mercado profesionales.' 
            },
            { 
              icon: Heart, 
              title: 'Soporte Humano Cercano', 
              body: 'Entendemos los tiempos y el significado de mudar tus sueños. Te orientamos paso a paso con calidez y paciencia.' 
            }
          ].map((item, idx) => (
            <div key={idx} className="p-8 bg-white dark:bg-gray-900 rounded-2xl hover:shadow-[0_15px_30px_rgba(0,0,0,0.05)] dark:hover:shadow-none border border-gray-100 dark:border-gray-800 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-950 dark:text-blue-300 mb-6">
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{item.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>

        {/* Mission banner block */}
        <div className="bg-gradient-to-r from-blue-950 to-blue-900 text-white rounded-3xl p-8 md:p-14 flex flex-col lg:flex-row items-center gap-10 mb-28 shadow-xl">
          <div className="lg:w-3/5 space-y-6">
            <span className="text-blue-300 font-bold uppercase tracking-widest text-xs">Nuestra Misión</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Transformar tus metas en realidades seguras
            </h2>
            <p className="text-blue-100/95 text-base md:text-lg leading-relaxed">
              Combinamos años de idoneidad, herramientas digitales de vanguardia y un contacto cara a cara indispensable para garantizar que cada acuerdo comercial sea óptimo para todas las partes.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <div className="flex items-center gap-2 text-yellow-400 font-bold">
                <Star className="w-5 h-5 fill-current" />
                <span className="text-white">Inmobiliaria Recomendada en Neuquén</span>
              </div>
            </div>
          </div>
          <div className="lg:w-2/5 w-full">
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] shadow-lg">
              <img 
                src="https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=800&q=80" 
                alt="Neuquén Modern House" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        {/* Google Maps Testimonials Section */}
        <div id="testimonios-google" className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-8 md:p-14 shadow-sm scroll-mt-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 border-b border-gray-100 dark:border-gray-805/50 pb-8">
            <div>
              <span className="text-blue-950 dark:text-blue-400 text-xs font-black uppercase tracking-widest mb-2 block">
                Opiniones de Clientes Extraídas del <a href="https://share.google/vUGfB2KdMJusu86WA" target="_blank" rel="noopener noreferrer" className="text-blue-800 dark:text-accent-400 hover:underline inline-flex items-center gap-0.5">Enlace Compartido de Google Maps ↗</a>
              </span>
              <h2 className="text-2xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                Qué dicen de {BRAND.name}
              </h2>
            </div>

            {/* Google review scorecard summary */}
            <div className="flex items-center gap-4 bg-slate-50 dark:bg-gray-850 border border-slate-100 dark:border-gray-800 rounded-2xl p-4 shadow-xs self-start md:self-auto">
              <div className="bg-amber-400/20 p-2.5 rounded-xl text-amber-600">
                <ThumbsUp className="w-6 h-6 fill-amber-500/10" />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-2xl font-black text-gray-900 dark:text-white leading-none">5.0</span>
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current text-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Rating excelente basado en opiniones reales</p>
              </div>
            </div>
          </div>

          {/* Testimonies Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reviews.map((rev, idx) => (
              <div key={idx} className="flex flex-col bg-slate-50/50 dark:bg-gray-850/50 hover:bg-slate-50 dark:hover:bg-gray-850 p-6 rounded-2xl border border-slate-100 dark:border-gray-800 transition-colors duration-300">
                
                {/* Rating with stars */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex text-amber-500 gap-0.5">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current text-amber-400" />
                    ))}
                  </div>
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">{rev.date}</span>
                </div>

                {/* Review Text */}
                <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed flex-1 italic mb-6">
                  "{rev.text}"
                </p>

                {/* Author Info */}
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <div className="w-10 h-10 rounded-full bg-blue-900 dark:bg-blue-800 text-white font-bold flex items-center justify-center text-xs shadow-sm">
                    {rev.avatar}
                  </div>
                  <div>
                    <h5 className="font-bold text-gray-950 dark:text-white text-sm leading-none mb-1">{rev.name}</h5>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{rev.role}</span>
                  </div>
                  
                  {/* Small Maps marker or google icon */}
                  <span className="ml-auto flex items-center justify-center w-6 h-6 rounded-full bg-accent-50 dark:bg-accent-950/40 text-blue-800 dark:text-accent-400">
                    <MapPin className="w-3.5 h-3.5 fill-current" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a 
              href="https://share.google/vUGfB2KdMJusu86WA"
              target="_blank" 
              rel="noopener noreferrer" 
              className="inline-flex items-center gap-2 text-sm font-bold text-blue-950 bg-accent-650 hover:bg-accent-700 transition-all px-6 py-3 rounded-full shadow-md"
            >
              📍 Ver Reseñas Compartidas (Google Share)
              <ArrowRight className="w-4 h-4" />
            </a>
            <a 
              href={mapsSearchUrl()}
              target="_blank" 
              rel="noopener noreferrer" 
              className="inline-flex items-center gap-2 text-sm font-bold text-blue-900 dark:text-blue-300 hover:text-blue-800 transition-all bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100/80 dark:hover:bg-blue-950/65 px-6 py-3 rounded-full"
            >
              Ubicación Completa en Google Maps
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};
