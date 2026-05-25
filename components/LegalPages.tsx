import React, { useState } from 'react';
import { ShieldAlert, Key, Landmark, HelpCircle, FileText, ChevronRight, Clock, Scale } from 'lucide-react';

type LegalTab = 'aviso-legal' | 'privacidad' | 'cookies';

interface LegalPagesProps {
  initialTab?: LegalTab;
}

export const LegalPages: React.FC<LegalPagesProps> = ({ initialTab = 'aviso-legal' }) => {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);

  const tabs = [
    { id: 'aviso-legal' as LegalTab, label: 'Términos y Aviso Legal', icon: Landmark, description: 'Condiciones de uso y regulaciones del sitio' },
    { id: 'privacidad' as LegalTab, label: 'Política de Privacidad', icon: Key, description: 'Tratamiento de datos personales y seguridad' },
    { id: 'cookies' as LegalTab, label: 'Política de Cookies', icon: ShieldAlert, description: 'Uso de rastreadores y analíticas web' },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 animate-fade-in py-12 md:py-16 font-sans">
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* Page Header */}
        <div className="max-w-3xl mb-12">
          <span className="text-red-700 font-extrabold tracking-wider uppercase text-xs mb-3.5 px-3 py-1 bg-red-50 rounded-full inline-block border border-red-100">
            Marco de Compliance Jurídico
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
            Políticas y Acuerdos Legales
          </h1>
          <p className="text-gray-500 text-sm md:text-base">
            Leé atentamente los términos de uso, de privacidad y de cookies de <strong>ROOS Propiedades</strong>. Garantizamos absoluta transparencia en nuestras operaciones de intermediación inmobiliaria.
          </p>
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Sidebar Nav */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100/90 space-y-1.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-3.5 pb-2 block">Documentación:</span>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      window.scrollTo({ top: 150, behavior: 'smooth' });
                    }}
                    className={`w-full flex items-start gap-3.5 p-3.5 rounded-xl text-left transition-all group ${
                      isSelected 
                        ? 'bg-blue-900 text-white shadow-md' 
                        : 'hover:bg-gray-50 text-gray-700 hover:text-black border border-transparent'
                    }`}
                  >
                    <div className={`p-2 rounded-lg shrink-0 ${
                      isSelected ? 'bg-white/10 text-white' : 'bg-gray-50 text-gray-500 group-hover:bg-gray-100'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-grow min-w-0">
                      <p className="text-sm font-bold tracking-tight truncate">{tab.label}</p>
                      <p className={`text-[10px] mt-0.5 mt-0.5 leading-none transition-colors truncate ${
                        isSelected ? 'text-blue-105' : 'text-gray-450'
                      }`}>
                        {tab.description}
                      </p>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 self-center transition-all ${
                      isSelected ? 'opacity-100 translate-x-0.5' : 'opacity-30 group-hover:opacity-80'
                    }`} />
                  </button>
                );
              })}
            </div>

            {/* Quick Summary card */}
            <div className="bg-blue-900 rounded-2xl p-6 text-white shadow-md border border-blue-800">
              <div className="w-10 h-10 bg-white/10 rounded-xl text-white flex items-center justify-center mb-4">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold tracking-tight">Compromiso de Honestidad Jurídica</h3>
              <p className="text-xs text-blue-105 mt-2 leading-relaxed">
                Todas nuestras operaciones cuentan con el visado legal correspondiente, respetando la Ley de Defensa del Consumidor, leyes provinciales de colegiación de martilleros, y las mejores prácticas del mercado actual.
              </p>
            </div>
          </div>

          {/* Legal Text Panel */}
          <div className="lg:col-span-8 bg-white rounded-2xl p-6 md:p-10 shadow-sm border border-gray-100/90 leading-relaxed text-gray-600">
            
            {/* Aviso Legal Content */}
            {activeTab === 'aviso-legal' && (
              <div className="space-y-6 animate-fade-in text-sm md:text-base">
                <div className="border-b border-gray-100 pb-5 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-black text-gray-950">Aviso Legal y Condiciones de Uso</h2>
                    <p className="text-xs text-gray-400 mt-1">Garantías Contractuales y Validez Comercial</p>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-50 border border-gray-150 rounded-lg text-[11px] font-mono text-gray-500 self-start md:self-auto">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Actualizado: Mayo 2026</span>
                  </div>
                </div>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">1. Datos Identificatorios</h3>
                  <p>
                    En cumplimiento con los marcos de transparencia, declaramos que el propietario del dominio y la marca comercial es <strong>ROOS Propiedades</strong>, operando bajo certificación legal inmobiliaria autorizada para la intermediación de bienes raíces en la región de Neuquén Capital y zonas de influencia, Patagonia Argentina.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">2. Objeto y Alcance del Sitio</h3>
                  <p>
                    El presente canal digital provee información comercial de proyectos en Pozo, propiedades residenciales, comerciales, terrenos y lotes industriales aptos para el corretaje, tanto en operaciones de compraventa (Venta) como en arrendamientos de mediano y largo plazo (Alquiler).
                  </p>
                  <p>
                    Las descripciones de las propiedades, renders promocionales, medidas estimadas en metros cuadrados (m²), servicios, planos esquemáticos e informaciones de tasación se ofrecen a título meramente orientativo. Los valores definitivos serán confirmados mediante los respectivos boletos de compraventa, reservas firmadas o escrituras formales.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">3. Derechos de Propiedad Intelectual</h3>
                  <p>
                    Todo el material fotográfico, videos descriptivos, logos comerciales, textos originales e interfaces presentes en este portal pertenecen con exclusividad a ROOS Propiedades o a sus licenciantes. Queda prohibida la reproducción parcial o total con fines lucrativos ajenos a la relación comercial pactada con esta inmobiliaria sin mediar expreso consentimiento por escrito.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">4. Exención de Responsabilidad</h3>
                  <p>
                    ROOS Propiedades realiza el máximo esfuerzo para mantener actualizadas las propiedades, dimensiones de construcción, precios, disponibilidad y condiciones de financiación (tasas informadas en calculadora hipotecaria). No obstante, los inmuebles publicados pueden retirarse del mercado o cambiar sus condiciones económicas sin previo aviso de acuerdo a la coyuntura del mercado y decisiones de los titulares registrales de cada inmueble.
                  </p>
                </section>
              </div>
            )}

            {/* Politica de Privacidad Content */}
            {activeTab === 'privacidad' && (
              <div className="space-y-6 animate-fade-in text-sm md:text-base">
                <div className="border-b border-gray-100 pb-5 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-black text-gray-950">Política de Privacidad y Confidencialidad</h2>
                    <p className="text-xs text-gray-400 mt-1">Conforme a la Ley de Protección de Datos Personales</p>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-50 border border-gray-150 rounded-lg text-[11px] font-mono text-gray-500 self-start md:self-auto">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Actualizado: Mayo 2026</span>
                  </div>
                </div>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">1. Compromiso de Privacidad</h3>
                  <p>
                    En ROOS Propiedades valoramos tu confianza. Ninguno de los datos suministrados mediante nuestros formularios de contacto, tasación online o suscripción a boletines informativos será transferido, comercializado ni divulgado maliciosamente a terceros sin tu consentimiento lícito previo.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">2. Datos Recolectados y Finalidad</h3>
                  <p>
                    Cuando decides rellenar el formulario de contacto para consultar información sobre alguna propiedad (ej. Duplex Cumelén, Terreno Villa María, etc.), guardamos únicamente información básica indexada:
                  </p>
                  <ul className="list-disc pl-5 mt-2 space-y-1 text-gray-500">
                    <li>Nombre Completo (para dirigirnos a vos adecuadamente).</li>
                    <li>Correo electrónico de destino y teléfono de contacto (para enviar la propuesta comercial solicitada).</li>
                    <li>Motivo del interés (Comprar, Alquilar, Tasar) y el mensaje de texto redactado de forma voluntaria.</li>
                  </ul>
                  <p className="mt-2 text-xs text-gray-450 italic">
                    Estos datos se guardan estrictamente para la gestión de las consultas de corretaje habituales y para derivar la atención al agente inmobiliario asignado de la firma.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">3. Derechos de Acceso, Rectificación y Cancelación (Derechos ARCO)</h3>
                  <p>
                    Puedes ejercer en todo momento tus derechos de acceso, modificación o supresión de tus datos de contacto registrados. Para realizar esta solicitud, basta con dirigirte mediante correo electrónico certificado a <a href="mailto:privacidad@roospropiedades.com.ar" className="text-blue-900 hover:underline font-semibold">privacidad@roospropiedades.com.ar</a> detallando el requerimiento en el asunto del mensaje.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">4. Seguridad Tecnológica</h3>
                  <p>
                    Este sitio cuenta con encriptación avanzada SSL para salvaguardar la transmisión de datos sensibles de punta a punta entre los dispositivos móviles/ordenadores personales de los clientes y nuestro hosting seguro.
                  </p>
                </section>
              </div>
            )}

            {/* Politica de Cookies Content */}
            {activeTab === 'cookies' && (
              <div className="space-y-6 animate-fade-in text-sm md:text-base">
                <div className="border-b border-gray-100 pb-5 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-black text-gray-950">Política de Cookies y Rastreadores</h2>
                    <p className="text-xs text-gray-400 mt-1">Uso técnico del almacenamiento local de cookies</p>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-50 border border-gray-150 rounded-lg text-[11px] font-mono text-gray-500 self-start md:self-auto">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Actualizado: Mayo 2026</span>
                  </div>
                </div>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">1. ¿Qué es una cookie?</h3>
                  <p>
                    Una cookie es un pequeño archivo de texto enviado por un sitio web y almacenado en el navegador del usuario, que permite recordar información de configuración, sesiones de usuario, e indicadores analíticos de navegación utilitaria.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">2. Cookies Utilizadas</h3>
                  <p>
                    En nuestro sitio de ROOS Propiedades, las cookies operan de manera exclusiva en las siguientes categorías:
                  </p>
                  <div className="overflow-x-auto mt-4 border border-gray-150 rounded-xl bg-gray-50/50">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-gray-100 border-b border-gray-150 font-bold text-gray-700">
                          <th className="p-3">Categoría</th>
                          <th className="p-3">Propósito Directo</th>
                          <th className="p-3">Origen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-gray-600 font-medium">
                        <tr>
                          <td className="p-3 font-bold text-blue-950">Técnicas / Esenciales</td>
                          <td className="p-3">Guardar el consentimiento de cookies (ej. banner de cookies) y sesión del agente.</td>
                          <td className="p-3">Propio de ROOS</td>
                        </tr>
                        <tr>
                          <td className="p-3 font-bold text-emerald-750">Análisis / Tráfico</td>
                          <td className="p-3">Detectar comportamiento de vistas y duración en listados de propiedades.</td>
                          <td className="p-3">Google Analytics</td>
                        </tr>
                        <tr>
                          <td className="p-3 font-bold text-amber-700">Redes Sociales</td>
                          <td className="p-3">Habilitar enlaces de compartir hacia WhatsApp, Facebook, LinkedIn o Instagram de forma eficiente.</td>
                          <td className="p-3">Terceros</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-blue-900 border-l-2 border-blue-900 pl-3">3. Configuración y Desactivación</h3>
                  <p>
                    Puedes bloquear o eliminar estas cookies modificando las preferencias de privacidad de tu propio navegador web (Google Chrome, Firefox, Safari o Microsoft Edge). Si decides deshabilitar las cookies por completo, es posible que algunas funcionalidades específicas del sitio pierdan eficiencia (como recordar tus filtros preferidos).
                  </p>
                </section>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
