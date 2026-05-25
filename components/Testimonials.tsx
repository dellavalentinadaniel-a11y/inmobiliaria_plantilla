import React from 'react';
import { Star, Quote } from 'lucide-react';
import { motion } from 'motion/react';

const testimonials = [
  {
    name: 'Ricardo Mendoza',
    role: 'Propietario',
    content: 'Excelente atención de todo el equipo de Roos. Lograron vender mi departamento en tiempo récord y siempre con una comunicación transparente y profesional.',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCeP7RmUohJ7wfeQVMXUj5dVDE9t6C80D1rWHmlhj6s6OIWtYGUzpcd83aYgs96e7CHUxyCC5eJKEpv9hOWh_E3_QeCCzPV11-1GrLYLCUQY6AGxIE7kcdTsBPmb6G03D0qWgEFL6hKYuar1fJCgtjAesvn8k7AKpTJ0aKyIx9Gep_8x4zQ7jbTxLkmNKfJTZebCu3TjfpnIAj92StYN8hpGGy8nit_miOuq_kOmXQDbhY8Z8Nrh5t5hlracknIEVvwHZZc9cJXc-k',
    stars: 5
  },
  {
    name: 'Sofía Ramírez',
    role: 'Inquilina',
    content: 'Alquilar a través de ellos fue una experiencia sin estrés. El asesoramiento legal y administrativo fue impecable. Muy recomendados para quienes buscan calidad en Neuquén.',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAyowNe0-5CXcdoRIAiYUCKxEiShTmMS3--o6R3GMKkFMvucz5By9fAc6AgKlaBsWhAcNrySFaRRGhABeUdQ4eEhRPVY0OH_Yb2BcYNuzvDt5JKYG9tOnqCK3jJWZxVsAKx5xHMumBu6yzNrow49DAu2Q2slEnklC2mUEVCuTeXPWO9WS09nrHZLoB2Yj-f_UTb0dnnhLeQIgkzY03snusJJ5lcLsGE64awAnrvV00PeOKdf6vIX3VsgzY1qb7ASRnXRKCtLyhf6Pg',
    stars: 5
  }
];

export const Testimonials: React.FC = () => {
  return (
    <section className="py-24 bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-blue-900 font-black uppercase tracking-[0.2em] text-xs mb-4 block">Confianza Real</span>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-4">Lo que dicen nuestros clientes</h2>
          <p className="text-gray-505 text-lg max-w-2xl mx-auto">Experiencias reales de personas que ya encontraron su lugar ideal con nosotros.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {testimonials.map((t, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-10 rounded-[3rem] shadow-xl shadow-gray-200/50 border border-gray-100 flex flex-col items-center text-center relative"
            >
              <Quote className="absolute top-8 left-8 w-12 h-12 text-gray-100 opacity-50" />
              <div className="relative mb-6">
                <img src={t.avatar} alt={t.name} className="w-20 h-20 rounded-3xl object-cover shadow-lg" />
                <div className="absolute -bottom-2 -right-2 bg-blue-900 p-2 rounded-xl text-white">
                  <Star className="w-3 h-3 fill-white" />
                </div>
              </div>
              <div className="flex space-x-1 mb-4">
                {[...Array(t.stars)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-blue-900 text-blue-900" />
                ))}
              </div>
              <p className="text-gray-600 italic leading-relaxed mb-6">"{t.content}"</p>
              <div>
                <h4 className="font-black text-gray-900 text-lg tracking-tight">{t.name}</h4>
                <p className="text-blue-800 text-xs font-black uppercase tracking-widest mt-1">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
