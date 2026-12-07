/**
 * Perfiles de los agentes para la demo.
 *
 * Parte de los agentes de ejemplo (MOCK_AGENTS) y guarda en el navegador los cambios
 * que se hacen desde "Mi perfil" del panel: foto, puesto, teléfono, redes, etc.
 * La ficha de cada propiedad y el panel leen de acá, así los cambios se ven en todo el sitio.
 */
import { useSyncExternalStore } from 'react';
import { Agent, AgentSocial, VisibilitySettings } from '../types';
import { MOCK_AGENTS } from './mockData';
import { storageKey } from '../config/brand';

const KEY = storageKey('agent-profiles');
const SESSION_KEY = storageKey('session-agent');

/** Nombre original de cada agente, para encontrar al responsable de cada propiedad aunque cambie su nombre. */
const ORIGINAL_NAME_TO_ID: Record<string, string> = Object.fromEntries(MOCK_AGENTS.map(a => [a.name, a.id]));

export const DEFAULT_VISIBILITY: VisibilitySettings = {
  name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true,
};

type Overrides = Record<string, Partial<Agent>>;

let overrides: Overrides | null = null;
let snapshot: Agent[] | null = null;
const listeners = new Set<() => void>();

const readOverrides = (): Overrides => {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') as Overrides; } catch { return {}; }
};
const build = (): Agent[] => {
  overrides ??= readOverrides();
  return MOCK_AGENTS.map(a => ({
    ...a,
    visibilitySettings: a.visibilitySettings || DEFAULT_VISIBILITY,
    social: a.social || {},
    ...overrides![a.id],
  }));
};
const getSnapshot = () => (snapshot ??= build());
const emit = () => { snapshot = null; listeners.forEach(l => l()); };

if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => { if (e.key === KEY) { overrides = null; emit(); } });
}

const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

export const useAgentProfiles = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
export const getAgentProfiles = getSnapshot;
export const getAgentProfile = (id: string) => getSnapshot().find(a => a.id === id);

export const saveAgentProfile = (id: string, data: Partial<Agent>) => {
  overrides ??= readOverrides();
  overrides = { ...overrides, [id]: { ...overrides[id], ...data } };
  try {
    localStorage.setItem(KEY, JSON.stringify(overrides));
  } catch {
    // Si la foto es muy pesada para el almacenamiento, se guarda el resto y la foto queda solo en memoria.
    const { photo, ...rest } = overrides[id];
    try { localStorage.setItem(KEY, JSON.stringify({ ...overrides, [id]: rest })); } catch { /* sin almacenamiento */ }
    void photo;
  }
  emit();
};

export const resetAgentProfile = (id: string) => {
  overrides ??= readOverrides();
  const { [id]: _, ...rest } = overrides;
  overrides = rest;
  try { localStorage.setItem(KEY, JSON.stringify(rest)); } catch { /* sin almacenamiento */ }
  emit();
};

/** Agente responsable de una propiedad (con su perfil actualizado). */
export const agentForPropertyName = (name: string) => {
  const id = ORIGINAL_NAME_TO_ID[name];
  return id ? getSnapshot().find(a => a.id === id) : getSnapshot().find(a => a.name === name);
};

// ---------- Sesión del panel ----------
/** Recuerda qué agente inició sesión (por su email; si no coincide, la demo usa el primer agente). */
export const setSessionAgentByEmail = (email: string) => {
  const e = email.trim().toLowerCase();
  const match = getSnapshot().find(a => a.email.toLowerCase() === e);
  try { sessionStorage.setItem(SESSION_KEY, match?.id || MOCK_AGENTS[0].id); } catch { /* sin almacenamiento */ }
};
export const getSessionAgentId = () => {
  try { return sessionStorage.getItem(SESSION_KEY) || MOCK_AGENTS[0].id; } catch { return MOCK_AGENTS[0].id; }
};

/** Enlaces de redes: acepta usuario (@nombre) o URL completa. */
export const SOCIAL_NETWORKS: { key: keyof AgentSocial; label: string; base: string; placeholder: string }[] = [
  { key: 'instagram', label: 'Instagram', base: 'https://instagram.com/', placeholder: '@usuario o enlace' },
  { key: 'facebook', label: 'Facebook', base: 'https://facebook.com/', placeholder: 'usuario o enlace' },
  { key: 'linkedin', label: 'LinkedIn', base: 'https://linkedin.com/in/', placeholder: 'usuario o enlace' },
  { key: 'tiktok', label: 'TikTok', base: 'https://tiktok.com/@', placeholder: '@usuario o enlace' },
  { key: 'x', label: 'X (Twitter)', base: 'https://x.com/', placeholder: '@usuario o enlace' },
];
export const socialUrl = (key: keyof AgentSocial, value?: string) => {
  const v = (value || '').trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  const net = SOCIAL_NETWORKS.find(n => n.key === key);
  return net ? net.base + v.replace(/^@/, '') : v;
};
export const whatsappUrl = (number?: string, text?: string) => {
  const n = (number || '').replace(/\D/g, '');
  return n ? `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}` : '';
};
