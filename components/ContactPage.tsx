import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle, ArrowRight, MessageSquare, ShieldCheck } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    tipoConsulta: 'Comprar',
    mensaje: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre || !formData.email || !formData.mensaje) {
      alert('Por favor complete los campos obligatorios (*).');
      return;
    }
    setIsSubmitting(true);
    
    // Simulate API response
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setFormData({
        nombre: '',
        email: '',
        telefono: '',
        tipoConsulta: 'Comprar',
        mensaje: ''
      });
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 animate-fade-in font-sans">
      {/* Premium Hero Banner Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-slate-900 to-blue-900 text-white py-20 md:py-28">
        {/* Background Image / Overlay pattern */}
        <div className="absolute inset-0 opacity-15 mix-blend-overlay">
          <img 
            src="https://images.unsplash.com/photo-1423666639041-f56000c27a9a?auto=format&fit=crop&w=1600&q=80" 
            alt="Office contact desk"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-500/25 text-blue-100 border border-blue-400/30 uppercase tracking-widest mb-6">
              <Mail className="w-4 h-4 text-blue-300" />
              Centro de Atención
            </span>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">
              Contactate con Nosotros
            </h1>
            <p className="text-base md:text-lg text-blue-100/90 leading-relaxed font-normal max-w-2xl mx-auto">
              Dejanos tu consulta o visítanos en nuestras oficinas. Un asesor comercial se comunicará contigo a la brevedad para brindarte una atención personalizada.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-12 md:py-16">
        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-start">
          
          {/* Left Column: Office Details & Contacts */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Quick Info Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100/80">
              <h2 className="text-xl font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                <span className="p-1.5 bg-blue-50 rounded-lg text-blue-900">
                  <MessageSquare className="w-5 h-5" />
                </span>
                Información de contacto
              </h2>

              <div className="space-y-6">
                {/* Phone Component */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 flex items-center justify-center w-11 h-11 bg-emerald-50 rounded-xl text-emerald-600">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Línea Telefónica</h4>
                    <a href="tel:+542994431206" className="text-base font-bold text-gray-800 hover:text-blue-900 transition-colors mt-0.5 block">
                      +54 299 443-1206
                    </a>
                    <span className="text-xs text-gray-450">Atención técnica y comercial</span>
                  </div>
                </div>

                {/* Email Component */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 flex items-center justify-center w-11 h-11 bg-blue-50 rounded-xl text-blue-900">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Correo Electrónico</h4>
                    <a href="mailto:info@roospropiedades.com.ar" className="text-base font-bold text-gray-800 hover:text-blue-900 transition-colors mt-0.5 block">
                      info@roospropiedades.com.ar
                    </a>
                    <span className="text-xs text-gray-450 font-roboto">contacto@roospropiedades.com.ar</span>
                  </div>
                </div>

                {/* Hours Component */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 flex items-center justify-center w-11 h-11 bg-amber-50 rounded-xl text-amber-600">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Horarios de Atención</h4>
                    <p className="text-base font-bold text-gray-800 mt-0.5">
                      Lunes a Viernes de 9:00 a 18:00 hs.
                    </p>
                    <span className="text-xs text-gray-450">Sábados con cita previa programada</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Offices & Maps Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100/80">
              <h2 className="text-xl font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                <span className="p-1.5 bg-red-50 rounded-lg text-red-650">
                  <MapPin className="w-5 h-5" />
                </span>
                Nuestras Oficinas
              </h2>

              <div className="space-y-6">
                {/* Office 1 */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 hover:border-blue-150 transition-all group">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] bg-blue-100/70 text-blue-900 font-bold px-2 py-0.5 rounded uppercase">Casa Central</span>
                      <h4 className="text-sm font-bold text-gray-900 mt-1.5">Bouquet Roldán 537</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Neuquén Capital, Neuquén, Argentina</p>
                    </div>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Bouquet Roldán 537, Neuquén, Argentina')}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs font-bold text-blue-900 group-hover:underline flex items-center gap-1 shrink-0"
                    >
                      Ver mapa <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>

                {/* Office 2 */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 hover:border-blue-150 transition-all group">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] bg-red-100/70 text-red-700 font-bold px-2 py-0.5 rounded uppercase">Barrio Villa María</span>
                      <h4 className="text-sm font-bold text-gray-900 mt-1.5">San Pedro 1348</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Neuquén Capital, Neuquén, Argentina</p>
                    </div>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('San Pedro 1348, Neuquén, Argentina')}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs font-bold text-blue-900 group-hover:underline flex items-center gap-1 shrink-0"
                    >
                      Ver mapa <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>

                {/* Office 3 */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 hover:border-blue-150 transition-all group">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] bg-amber-100/70 text-amber-800 font-bold px-2 py-0.5 rounded uppercase">Área Centro Sur</span>
                      <h4 className="text-sm font-bold text-gray-900 mt-1.5">Santa Cruz 345</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Neuquén Capital, Neuquén, Argentina</p>
                    </div>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Santa Cruz 345, Neuquén, Argentina')}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs font-bold text-blue-900 group-hover:underline flex items-center gap-1 shrink-0"
                    >
                      Ver mapa <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Dynamic Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100/80">
              
              {isSuccess ? (
                // Success screen
                <div className="text-center py-12 px-4 animate-fade-in">
                  <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-150 shadow-inner">
                    <CheckCircle className="w-9 h-9" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-950 mb-3">¡Consulta Enviada Correctamente!</h3>
                  <p className="text-gray-500 text-sm max-w-md mx-auto mb-8 leading-relaxed">
                    Hemos recibido tus datos con éxito. Uno de nuestros asesores comerciales se contactará contigo lo antes posible para ayudarte.
                  </p>
                  <button 
                    onClick={() => setIsSuccess(false)}
                    className="px-6 py-3 bg-blue-900 text-white font-bold rounded-xl hover:bg-blue-800 active:scale-95 transition-all shadow-md hover:shadow-lg text-sm"
                  >
                    Enviar otro mensaje
                  </button>
                </div>
              ) : (
                // Contact form input
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="border-b border-gray-100 pb-4 mb-4">
                    <h2 className="text-2xl font-extrabold text-blue-900">Escríbinos un mensaje</h2>
                    <p className="text-xs text-gray-400 mt-1">Garantizamos respuesta en menos de 24 horas hábiles.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Nombre */}
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                        Nombre Completo <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="text"
                        name="nombre"
                        required
                        value={formData.nombre}
                        onChange={handleChange}
                        placeholder="Ej. Juan Pérez"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                        Correo Electrónico <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Ej. juan@correo.com"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Telefono */}
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                        Teléfono / Celular
                      </label>
                      <input 
                        type="tel"
                        name="telefono"
                        value={formData.telefono}
                        onChange={handleChange}
                        placeholder="Ej. +54 299 1234567"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium"
                      />
                    </div>

                    {/* Tipo de Consulta */}
                    <div>
                      <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                        Motivo de Consulta
                      </label>
                      <select
                        name="tipoConsulta"
                        value={formData.tipoConsulta}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm bg-white font-medium"
                      >
                        <option value="Comprar">Quiero Comprar</option>
                        <option value="Alquilar">Quiero Alquilar</option>
                        <option value="Tasacion">Solicitar Tasación de mi propiedad</option>
                        <option value="Servicios">Consulta sobre Servicios</option>
                        <option value="Otro">Otro motivo</option>
                      </select>
                    </div>
                  </div>

                  {/* Mensaje */}
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                      Mensaje <span className="text-red-500">*</span>
                    </label>
                    <textarea 
                      name="mensaje"
                      required
                      rows={5}
                      value={formData.mensaje}
                      onChange={handleChange}
                      placeholder="Escribe tu consulta en detalle aquí..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium resize-y"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      <span>Tus datos personales están protegidos de forma segura.</span>
                    </div>

                    <button 
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto bg-blue-900 hover:bg-blue-800 active:scale-95 text-white font-bold py-3.5 px-7 rounded-xl flex items-center justify-center transition-all shadow-md hover:shadow-lg text-sm gap-2 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Enviando...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Enviar mensaje</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
