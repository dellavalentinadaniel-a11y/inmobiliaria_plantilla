import React, { useState, useRef } from 'react';
import { 
  Briefcase, 
  Upload, 
  CheckCircle2, 
  FileText, 
  Trash2, 
  Users, 
  TrendingUp, 
  Sparkles, 
  GraduationCap, 
  MapPin, 
  Phone, 
  Mail, 
  User, 
  Clock,
  ArrowRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { BRAND } from '../config/brand';

interface ApplicationForm {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  position: string;
  experience: string;
  aboutMe: string;
}

export const WorkWithUs: React.FC = () => {
  const [form, setForm] = useState<ApplicationForm>({
    fullName: '',
    email: '',
    phone: '',
    city: 'Neuquén',
    position: 'Asesor Inmobiliario',
    experience: 'Sin experiencia previa',
    aboutMe: ''
  });

  const [errors, setErrors] = useState<Partial<ApplicationForm>>({});
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [applicationId, setApplicationId] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const positions = [
    'Asesor Inmobiliario (Ventas / Alquileres)',
    'Asistente Administrativo / Recepción',
    'Responsable de Marketing y Redes Sociales',
    'Tasador Profesional',
    'Pasantías / Prácticas Académicas',
    'Otro puesto'
  ];

  const experienceOptions = [
    'Sin experiencia previa',
    'Menos de 1 año',
    'Entre 1 y 3 años',
    'Entre 3 y 5 años',
    'Más de 5 años'
  ];

  const validateForm = () => {
    const newErrors: Partial<ApplicationForm> = {};
    if (!form.fullName.trim()) newErrors.fullName = 'El nombre completo es requerido';
    
    if (!form.email.trim()) {
      newErrors.email = 'El correo electrónico es requerido';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = 'El correo electrónico no es válido';
    }
    
    if (!form.phone.trim()) {
      newErrors.phone = 'El teléfono de contacto es requerido';
    } else if (form.phone.length < 8) {
      newErrors.phone = 'Por favor, ingresa un teléfono válido';
    }
    
    if (!form.aboutMe.trim()) {
      newErrors.aboutMe = 'Por favor, cuéntanos brevemente sobre ti';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof ApplicationForm]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileChange(e.target.files[0]);
    }
  };

  const handleFileChange = (file: File) => {
    setCvError(null);
    const validTypes = [
      'application/pdf', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (!validTypes.includes(file.type) && !file.name.endsWith('.pdf') && !file.name.endsWith('.doc') && !file.name.endsWith('.docx')) {
      setCvError('El archivo debe ser en formato PDF o Word (.doc, .docx)');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) { // 5MB Limit
      setCvError('El archivo excede el límite permitido de 5 MB');
      return;
    }

    setCvFile(file);
  };

  const removeCv = () => {
    setCvFile(null);
    setCvError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const isFormValid = validateForm();
    if (!cvFile) {
      setCvError('Debes adjuntar tu CV para poder postularte');
      return;
    }

    if (!isFormValid || cvError) return;

    setIsSubmitting(true);

    // Simulate backend submission process
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      // Generate a unique reference id for tracking
      const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
      setApplicationId(`${BRAND.slug.toUpperCase()}-TALENT-${randomId}`);
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }, 1800);
  };

  const resetPostulation = () => {
    setForm({
      fullName: '',
      email: '',
      phone: '',
      city: 'Neuquén',
      position: 'Asesor Inmobiliario',
      experience: 'Sin experiencia previa',
      aboutMe: ''
    });
    setCvFile(null);
    setCvError(null);
    setIsSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 animate-fade-in font-sans dark:bg-gray-950">
      {/* Premium Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-slate-900 to-blue-900 text-white py-24 md:py-32">
        <div className="absolute inset-0 opacity-15 mix-blend-overlay">
          <img 
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80" 
            alt="Team meeting background"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-accent-500/25 text-blue-100 border border-accent-500/30 uppercase tracking-widest mb-6 leading-none">
              <Sparkles className="w-4 h-4 text-blue-800 dark:text-accent-400 fill-current" />
              Sumate al Equipo {BRAND.name}
            </span>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white mb-6">
              Desarrollá tu potencial profesional
            </h1>
            <p className="text-lg md:text-xl text-blue-100/90 leading-relaxed max-w-2xl mx-auto font-light">
              Buscamos personas apasionadas, proactivas y con vocación de servicio para revolucionar el sector inmobiliario en la provincia de Neuquén.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-6xl mx-auto">
          
          {/* Left Column: Why Join */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="text-blue-800 dark:text-accent-400 text-xs font-black uppercase tracking-widest block mb-1">Tu oportunidad es hoy</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-blue-950 tracking-tight leading-tight">
                ¿Por qué unirte a {BRAND.name}?
              </h2>
              <p className="text-gray-500 mt-4 text-base dark:text-gray-400">
                Formá parte de un proyecto sólido en pleno crecimiento, donde tu talento se valora y se potencia día tras día con el mejor soporte logístico y tecnológico.
              </p>
            </div>

            {/* Benefits Cards block */}
            <div className="grid grid-cols-1 gap-6">
              {[
                {
                  icon: Users,
                  color: 'bg-accent-50 text-blue-800 dark:text-accent-400',
                  title: 'Cultura Colaborativa',
                  desc: 'Trabajá en un ambiente de apoyo mutuo con un excelente clima laboral, donde fomentamos el liderazgo y el compañerismo.'
                },
                {
                  icon: GraduationCap,
                  color: 'bg-blue-50 text-blue-900',
                  title: 'Capacitación Continua',
                  desc: 'Te formamos de manera gratuita en estrategias inmobiliarias avanzadas, negociación de alto nivel y marketing digital.'
                },
                {
                  icon: TrendingUp,
                  color: 'bg-emerald-50 text-emerald-800',
                  title: 'Altas Comisiones e Ingresos',
                  desc: 'Ofrecemos el esquema de comisiones y premios más competitivo y motivante de la región de la Patagonia.'
                },
                {
                  icon: Briefcase,
                  color: 'bg-purple-50 text-purple-700',
                  title: 'Herramientas de Vanguardia',
                  desc: 'Accedé a la mejor tecnología CRM inmobiliaria, cartelería de primer nivel e importantes pautas en portales líderes.'
                }
              ].map((b, idx) => (
                <div key={idx} className="flex gap-4 p-5 bg-white rounded-2xl border border-gray-150/80 shadow-xs hover:shadow-md transition-shadow dark:bg-gray-900 dark:border-gray-800/80">
                  <div className={`p-3 rounded-xl ${b.color} h-fit shrink-0`}>
                    <b.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-gray-900 text-base mb-1 dark:text-white">{b.title}</h4>
                    <p className="text-gray-500 text-sm leading-relaxed dark:text-gray-400">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Branch and contact info */}
            <div className="p-6 bg-blue-950 text-white rounded-3xl space-y-4 shadow-md relative overflow-hidden">
              <div className="absolute right-0 bottom-0 opacity-10 translate-x-12 translate-y-12">
                <Briefcase className="w-60 h-60 text-white" />
              </div>
              <h4 className="font-black text-lg tracking-tight z-15 relative">Sede Central Neuquén</h4>
              <p className="text-blue-150 text-sm z-15 relative">
                Nuestras modernas oficinas están ubicadas en el corazón del centro administrativo de Neuquén Capital.
              </p>
              <div className="space-y-2.5 pt-2 text-sm text-blue-100 z-15 relative">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-blue-800 dark:text-accent-400" />
                  <span>{BRAND.address.street}, {BRAND.address.city}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-blue-800 dark:text-accent-400" />
                  <span>{BRAND.phone.display}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-blue-800 dark:text-accent-400" />
                  <span>{BRAND.emails.jobs}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Application Form Container */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-[2.5rem] border border-gray-150 p-6 md:p-10 shadow-lg relative dark:bg-gray-900 dark:border-gray-800">
              
              {/* Form Content / Success state toggle */}
              {!isSubmitted ? (
                <>
                  <div className="mb-8">
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight dark:text-white">Postulate Aquí</h3>
                    <p className="text-gray-500 text-sm mt-1 dark:text-gray-400">Completa los campos requeridos para que nuestro equipo de recursos humanos evalúe tu perfil.</p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Full Name */}
                    <div>
                      <label htmlFor="fullName" className="block text-xs font-black uppercase text-gray-700 mb-2 tracking-widest flex items-center gap-1.5 dark:text-gray-200">
                        <User className="w-3.5 h-3.5 text-gray-400" />
                        Nombre Completo *
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-xl border ${errors.fullName ? 'border-red-500 bg-red-52/20 focus:border-red-500 focus:ring-red-400' : 'border-gray-250 focus:border-blue-900 focus:ring-blue-800'} text-gray-900 text-sm focus:outline-none focus:ring-1 transition-all dark:text-white`}
                        placeholder="Ej: Juan Pérez"
                      />
                      {errors.fullName && (
                        <p className="text-xs font-bold text-red-650 mt-1.5">{errors.fullName}</p>
                      )}
                    </div>

                    {/* Email and Phone Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Email */}
                      <div>
                        <label htmlFor="email" className="block text-xs font-black uppercase text-gray-700 mb-2 tracking-widest flex items-center gap-1.5 dark:text-gray-200">
                          <Mail className="w-3.5 h-3.5 text-gray-400" />
                          Email *
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 rounded-xl border ${errors.email ? 'border-red-500 bg-red-52/20 focus:border-red-500 focus:ring-red-400' : 'border-gray-250 focus:border-blue-900 focus:ring-blue-800'} text-gray-900 text-sm focus:outline-none focus:ring-1 transition-all dark:text-white`}
                          placeholder="ejemplo@email.com"
                        />
                        {errors.email && (
                          <p className="text-xs font-bold text-red-650 mt-1.5">{errors.email}</p>
                        )}
                      </div>

                      {/* Phone */}
                      <div>
                        <label htmlFor="phone" className="block text-xs font-black uppercase text-gray-700 mb-2 tracking-widest flex items-center gap-1.5 dark:text-gray-200">
                          <Phone className="w-3.5 h-3.5 text-gray-400" />
                          Teléfono de Contacto *
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 rounded-xl border ${errors.phone ? 'border-red-500 bg-red-52/20 focus:border-red-500 focus:ring-red-400' : 'border-gray-250 focus:border-blue-900 focus:ring-blue-800'} text-gray-900 text-sm focus:outline-none focus:ring-1 transition-all dark:text-white`}
                          placeholder="Ej: +54 299 123456"
                        />
                        {errors.phone && (
                          <p className="text-xs font-bold text-red-650 mt-1.5">{errors.phone}</p>
                        )}
                      </div>
                    </div>

                    {/* City / Location */}
                    <div>
                      <label htmlFor="city" className="block text-xs font-black uppercase text-gray-700 mb-2 tracking-widest flex items-center gap-1.5 dark:text-gray-200">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        Lugar de residencia
                      </label>
                      <input
                        type="text"
                        id="city"
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-250 focus:border-blue-900 focus:ring-blue-800 text-gray-900 text-sm focus:outline-none focus:ring-1 transition-all dark:text-white dark:border-gray-700"
                        placeholder="Ej: Neuquén, Plottier, Cipolletti"
                      />
                    </div>

                    {/* Position and Experience Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Position */}
                      <div>
                        <label htmlFor="position" className="block text-xs font-black uppercase text-gray-700 mb-2 tracking-widest dark:text-gray-200">
                          Puesto de Interés
                        </label>
                        <select
                          id="position"
                          name="position"
                          value={form.position}
                          onChange={handleChange}
                          className="w-full px-4 py-3 rounded-xl border border-gray-250 bg-white focus:border-blue-900 focus:ring-blue-800 text-gray-900 text-sm focus:outline-none focus:ring-1 transition-all dark:bg-gray-900 dark:text-white dark:border-gray-700"
                        >
                          {positions.map((p, i) => (
                            <option key={i} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>

                      {/* Experience */}
                      <div>
                        <label htmlFor="experience" className="block text-xs font-black uppercase text-gray-700 mb-2 tracking-widest dark:text-gray-200">
                          Experiencia en el Sector
                        </label>
                        <select
                          id="experience"
                          name="experience"
                          value={form.experience}
                          onChange={handleChange}
                          className="w-full px-4 py-3 rounded-xl border border-gray-250 bg-white focus:border-blue-900 focus:ring-blue-800 text-gray-900 text-sm focus:outline-none focus:ring-1 transition-all dark:bg-gray-900 dark:text-white dark:border-gray-700"
                        >
                          {experienceOptions.map((eo, i) => (
                            <option key={i} value={eo}>{eo}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* About me */}
                    <div>
                      <label htmlFor="aboutMe" className="block text-xs font-black uppercase text-gray-700 mb-2 tracking-widest flex items-center gap-1.5 dark:text-gray-200">
                        <FileText className="w-3.5 h-3.5 text-gray-400" />
                        Contanos sobre vos, tus motivaciones y tu perfil *
                      </label>
                      <textarea
                        id="aboutMe"
                        name="aboutMe"
                        rows={4}
                        value={form.aboutMe}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-xl border ${errors.aboutMe ? 'border-red-500 bg-red-52/20 focus:border-red-500 focus:ring-red-400' : 'border-gray-250 focus:border-blue-900 focus:ring-blue-800'} text-gray-900 text-sm focus:outline-none focus:ring-1 transition-all resize-none dark:text-white`}
                        placeholder="Podés detallar de dónde nos conocés, cuáles son tus fortalezas, tus objetivos laborales o tu experiencia previa relevante..."
                      />
                      {errors.aboutMe && (
                        <p className="text-xs font-bold text-red-650 mt-1.5">{errors.aboutMe}</p>
                      )}
                    </div>

                    {/* File Upload drag and drop */}
                    <div>
                      <label className="block text-xs font-black uppercase text-gray-700 mb-2 tracking-widest flex items-center gap-1.5 dark:text-gray-200">
                        <Upload className="w-3.5 h-3.5 text-gray-400" />
                        Adjuntar Currículum Vitae (CV) *
                      </label>
                      
                      {!cvFile ? (
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={triggerFileInput}
                          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-[140px]
                            ${isDragging 
                              ? 'border-blue-900 bg-blue-50/50' 
                              : 'border-gray-250 hover:border-blue-900 hover:bg-slate-50/70 dark:border-gray-700'}`}
                        >
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileInputChange}
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                          />
                          <div className="bg-blue-50 p-3 rounded-full text-blue-900 mb-3 group-hover:bg-blue-100 transition-colors">
                            <Upload className="w-6 h-6" />
                          </div>
                          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-100">
                            Arrastrá tu currículum aquí o hacé clic para buscarlo
                          </p>
                          <p className="text-xs text-gray-400 font-bold mt-1.5 uppercase tracking-wide">
                            Formatos soportados: PDF, Word (Max 5MB)
                          </p>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between p-4 bg-emerald-52/10 border border-emerald-150 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                              <p className="text-sm font-extrabold text-gray-900 max-w-[220px] md:max-w-xs truncate dark:text-white">{cvFile.name}</p>
                              <p className="text-xs text-gray-500 font-medium mt-0.5 dark:text-gray-400">{(cvFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={removeCv}
                            className="p-2 text-gray-400 hover:text-blue-800 hover:bg-accent-50 rounded-lg transition-colors"
                            title="Eliminar CV"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                      
                      {cvError && (
                        <p className="text-xs font-bold text-red-650 mt-1.5">{cvError}</p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-blue-950 hover:bg-slate-900 text-white font-extrabold py-4 rounded-xl shadow-md hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-sm md:text-base leading-none disabled:opacity-75 disabled:pointer-events-none"
                    >
                      {isSubmitting ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Procesando tu postulación...
                        </>
                      ) : (
                        <>
                          Enviar Postulación
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </>
                      )}
                    </button>
                  </form>
                </>
              ) : (
                /* Success State */
                <div className="text-center py-8 px-4 flex flex-col items-center justify-center">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  
                  <h3 className="text-2xl font-black text-gray-900 tracking-tight mb-3 dark:text-white">
                    ¡Postulación Recibida con éxito!
                  </h3>
                  
                  <p className="text-gray-500 text-sm md:text-base max-w-md leading-relaxed mb-6 dark:text-gray-400">
                    Muchas gracias, <strong className="text-gray-800 font-bold dark:text-gray-100">{form.fullName}</strong>. Hemos registrado correctamente tus datos de postulación para el puesto de <strong className="text-gray-850">{form.position}</strong>. 
                  </p>

                  <div className="bg-slate-50 border border-gray-150 rounded-2xl p-4 w-full max-w-sm mb-8 space-y-3 dark:bg-gray-950 dark:border-gray-800">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400 font-bold uppercase tracking-wide flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        ID de Seguimiento
                      </span>
                      <span className="font-mono font-black text-blue-900 bg-blue-52 px-2.5 py-1 rounded text-xs select-all">
                        {applicationId}
                      </span>
                    </div>
                    <div className="h-px bg-gray-200 dark:bg-gray-700" />
                    <div className="text-left text-xs text-gray-500 leading-relaxed font-medium dark:text-gray-400">
                      Nuestro personal de Recursos Humanos analizará tu currículum detalladamente. Nos comunicaremos directamente vía correo electrónico o por teléfono a la brevedad si tu perfil coincide con nuestras vacantes.
                    </div>
                  </div>

                  <button
                    onClick={resetPostulation}
                    className="text-sm font-black text-blue-900 hover:text-blue-700 transition-colors uppercase tracking-wider hover:underline"
                  >
                    Postular a otra posición / Modificar formulario
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
