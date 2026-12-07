import { crm } from '../services/crmStore';
import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle, ArrowRight, MessageSquare, ShieldCheck, Home, Key } from 'lucide-react';
import { BRAND, mapsSearchUrl } from '../config/brand';

export const ContactPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'buscar' | 'ofrecer'>('buscar');

  // Form states
  const [formDataBusqueda, setFormDataBusqueda] = useState({
    nombre: '',
    email: '',
    telefono: '',
    interes: 'Comprar',
    ciudad: '',
    presupuesto: '',
    mensaje: ''
  });

  const [formDataOfrecer, setFormDataOfrecer] = useState({
    nombre: '',
    email: '',
    telefono: '',
    interes: 'Vender',
    tipoPropiedad: '',
    ciudad: '',
    mensaje: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleBusquedaChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormDataBusqueda(prev => ({ ...prev, [name]: value, ...(name === 'interes' && { presupuesto: '' }) }));
  };

  const handleOfrecerChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormDataOfrecer(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Demo: el envío llega a "Formularios web" del panel de control.
    if (activeTab === 'buscar') {
      const f = formDataBusqueda;
      crm.submitForm({ form: 'Búsqueda personalizada', nombre: f.nombre, email: f.email, tel: f.telefono, pagina: '/contacto',
        op: f.interes === 'Alquilar' ? 'Alquiler' : 'Venta', zona: f.ciudad, presupuesto: f.presupuesto, mensaje: f.mensaje });
    } else {
      const f = formDataOfrecer;
      crm.submitForm({ form: f.interes === 'Tasación' ? 'Tasación' : 'Publicá tu propiedad', nombre: f.nombre, email: f.email, tel: f.telefono, pagina: '/contacto',
        op: f.interes === 'Alquilar' ? 'Alquiler' : f.interes === 'Vender' ? 'Venta' : undefined, tipo: f.tipoPropiedad, direccion: f.ciudad,
        mensaje: f.interes === 'Otra Asesoría' ? `[Otra asesoría] ${f.mensaje}` : f.mensaje });
    }
    
    // Simulate API response
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      // Reset forms
      setFormDataBusqueda({
        nombre: '', email: '', telefono: '', interes: 'Comprar', ciudad: '', presupuesto: '', mensaje: ''
      });
      setFormDataOfrecer({
        nombre: '', email: '', telefono: '', interes: 'Vender', tipoPropiedad: '', ciudad: '', mensaje: ''
      });
    }, 1200);
  };

  const renderBusquedaForm = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Nombre Completo <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <input 
            type="text"
            name="nombre"
            required
            value={formDataBusqueda.nombre}
            onChange={handleBusquedaChange}
            placeholder="Ej. Juan Pérez"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium bg-white dark:bg-gray-850 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Correo Electrónico <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <input 
            type="email"
            name="email"
            required
            value={formDataBusqueda.email}
            onChange={handleBusquedaChange}
            placeholder="Ej. juan@correo.com"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium bg-white dark:bg-gray-850 dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Teléfono / Celular
          </label>
          <input 
            type="tel"
            name="telefono"
            value={formDataBusqueda.telefono}
            onChange={handleBusquedaChange}
            placeholder="Ej. +54 299 1234567"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium bg-white dark:bg-gray-850 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Me interesa <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <select
            name="interes"
            required
            value={formDataBusqueda.interes}
            onChange={handleBusquedaChange}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm bg-white dark:bg-gray-850 dark:text-white font-medium"
          >
            <option value="Comprar" className="dark:bg-gray-900">Comprar propiedad</option>
            <option value="Alquilar" className="dark:bg-gray-900">Alquilar propiedad</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Ciudad de Deseo <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <select
            name="ciudad"
            required
            value={formDataBusqueda.ciudad}
            onChange={handleBusquedaChange}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm bg-white dark:bg-gray-850 dark:text-white font-medium"
          >
            <option value="" disabled className="dark:bg-gray-900">Seleccioná una ciudad</option>
            <option value="Neuquén Capital" className="dark:bg-gray-900">Neuquén Capital</option>
            <option value="Cipolletti" className="dark:bg-gray-900">Cipolletti</option>
            <option value="Centenario" className="dark:bg-gray-900">Centenario</option>
            <option value="Plottier" className="dark:bg-gray-900">Plottier</option>
            <option value="General Roca" className="dark:bg-gray-900">General Roca</option>
            <option value="Otra" className="dark:bg-gray-900">Otra</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Presupuesto Estimado <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <select
            name="presupuesto"
            required
            value={formDataBusqueda.presupuesto}
            onChange={handleBusquedaChange}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm bg-white dark:bg-gray-850 dark:text-white font-medium"
          >
            <option value="" disabled className="dark:bg-gray-900">Seleccioná un presupuesto</option>
            {formDataBusqueda.interes === 'Comprar' ? (
              <>
                <option value="Hasta US$ 80.000" className="dark:bg-gray-900">Hasta US$ 80.000</option>
                <option value="US$ 80.000 a 150.000" className="dark:bg-gray-900">Entre US$ 80.000 y US$ 150.000</option>
                <option value="US$ 150.000 a 300.000" className="dark:bg-gray-900">Entre US$ 150.000 y US$ 300.000</option>
                <option value="Más de US$ 300.000" className="dark:bg-gray-900">Más de US$ 300.000</option>
              </>
            ) : (
              <>
                <option value="Menos de 300k" className="dark:bg-gray-900">Menos de $300.000 ARS/mes</option>
                <option value="300k a 600k" className="dark:bg-gray-900">Entre $300.000 y $600.000 ARS/mes</option>
                <option value="600k a 1M" className="dark:bg-gray-900">Entre $600.000 y $1.000.000 ARS/mes</option>
                <option value="Más de 1M" className="dark:bg-gray-900">Más de $1.000.000 ARS/mes</option>
              </>
            )}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
          Mensaje o Detalle Adicional <span className="text-blue-800 dark:text-accent-400">*</span>
        </label>
        <textarea 
          name="mensaje"
          required
          rows={4}
          value={formDataBusqueda.mensaje}
          onChange={handleBusquedaChange}
          placeholder="Coméntanos qué tipo de vivienda buscas, cantidad de habitaciones, etc..."
          className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium resize-y bg-white dark:bg-gray-850 dark:text-white"
        />
      </div>
    </div>
  );

  const renderOfrecerForm = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Nombre Completo <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <input 
            type="text"
            name="nombre"
            required
            value={formDataOfrecer.nombre}
            onChange={handleOfrecerChange}
            placeholder="Ej. María López"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium bg-white dark:bg-gray-850 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Correo Electrónico <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <input 
            type="email"
            name="email"
            required
            value={formDataOfrecer.email}
            onChange={handleOfrecerChange}
            placeholder="Ej. maria@correo.com"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium bg-white dark:bg-gray-850 dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Teléfono / Celular <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <input 
            type="tel"
            name="telefono"
            required
            value={formDataOfrecer.telefono}
            onChange={handleOfrecerChange}
            placeholder="Ej. +54 299 1234567"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium bg-white dark:bg-gray-850 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Tipo de Consulta <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <select
            name="interes"
            required
            value={formDataOfrecer.interes}
            onChange={handleOfrecerChange}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm bg-white dark:bg-gray-850 dark:text-white font-medium"
          >
            <option value="Vender" className="dark:bg-gray-900">Quiero Vender mi propiedad</option>
            <option value="Alquilar" className="dark:bg-gray-900">Quiero Alquilar mi propiedad</option>
            <option value="Tasación" className="dark:bg-gray-900">Solicito Tasación</option>
            <option value="Otra Asesoría" className="dark:bg-gray-900">Otra Asesoría</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Ciudad de la Propiedad <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <select
            name="ciudad"
            required
            value={formDataOfrecer.ciudad}
            onChange={handleOfrecerChange}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm bg-white dark:bg-gray-850 dark:text-white font-medium"
          >
            <option value="" disabled className="dark:bg-gray-900">Seleccioná una ciudad</option>
            <option value="Neuquén Capital" className="dark:bg-gray-900">Neuquén Capital</option>
            <option value="Cipolletti" className="dark:bg-gray-900">Cipolletti</option>
            <option value="Centenario" className="dark:bg-gray-900">Centenario</option>
            <option value="Plottier" className="dark:bg-gray-900">Plottier</option>
            <option value="General Roca" className="dark:bg-gray-900">General Roca</option>
            <option value="Otra" className="dark:bg-gray-900">Otra</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
            Tipo de Inmueble <span className="text-blue-800 dark:text-accent-400">*</span>
          </label>
          <select
            name="tipoPropiedad"
            required
            value={formDataOfrecer.tipoPropiedad}
            onChange={handleOfrecerChange}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm bg-white dark:bg-gray-850 dark:text-white font-medium"
          >
            <option value="" disabled className="dark:bg-gray-900">Seleccioná tipo de inmueble</option>
            <option value="Casa" className="dark:bg-gray-900">Casa</option>
            <option value="Departamento" className="dark:bg-gray-900">Departamento</option>
            <option value="Duplex / Triplex" className="dark:bg-gray-900">Duplex / Triplex</option>
            <option value="Terreno / Lote" className="dark:bg-gray-900">Terreno / Lote</option>
            <option value="Local Comercial" className="dark:bg-gray-900">Local Comercial</option>
            <option value="Otro" className="dark:bg-gray-900">Otro</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-2">
          Mensaje Adicional
        </label>
        <textarea 
          name="mensaje"
          rows={4}
          value={formDataOfrecer.mensaje}
          onChange={handleOfrecerChange}
          placeholder="Brindanos detalles de la propiedad (Metros, antigüedad, estado)..."
          className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-blue-700/80 focus:ring-4 focus:ring-blue-105 transition-all text-sm font-medium resize-y bg-white dark:bg-gray-850 dark:text-white"
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen text-gray-900 dark:text-gray-100 animate-fade-in font-sans transition-colors duration-200">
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
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100/80 dark:border-gray-800">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <span className="p-1.5 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-900 dark:text-blue-400">
                  <MessageSquare className="w-5 h-5" />
                </span>
                Información de contacto
              </h2>

              <div className="space-y-6">
                {/* Phone Component */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 flex items-center justify-center w-11 h-11 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl text-emerald-600 dark:text-emerald-400">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Línea Telefónica</h4>
                    <a href={`tel:${BRAND.phone.href}`} className="text-base font-bold text-gray-800 dark:text-gray-200 hover:text-blue-900 dark:hover:text-blue-450 transition-colors mt-0.5 block">
                      {BRAND.phone.display}
                    </a>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Atención técnica y comercial</span>
                  </div>
                </div>

                {/* Email Component */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 flex items-center justify-center w-11 h-11 bg-blue-50 dark:bg-blue-950/50 rounded-xl text-blue-900 dark:text-blue-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Correo Electrónico</h4>
                    <a href={`mailto:${BRAND.emails.info}`} className="text-base font-bold text-gray-800 dark:text-gray-200 hover:text-blue-900 dark:hover:text-blue-450 transition-colors mt-0.5 block">
                      {BRAND.emails.info}
                    </a>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-roboto">{BRAND.emails.contact}</span>
                  </div>
                </div>

                {/* Hours Component */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 flex items-center justify-center w-11 h-11 bg-amber-50 dark:bg-amber-950/30 rounded-xl text-amber-600 dark:text-amber-400">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Horarios de Atención</h4>
                    <p className="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5">
                      Lunes a Viernes de 9:00 a 18:00 hs.
                    </p>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Sábados con cita previa programada</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Offices & Maps Card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100/80 dark:border-gray-800">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <span className="p-1.5 bg-accent-50 dark:bg-accent-950/50 rounded-lg text-blue-800 dark:text-accent-400">
                  <MapPin className="w-5 h-5" />
                </span>
                Nuestras Oficinas
              </h2>

              <div className="space-y-6">
                {/* Office 1 - Real address */}
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 hover:border-blue-150 transition-all group">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] bg-blue-100/70 dark:bg-blue-900/35 text-blue-900 dark:text-blue-300 font-bold px-2 py-0.5 rounded uppercase">Casa Central</span>
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white mt-1.5">{BRAND.address.street}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{BRAND.address.city}</p>
                    </div>
                    <a 
                      href={mapsSearchUrl()} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs font-bold text-blue-900 dark:text-blue-400 group-hover:underline flex items-center gap-1 shrink-0"
                    >
                      Ver mapa <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>

                {/* Real interactive Google Map embedded iframe */}
                <div className="rounded-xl border border-gray-150 dark:border-gray-800 overflow-hidden shadow-sm bg-gray-50/50 dark:bg-gray-850">
                  <div className="p-3 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                    <span className="text-xs font-black text-gray-800 dark:text-gray-200 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-accent-600 animate-pulse" />
                      Ubicación en Tiempo Real
                    </span>
                    <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">GPS</span>
                  </div>
                  <div className="relative w-full h-[280px]">
                    <iframe
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(BRAND.address.mapQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen={true}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title={`Ubicación de ${BRAND.name}`}
                    />
                  </div>
                  <div className="p-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 text-center">
                    <a 
                      href={mapsSearchUrl()} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs font-black text-blue-900 dark:text-blue-400 hover:text-blue-700 transition-colors uppercase tracking-widest inline-flex items-center gap-1"
                    >
                      Abrir ubicación en Google Maps <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Dynamic Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100/80 dark:border-gray-800">
              
              {isSuccess ? (
                // Success screen
                <div className="text-center py-12 px-4 animate-fade-in">
                  <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-150 shadow-inner">
                    <CheckCircle className="w-9 h-9" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-950 dark:text-white mb-3">¡Consulta Enviada Correctamente!</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mx-auto mb-8 leading-relaxed">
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
                <>
                  <div className="border-b border-gray-100 dark:border-gray-800 pb-5 mb-6">
                    <h2 className="text-2xl font-extrabold text-blue-900 dark:text-blue-450 mb-4">¿En qué podemos ayudarte?</h2>
                    
                    <div className="flex bg-gray-100/80 dark:bg-gray-850 p-1.5 rounded-xl border border-gray-200/60 dark:border-gray-800 overflow-x-auto custom-scrollbar">
                      <button
                        onClick={() => setActiveTab('buscar')}
                        className={`flex-1 flex items-center justify-center gap-2 whitespace-nowrap py-3 px-6 rounded-lg text-sm font-bold transition-all ${
                          activeTab === 'buscar' 
                            ? 'bg-white dark:bg-gray-900 text-blue-900 dark:text-blue-300 shadow-sm border border-gray-200 dark:border-gray-800' 
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 hover:bg-gray-200/50 dark:hover:bg-gray-800'
                        }`}
                      >
                        <Home className="w-4 h-4" />
                        Busco Propiedad
                      </button>
                      <button
                        onClick={() => setActiveTab('ofrecer')}
                        className={`flex-1 flex items-center justify-center gap-2 whitespace-nowrap py-3 px-6 rounded-lg text-sm font-bold transition-all ${
                          activeTab === 'ofrecer' 
                            ? 'bg-white dark:bg-gray-900 text-blue-900 dark:text-blue-300 shadow-sm border border-gray-200 dark:border-gray-800' 
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 hover:bg-gray-200/50 dark:hover:bg-gray-800'
                        }`}
                      >
                        <Key className="w-4 h-4" />
                        Asesoría / Mi Inmueble
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in relative">
                    {activeTab === 'buscar' ? renderBusquedaForm() : renderOfrecerForm()}

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        <span>Tus datos personales están protegidos.</span>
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
                </>
              )}

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

