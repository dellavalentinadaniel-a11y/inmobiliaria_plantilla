import React, { useState } from 'react';
import { crm } from '../services/crmStore';
import { Send, Bell, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const Newsletter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    crm.submitForm({ form: 'Newsletter', nombre: email.split('@')[0], email: email.trim(), tel: '', pagina: '/' });
    setSubscribed(true);
    setEmail('');
  };

  return (
    <section className="py-14 md:py-24 bg-gray-900 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-72 h-72 bg-accent-600/10 rounded-full blur-[100px] -mr-24 -mt-24 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-600/10 rounded-full blur-[100px] -ml-24 -mb-24 pointer-events-none"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto bg-white/5 border border-white/10 rounded-3xl md:rounded-[3.5rem] p-6 sm:p-10 md:p-16 text-center backdrop-blur-xl dark:bg-gray-900/5">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-accent-600 rounded-2xl md:rounded-[2rem] flex items-center justify-center mx-auto mb-6 md:mb-8 shadow-2xl shadow-accent-600/30 transform -rotate-6">
            <Bell className="w-8 h-8 md:w-10 md:h-10 text-blue-950" />
          </div>
          
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-white mb-4 md:mb-6 tracking-tight leading-tight [text-wrap:balance]">
            No te pierdas las <span className="text-accent-400">oportunidades</span> de la semana
          </h2>
          <p className="text-gray-300 text-sm sm:text-base md:text-lg mb-8 md:mb-10 max-w-2xl mx-auto">
            Suscribite y recibí en tu e-mail las propiedades que aún no se publicaron en portales comerciales. Acceso exclusivo garantizado.
          </p>
          
          {subscribed ? (
            <div className="max-w-md mx-auto bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 rounded-2xl p-4 flex items-center justify-center gap-2.5 text-sm font-semibold animate-fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>¡Suscripción confirmada! Te avisaremos ante nuevas oportunidades.</span>
            </div>
          ) : (
            <form className="max-w-md mx-auto" onSubmit={handleSubmit}>
              <div className="flex flex-col sm:flex-row gap-3">
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Tu e-mail..." 
                  className="flex-grow min-h-[48px] bg-white/5 border border-white/15 rounded-2xl py-3.5 px-5 text-base text-white font-semibold placeholder:text-gray-400 focus:bg-white/10 focus:ring-2 focus:ring-accent-500/50 outline-none transition-all dark:bg-gray-900/5"
                />
                <button
                  type="submit"
                  className="min-h-[48px] bg-accent-600 text-blue-950 font-black py-3.5 px-7 rounded-2xl shadow-xl shadow-accent-900/40 hover:bg-accent-700 active:scale-[0.98] transition-all uppercase tracking-widest text-xs sm:text-sm flex items-center justify-center space-x-2 shrink-0"
                >
                  <span>Suscribirme</span>
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-6 flex items-center justify-center space-x-2 text-gray-400 text-[11px] font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Privacidad 100% protegida. Sin SPAM.</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
