import React, { useEffect, useRef, useState } from 'react';
import { Camera, Trash2, Save, RotateCcw, Phone, MessageCircle, Mail, Globe, Instagram, Facebook, Linkedin, Eye, EyeOff, UserRound } from 'lucide-react';
import { Agent, AgentSocial, VisibilitySettings } from '../types';
import {
  useAgentProfiles, saveAgentProfile, resetAgentProfile, getAgentProfile, DEFAULT_VISIBILITY, SOCIAL_NETWORKS, socialUrl, whatsappUrl,
} from '../services/agentProfiles';
import { crm, initials } from '../services/crmStore';
import { card, btn, btnPrimary, input, label, muted, Toast } from './crm/CrmUi';

const ROLE_SUGGESTIONS = ['Agente Inmobiliario', 'Agente Senior', 'Broker', 'Líder de Equipo', 'Martillero y Corredor Público', 'Tasador', 'Asesora Comercial', 'Gerente de Ventas'];
const VIS_LABELS: [keyof VisibilitySettings, string][] = [
  ['photo', 'Foto'], ['position', 'Título o puesto'], ['profession', 'Profesión / matrícula'], ['description', 'Sobre mí'],
  ['phone', 'Teléfono'], ['whatsapp', 'WhatsApp'], ['email', 'Email'], ['website', 'Sitio web y redes'],
];

/** Achica y recorta la foto a un cuadrado de 400 px para que pese poco. */
const resizePhoto = (file: File) => new Promise<string>((resolve, reject) => {
  const img = new Image();
  img.onload = () => {
    const size = 400;
    const side = Math.min(img.width, img.height);
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    cv.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
    URL.revokeObjectURL(img.src);
    resolve(cv.toDataURL('image/jpeg', 0.82));
  };
  img.onerror = reject;
  img.src = URL.createObjectURL(file);
});

const TikTokIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M16.6 3c.4 2.2 1.9 3.7 4.1 3.9v3.1c-1.5.1-2.9-.4-4.1-1.2v6.3c0 3.4-2.6 5.9-5.9 5.9S4.8 18.5 4.8 15.2c0-3.6 3.2-6.3 6.8-5.8v3.2c-1.6-.4-3.4.8-3.4 2.6 0 1.5 1.1 2.6 2.6 2.6 1.5 0 2.6-1.1 2.6-2.8V3h3.2z" /></svg>
);
const XIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" /></svg>
);
export const SOCIAL_ICONS: Record<keyof AgentSocial, React.FC<{ className?: string }>> = {
  instagram: Instagram, facebook: Facebook, linkedin: Linkedin, tiktok: TikTokIcon, x: XIcon,
};

