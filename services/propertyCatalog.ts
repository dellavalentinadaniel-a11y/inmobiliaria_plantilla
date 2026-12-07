// Catálogos editables del editor de propiedades: etiquetas y requisitos.
// Las opciones de base vienen de fábrica; las nuevas que crea el equipo se guardan
// en este navegador (demo) y quedan disponibles para todas las publicaciones.
import { useSyncExternalStore } from 'react';
import { storageKey } from '../config/brand';

export const DEFAULT_TAGS = ['Departamento', 'Monoambiente', 'Casa', 'Terreno', 'Oficina', 'Local comercial'];

export interface RequirementOption {
  name: string;
  /** Para qué operación se sugiere: venta, alquiler o ambas. */
  for: 'Sale' | 'Rent' | 'both';
  /** Ejemplo de detalle que se propone al asignarlo. */
  hint?: string;
}

export const DEFAULT_REQUIREMENTS: RequirementOption[] = [
  { name: 'Recibo de sueldo', for: 'Rent', hint: 'Últimos 3 recibos' },
  { name: 'Garante propietario', for: 'Rent', hint: 'Con inmueble en Neuquén' },
  { name: 'Seguro de caución', for: 'Rent' },
  { name: 'Anticipo', for: 'Rent', hint: '1 mes de alquiler' },
  { name: 'Depósito en garantía', for: 'Rent', hint: '1 mes' },
  { name: 'DNI', for: 'both' },
  { name: 'Seña', for: 'Sale', hint: '10% del valor' },
  { name: 'Constancia de CUIT/CUIL', for: 'both' },
];

interface CatalogState {
  tags: string[];
  requirements: RequirementOption[];
}

const KEY = storageKey('property-catalog');
const listeners = new Set<() => void>();

const load = (): CatalogState => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw) as Partial<CatalogState>;
      return {
        tags: Array.isArray(data.tags) ? data.tags : DEFAULT_TAGS,
        requirements: Array.isArray(data.requirements) ? data.requirements : DEFAULT_REQUIREMENTS,
      };
    }
  } catch { /* datos dañados: se usan los de fábrica */ }
  return { tags: DEFAULT_TAGS, requirements: DEFAULT_REQUIREMENTS };
};

let state = load();

const save = (next: CatalogState) => {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* sin espacio: queda en memoria */ }
  listeners.forEach((l) => l());
};

const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
const snapshot = () => state;

export const useCatalog = () => useSyncExternalStore(subscribe, snapshot, snapshot);

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const sameName = (a: string, b: string) => a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0;

export const catalog = {
  /** Agrega una etiqueta nueva y devuelve el nombre con el que quedó. */
  addTag(name: string) {
    const n = clean(name);
    if (!n) return '';
    const existing = state.tags.find((t) => sameName(t, n));
    if (existing) return existing;
    save({ ...state, tags: [...state.tags, n] });
    return n;
  },
  removeTag(name: string) {
    save({ ...state, tags: state.tags.filter((t) => t !== name) });
  },
  addRequirement(opt: RequirementOption) {
    const n = clean(opt.name);
    if (!n) return '';
    const existing = state.requirements.find((r) => sameName(r.name, n));
    if (existing) return existing.name;
    save({ ...state, requirements: [...state.requirements, { ...opt, name: n }] });
    return n;
  },
  updateRequirement(oldName: string, opt: RequirementOption) {
    const n = clean(opt.name);
    if (!n) return;
    save({ ...state, requirements: state.requirements.map((r) => (r.name === oldName ? { ...opt, name: n } : r)) });
  },
  removeRequirement(name: string) {
    save({ ...state, requirements: state.requirements.filter((r) => r.name !== name) });
  },
  reset() {
    save({ tags: DEFAULT_TAGS, requirements: DEFAULT_REQUIREMENTS });
  },
};
