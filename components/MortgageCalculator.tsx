import React, { useState, useEffect } from 'react';
import { Calculator as CalcIcon, DollarSign, Percent, Calendar, ArrowRight, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { BRAND } from '../config/brand';

export const MortgageCalculator: React.FC = () => {
  const [propertyPrice, setPropertyPrice] = useState(150000000);
  const [downPayment, setDownPayment] = useState(30000000);
  const [interestRate, setInterestRate] = useState(5.5);
  const [loanTerm, setLoanTerm] = useState(20);
  const [monthlyPayment, setMonthlyPayment] = useState(0);

  useEffect(() => {
    const principal = propertyPrice - downPayment;
    const monthlyRate = interestRate / 100 / 12;
    const numberOfPayments = loanTerm * 12;

    if (principal > 0 && monthlyRate > 0) {
      const payment =
        (principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
        (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
      setMonthlyPayment(payment);
    } else if (principal > 0) {
      setMonthlyPayment(principal / numberOfPayments);
    } else {
      setMonthlyPayment(0);
    }
  }, [propertyPrice, downPayment, interestRate, loanTerm]);

  return (
    <section className="py-14 md:py-24 bg-white/30 dark:bg-gray-900/20 overflow-hidden" id="calculator">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-center">
            
            {/* Left side: Content */}
            <div className="md:w-1/2">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-accent-50 dark:bg-accent-950/40 text-blue-800 dark:text-accent-400 rounded-full mb-4 md:mb-6">
                <CalcIcon className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-widest">Herramientas Financieras</span>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4 md:mb-6 tracking-tight leading-tight [text-wrap:balance]">
                Calculá tu cuota mensual de forma <span className="text-blue-800 dark:text-accent-400">instantánea</span>
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-base md:text-lg leading-relaxed mb-6 md:mb-8">
                Usá nuestra calculadora para tener una idea clara de tu inversión. Ajustá los valores según tu perfil financiero y encontrá el plan que mejor se adapte a tus necesidades.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3.5">
                  <div className="w-11 h-11 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <Info className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-gray-100">Asesoramiento Personalizado</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Contactanos para obtener una tasa preferencial a través de nuestros convenios bancarios.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side: Calculator Card */}
            <div className="md:w-1/2 w-full">
              <motion.div 
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                className="bg-gray-900 rounded-3xl md:rounded-[3rem] p-5 sm:p-8 md:p-10 shadow-2xl shadow-gray-200/50 dark:shadow-none border border-transparent dark:border-gray-800 text-white relative overflow-hidden"
              >
                {/* Decoration */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent-600/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
                
                <div className="relative z-10 space-y-6">
                  {/* Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Valor Propiedad (ARS)</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-800 dark:text-accent-400 w-4 h-4" />
                        <input 
                          type="number" 
                          inputMode="numeric"
                          value={propertyPrice} 
                          onChange={(e) => setPropertyPrice(Number(e.target.value))}
                          className="w-full min-h-[48px] bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-10 pr-4 text-base font-bold tabular-nums focus:bg-white/10 focus:ring-2 focus:ring-accent-500/50 outline-none transition-all dark:bg-gray-900/5"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Pago Inicial (ARS)</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-800 dark:text-accent-400 w-4 h-4" />
                        <input 
                          type="number" 
                          inputMode="numeric"
                          value={downPayment} 
                          onChange={(e) => setDownPayment(Number(e.target.value))}
                          className="w-full min-h-[48px] bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-10 pr-4 text-base font-bold tabular-nums focus:bg-white/10 focus:ring-2 focus:ring-accent-500/50 outline-none transition-all dark:bg-gray-900/5"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Tasa Interés (%)</label>
                      <div className="relative">
                        <Percent className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-800 dark:text-accent-400 w-4 h-4" />
                        <input 
                          type="number" 
                          inputMode="decimal"
                          step="0.1"
                          value={interestRate} 
                          onChange={(e) => setInterestRate(Number(e.target.value))}
                          className="w-full min-h-[48px] bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-10 pr-4 text-base font-bold tabular-nums focus:bg-white/10 focus:ring-2 focus:ring-accent-500/50 outline-none transition-all dark:bg-gray-900/5"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">Plazo (Años)</label>
                      <div className="relative">
                        <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-800 dark:text-accent-400 w-4 h-4" />
                        <input 
                          type="number" 
                          inputMode="numeric"
                          value={loanTerm} 
                          onChange={(e) => setLoanTerm(Number(e.target.value))}
                          className="w-full min-h-[48px] bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-10 pr-4 text-base font-bold tabular-nums focus:bg-white/10 focus:ring-2 focus:ring-accent-500/50 outline-none transition-all dark:bg-gray-900/5"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Results */}
                  <div className="bg-white/5 rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-white/10 text-center dark:bg-gray-900/5">
                    <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest mb-2">Cuota Mensual Estimada</p>
                    <div className="flex items-center justify-center text-3xl sm:text-5xl font-black text-accent-400 tracking-tighter tabular-nums">
                      <span className="text-xl sm:text-2xl mr-1.5 text-white/50">$</span>
                      {monthlyPayment.toLocaleString('es-AR', { maximumFractionDigits: 0 })}
                    </div>
                    <p className="text-xs text-gray-400 mt-3 tabular-nums">Capital a financiar: ${(Math.max(0, propertyPrice - downPayment)).toLocaleString('es-AR')}</p>
                  </div>

                  <a
                    href={`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(`Hola! Calculé una cuota estimada de $${Math.round(monthlyPayment).toLocaleString('es-AR')} para una propiedad de $${propertyPrice.toLocaleString('es-AR')} a ${loanTerm} años y quisiera asesoramiento.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[52px] bg-accent-600 text-blue-950 font-black py-4 rounded-2xl shadow-xl shadow-accent-900/40 hover:bg-accent-700 active:scale-[0.98] transition-all uppercase tracking-widest text-xs sm:text-sm flex items-center justify-center space-x-2"
                  >
                    <span>Solicitar Pre-Aprobación</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