/** Tarjeta pública del agente, igual a la que aparece en la ficha de cada propiedad. */
export const AgentPublicCard: React.FC<{ agent: Agent; propertyTitle?: string }> = ({ agent, propertyTitle }) => {
  const v = agent.visibilitySettings || DEFAULT_VISIBILITY;
  const wa = whatsappUrl(agent.whatsapp || agent.phone, propertyTitle ? `Hola ${agent.name}, quisiera consultar por la propiedad: ${propertyTitle}` : `Hola ${agent.name}, quisiera hacer una consulta.`);
  const socials = SOCIAL_NETWORKS.filter(n => agent.social?.[n.key]);
  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        {v.photo && agent.photo
          ? <img src={agent.photo} alt={agent.name} className="w-16 h-16 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700" />
          : <span className="w-16 h-16 rounded-full grid place-items-center bg-blue-900 text-white text-lg font-black dark:bg-accent-500 dark:text-blue-950">{initials(agent.name)}</span>}
        <div className="min-w-0">
          <h4 className="font-bold text-lg text-gray-900 truncate dark:text-gray-100">{agent.name}</h4>
          {v.position && agent.role && <p className="text-sm font-semibold text-blue-800 dark:text-accent-400">{agent.role}</p>}
          {v.profession && agent.profession && <p className="text-xs text-gray-500 dark:text-gray-400">{agent.profession}</p>}
        </div>
      </div>
      {v.description && agent.description && <p className="text-sm text-gray-600 mb-4 leading-relaxed dark:text-gray-300">{agent.description}</p>}
      <div className="space-y-2.5">
        {v.phone && agent.phone && (
          <a href={`tel:${agent.phone.replace(/[^\d+]/g, '')}`} className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors">
            <Phone className="w-5 h-5" />{agent.phone}
          </a>
        )}
        {v.whatsapp && wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors">
            <MessageCircle className="w-5 h-5" />WhatsApp
          </a>
        )}
        {v.email && agent.email && (
          <a href={`mailto:${agent.email}`} className="flex items-center justify-center gap-2 text-sm font-semibold text-gray-600 hover:text-blue-800 py-1 dark:text-gray-300 dark:hover:text-accent-400">
            <Mail className="w-4 h-4" />{agent.email}
          </a>
        )}
      </div>
      {v.website && (socials.length > 0 || agent.website) && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          {agent.website && (
            <a href={/^https?:/.test(agent.website) ? agent.website : `https://${agent.website}`} target="_blank" rel="noopener noreferrer" aria-label="Sitio web" title="Sitio web"
              className="w-10 h-10 grid place-items-center rounded-full bg-gray-100 text-gray-700 hover:bg-blue-900 hover:text-white transition-colors dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-accent-500 dark:hover:text-blue-950">
              <Globe className="w-[18px] h-[18px]" />
            </a>
          )}
          {socials.map(n => {
            const Icon = SOCIAL_ICONS[n.key];
            return (
              <a key={n.key} href={socialUrl(n.key, agent.social?.[n.key])} target="_blank" rel="noopener noreferrer" aria-label={n.label} title={n.label}
                className="w-10 h-10 grid place-items-center rounded-full bg-gray-100 text-gray-700 hover:bg-blue-900 hover:text-white transition-colors dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-accent-500 dark:hover:text-blue-950">
                <Icon className="w-[18px] h-[18px]" />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface Props {
  agentId: string;
  isOwnProfile: boolean;
}

/** Editor del perfil de un agente: foto, puesto, contacto, redes y qué se muestra en la web. */
export const AgentProfileEditor: React.FC<Props> = ({ agentId, isOwnProfile }) => {
  const agents = useAgentProfiles();
  const saved = agents.find(a => a.id === agentId)!;
  const [form, setForm] = useState<Agent>(saved);
  const [toastText, setToastText] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number>();

  useEffect(() => { setForm(saved); }, [agentId]); // eslint-disable-line react-hooks/exhaustive-deps

  const toast = (t: string) => { setToastText(t); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setToastText(''), 2600); };
  const set = <K extends keyof Agent>(k: K, v: Agent[K]) => setForm(prev => ({ ...prev, [k]: v }));
  const setSocial = (k: keyof AgentSocial, v: string) => setForm(prev => ({ ...prev, social: { ...prev.social, [k]: v } }));
  const vis = form.visibilitySettings || DEFAULT_VISIBILITY;
  const toggleVis = (k: keyof VisibilitySettings) => set('visibilitySettings', { ...vis, [k]: !vis[k] });
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  const onFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast('Elegí un archivo de imagen (JPG, PNG o WebP)'); return; }
    try { set('photo', await resizePhoto(file)); toast('Foto lista: guardá los cambios para publicarla'); }
    catch { toast('No se pudo leer la imagen'); }
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    saveAgentProfile(agentId, { ...form, position: form.role });
    crm.log('Perfil de agente actualizado', form.name, form.name);
    toast('Perfil guardado: ya se ve así en la web');
  };

  return (
    <div className="animate-fade-in">
      <form onSubmit={save} className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-6 items-start">
        <div className="space-y-6">
          {/* Foto */}
          <section className={`${card} p-6`}>
            <h3 className="font-bold text-gray-900 mb-4 dark:text-white">Foto de perfil</h3>
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); onFile(e.dataTransfer.files?.[0]); }}
              className={`flex flex-col sm:flex-row items-center gap-5 rounded-2xl border-2 border-dashed p-5 transition-colors ${dragOver ? 'border-blue-500 bg-blue-50 dark:border-accent-500 dark:bg-blue-950/50' : 'border-gray-200 dark:border-gray-700'}`}
            >
              <div className="relative shrink-0">
                {form.photo
                  ? <img src={form.photo} alt={form.name} className="w-28 h-28 rounded-full object-cover ring-4 ring-white shadow-lg dark:ring-gray-800" />
                  : <span className="w-28 h-28 rounded-full grid place-items-center bg-blue-900 text-white text-3xl font-black ring-4 ring-white shadow-lg dark:bg-accent-500 dark:text-blue-950 dark:ring-gray-800">{initials(form.name)}</span>}
                <button type="button" onClick={() => fileRef.current?.click()} aria-label="Cambiar foto"
                  className="absolute -bottom-1 -right-1 w-10 h-10 grid place-items-center rounded-full bg-accent-500 text-blue-950 shadow-md hover:bg-accent-400">
                  <Camera className="w-5 h-5" />
                </button>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-sm text-gray-700 dark:text-gray-200">Arrastrá una foto acá o elegila desde tu equipo.</p>
                <p className={`text-xs mt-1 ${muted}`}>JPG, PNG o WebP. Se recorta en cuadrado y se achica sola.</p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
                  <button type="button" className={btn} onClick={() => fileRef.current?.click()}><Camera className="w-4 h-4" />Subir foto</button>
                  {form.photo && <button type="button" className={btn} onClick={() => set('photo', '')}><Trash2 className="w-4 h-4" />Quitar</button>}
                </div>
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
            </div>
          </section>

          {/* Datos */}
          <section className={`${card} p-6`}>
            <h3 className="font-bold text-gray-900 mb-4 dark:text-white">Datos profesionales</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className={`${label} sm:col-span-2`}>Nombre y apellido<input className={input} required value={form.name} onChange={e => set('name', e.target.value)} /></label>
              <label className={label}>Título o puesto
                <input className={input} list="agent-roles" value={form.role} onChange={e => set('role', e.target.value)} placeholder="Ej: Agente Senior" />
                <datalist id="agent-roles">{ROLE_SUGGESTIONS.map(r => <option key={r} value={r} />)}</datalist>
              </label>
              <label className={label}>Profesión o matrícula<input className={input} value={form.profession || ''} onChange={e => set('profession', e.target.value)} placeholder="Ej: Martillera, Mat. 1234" /></label>
              <label className={label}>Oficina<input className={input} value={form.office || ''} onChange={e => set('office', e.target.value)} /></label>
              <label className={label}>Zona en la que trabaja<input className={input} value={form.location} onChange={e => set('location', e.target.value)} /></label>
              <label className={`${label} sm:col-span-2`}>
                <span className="flex justify-between">Sobre mí<span className={`font-normal ${(form.description || '').length > 280 ? 'text-amber-600' : muted}`}>{(form.description || '').length}/300</span></span>
                <textarea className={`${input} min-h-[96px]`} maxLength={300} value={form.description || ''} onChange={e => set('description', e.target.value)} placeholder="Contá tu experiencia y en qué te especializás." />
              </label>
            </div>
          </section>

          {/* Contacto */}
          <section className={`${card} p-6`}>
            <h3 className="font-bold text-gray-900 mb-4 dark:text-white">Contacto</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className={label}>Teléfono<input className={input} type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+54 299 456-0978" /></label>
              <label className={label}>WhatsApp<input className={input} type="tel" value={form.whatsapp || ''} onChange={e => set('whatsapp', e.target.value)} placeholder="5492994560978" />
                <span className={`font-normal text-[11px] ${muted}`}>Con código de país y sin 0 ni 15. Ej: 549 299 4560978</span>
              </label>
              <label className={label}>Email<input className={input} type="email" value={form.email} onChange={e => set('email', e.target.value)} /></label>
              <label className={label}>Sitio web<input className={input} value={form.website || ''} onChange={e => set('website', e.target.value)} placeholder="www.misitio.com" /></label>
            </div>
          </section>

          {/* Redes */}
          <section className={`${card} p-6`}>
            <h3 className="font-bold text-gray-900 mb-1 dark:text-white">Redes sociales</h3>
            <p className={`text-sm mb-4 ${muted}`}>Podés poner el usuario (@nombre) o el enlace completo. Las que dejes vacías no se muestran.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SOCIAL_NETWORKS.map(n => {
                const Icon = SOCIAL_ICONS[n.key];
                return (
                  <label key={n.key} className={label}>{n.label}
                    <span className="relative">
                      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input className={`${input} pl-9`} value={form.social?.[n.key] || ''} onChange={e => setSocial(n.key, e.target.value)} placeholder={n.placeholder} />
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Visibilidad */}
          <section className={`${card} p-6`}>
            <h3 className="font-bold text-gray-900 mb-1 dark:text-white">Qué se muestra en la web</h3>
            <p className={`text-sm mb-4 ${muted}`}>Elegí qué datos ven los clientes en la ficha de tus propiedades.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {VIS_LABELS.map(([k, l]) => (
                <button key={k} type="button" role="switch" aria-checked={vis[k]} onClick={() => toggleVis(k)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${vis[k]
                    ? 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950/60 dark:text-accent-300'
                    : 'border-gray-200 bg-white text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400'}`}>
                  <span className="flex items-center gap-2">{vis[k] ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}{l}</span>
                  <span className={`relative w-10 h-6 rounded-full transition-colors ${vis[k] ? 'bg-blue-800 dark:bg-accent-500' : 'bg-gray-300 dark:bg-gray-700'}`}>
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${vis[k] ? 'left-5' : 'left-1'}`} />
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Vista previa */}
        <aside className="xl:sticky xl:top-4 space-y-4">
          <div className={`${card} p-6 relative overflow-hidden`}>
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-900 to-accent-500" />
            <p className={`text-xs font-bold uppercase tracking-widest mb-4 ${muted}`}>Vista previa en la ficha</p>
            <h3 className="text-lg font-bold text-gray-900 mb-4 dark:text-white">Contactar al Agente</h3>
            <AgentPublicCard agent={form} propertyTitle="Casa de ejemplo" />
          </div>
          <div className={`${card} p-5 space-y-3`}>
            {dirty
              ? <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">Tenés cambios sin guardar.</p>
              : <p className={`text-sm ${muted}`}>{isOwnProfile ? 'Este es tu perfil.' : `Estás editando el perfil de ${saved.name}.`} Todo está guardado.</p>}
            <button type="submit" disabled={!dirty} className={`${btnPrimary} w-full disabled:opacity-50 disabled:cursor-not-allowed`}><Save className="w-4 h-4" />Guardar cambios</button>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" disabled={!dirty} className={`${btn} disabled:opacity-50`} onClick={() => setForm(saved)}>Descartar</button>
              <button type="button" className={btn} onClick={() => { resetAgentProfile(agentId); setForm(getAgentProfile(agentId)!); toast('Perfil de ejemplo restablecido'); }}>
                <RotateCcw className="w-4 h-4" />Restablecer
              </button>
            </div>
          </div>
        </aside>
      </form>
      <Toast text={toastText} />
    </div>
  );
};

export const AgentProfileIcon = UserRound;
