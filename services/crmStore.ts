/**
 * Base de datos de la demo del panel comercial (CRM).
 *
 * Guarda clientes, formularios recibidos desde el sitio, consultas, operaciones
 * y el historial de cambios en el navegador (localStorage). Los formularios del
 * sitio público escriben acá, así que lo que envía un visitante aparece en el panel.
 * Las fechas se mueven solas para que la demo siempre parezca "de esta semana".
 */
import { useSyncExternalStore } from 'react';
import { Property } from '../types';
import { MOCK_AGENTS, MOCK_PROPERTIES } from './mockData';
import { storageKey } from '../config/brand';
import { getAgentProfiles } from './agentProfiles';

// ---------- Tipos ----------
export type ClienteTipo = 'Comprador' | 'Inquilino' | 'Propietario' | 'Inversor';
export type ClienteEstado = 'Activo' | 'En negociación' | 'Cerró' | 'Inactivo';
export type Origen = 'Sitio web' | 'WhatsApp' | 'Portal' | 'Instagram' | 'Oficina' | 'Referido';
export type Etapa = 'Nueva' | 'Contactada' | 'Visita' | 'Negociación' | 'Cerrada';
export type EnvioEstado = 'Sin leer' | 'Leído' | 'Convertido' | 'Descartado';
export type FormName = 'Contacto de propiedad' | 'Tasación' | 'Publicá tu propiedad' | 'Búsqueda personalizada' | 'Newsletter';
export type OpEstado = 'Reserva' | 'Boleto' | 'Escritura' | 'Contrato firmado';
export type Operacion = 'Venta' | 'Alquiler';
export type Moneda = 'USD' | 'ARS';

export interface Cliente {
  id: string; nombre: string; email: string; tel: string;
  tipo: ClienteTipo; estado: ClienteEstado; origen: Origen; agente: string;
  op: Operacion | ''; busca: Property['type'] | ''; zona: string;
  presupuesto: number | ''; cur: Moneda; dorm: number | ''; notas: string; alta: string;
}
export interface Envio {
  id: string; form: FormName; nombre: string; email: string; tel: string;
  estado: EnvioEstado; fecha: string; ts: number; pagina: string;
  prop?: string; mensaje?: string; direccion?: string; tipo?: string; op?: string;
  zona?: string; presupuesto?: string; precio?: string; m2?: string; cliente?: string;
}
export interface Lead {
  id: string; name: string; cliente: string; prop: string; orig: Origen; stage: Etapa;
  agent: string; next: string; date: string; time: string; msg: string; created: string;
}
export interface Op {
  id: string; prop: string; cliente: string; tipo: Operacion; estado: OpEstado;
  monto: number; cur: Moneda; comision: number; agente: string; fecha: string; fin: string;
}
export interface LogEntry { id: string; w: string; r: string; by: string; ts: number }

export interface CrmState {
  version: number; baseDay: string;
  clientes: Cliente[]; envios: Envio[]; leads: Lead[]; ops: Op[]; log: LogEntry[];
  /** Propiedades destacadas en portada y vistas por ficha (datos de demo). */
  featured: string[]; views: Record<string, number>;
}

// ---------- Constantes ----------
export const STAGES: Etapa[] = ['Nueva', 'Contactada', 'Visita', 'Negociación', 'Cerrada'];
export const ORIGENES: Origen[] = ['Sitio web', 'WhatsApp', 'Portal', 'Instagram', 'Oficina', 'Referido'];
export const CLIENTE_TIPOS: ClienteTipo[] = ['Comprador', 'Inquilino', 'Propietario', 'Inversor'];
export const CLIENTE_ESTADOS: ClienteEstado[] = ['Activo', 'En negociación', 'Cerró', 'Inactivo'];
export const OP_ESTADOS: OpEstado[] = ['Reserva', 'Boleto', 'Escritura', 'Contrato firmado'];
export const FORMS: Record<FormName, string[]> = {
  'Contacto de propiedad': ['prop', 'mensaje'],
  'Tasación': ['direccion', 'tipo', 'm2', 'mensaje'],
  'Publicá tu propiedad': ['direccion', 'tipo', 'op', 'precio', 'mensaje'],
  'Búsqueda personalizada': ['op', 'tipo', 'zona', 'presupuesto', 'mensaje'],
  'Newsletter': ['zona'],
};
export const FIELD_LABELS: Record<string, string> = {
  prop: 'Propiedad', mensaje: 'Mensaje', direccion: 'Dirección', tipo: 'Tipo de inmueble', m2: 'Superficie (m²)',
  op: 'Operación', precio: 'Precio pretendido', zona: 'Zona de interés', presupuesto: 'Presupuesto',
};
export const TYPE_LABEL: Record<Property['type'], string> = {
  House: 'Casa', Apartment: 'Departamento', Condo: 'Oficina / Local', Land: 'Lote',
};
export const AGENT_COLORS = ['#0e7490', '#2563eb', '#7c3aed', '#0f766e', '#c2410c'];
const profile = (id: string) => getAgentProfiles().find(a => a.id === id);
/** Agentes del equipo; nombre, puesto y foto salen del perfil que cada uno edita en el panel. */
export const CRM_AGENTS = MOCK_AGENTS.slice(0, 5).map((a, i) => ({
  id: a.id,
  color: AGENT_COLORS[i % AGENT_COLORS.length],
  get name() { return profile(a.id)?.name || a.name; },
  get role() { return profile(a.id)?.role || a.role; },
  get photo() { return profile(a.id)?.photo || ''; },
}));
export const agentById = (id: string) => CRM_AGENTS.find(a => a.id === id);
const ORIGINAL_AGENT_IDS: Record<string, string> = Object.fromEntries(MOCK_AGENTS.map(a => [a.name, a.id]));
export const agentIdByName = (name?: string) => (name && ORIGINAL_AGENT_IDS[name]) || CRM_AGENTS.find(a => a.name === name)?.id || '';

// ---------- Fechas ----------
const pad = (n: number) => String(n).padStart(2, '0');
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const startOfToday = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
export const dayAdd = (n: number) => { const t = startOfToday(); t.setDate(t.getDate() + n); return isoDay(t); };
export const today = () => dayAdd(0);
export const dayDiff = (s: string) => {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  return Math.round((new Date(y, m - 1, d).getTime() - startOfToday().getTime()) / 864e5);
};
export const dayLabel = (s: string) => {
  const k = dayDiff(s);
  if (k === null) return '';
  if (k === 0) return 'Hoy';
  if (k === 1) return 'Mañana';
  if (k === -1) return 'Ayer';
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' });
};
export const tsLabel = (t: number) => {
  const x = new Date(t);
  const hm = `${pad(x.getHours())}:${pad(x.getMinutes())}`;
  const k = dayDiff(isoDay(x));
  return `${k === 0 ? 'hoy' : k === -1 ? 'ayer' : x.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}, ${hm}`;
};
const shiftDay = (s: string, n: number) => {
  if (!s) return s;
  const [y, m, d] = s.split('-').map(Number);
  const x = new Date(y, m - 1, d); x.setDate(x.getDate() + n); return isoDay(x);
};

// ---------- Utilidades ----------
export const money = (n: number | '' | undefined, cur: Moneda) => `${cur === 'USD' ? 'US$ ' : '$ '}${Number(n || 0).toLocaleString('es-AR')}`;
export const initials = (n: string) => String(n || '?').split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
export const newId = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const hash = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const opOf = (p?: Property): Operacion => (p?.operation === 'Rent' ? 'Alquiler' : 'Venta');

/** Código corto de cada propiedad, estable según el orden del catálogo (SG-101, SG-102…). */
export const propertyCode = (id: string, props: Property[] = MOCK_PROPERTIES) => {
  const i = props.findIndex(p => p.id === id);
  return i >= 0 ? `SG-${101 + i}` : 'SG-—';
};

/** Propiedades publicadas que coinciden con lo que busca un cliente. */
export const matchProperties = (c: Cliente, props: Property[]) => props.filter(p =>
  p.status === 'available' &&
  (!c.op || opOf(p) === c.op) &&
  (!c.busca || p.type === c.busca) &&
  (!c.presupuesto || p.currency !== c.cur || p.price <= Number(c.presupuesto) * 1.1) &&
  (!c.dorm || p.beds >= Number(c.dorm)) &&
  (!c.zona || p.location.toLowerCase().includes(c.zona.toLowerCase().split(',')[0].trim()))
);

// ---------- Datos de ejemplo ----------
const VERSION = 1;
const KEY = storageKey('crm-demo');

const seed = (): CrmState => {
  const P = MOCK_PROPERTIES;
  const pick = (i: number) => P[i % P.length];
  const ag = (i: number) => CRM_AGENTS[i % CRM_AGENTS.length].id;
  const sale = P.filter(p => p.operation === 'Sale');
  const rent = P.filter(p => p.operation === 'Rent');

  const cli = (i: number, nombre: string, tipo: ClienteTipo, o: Partial<Cliente>): Cliente => ({
    id: `c${i}`, nombre, email: `${nombre.split(' ')[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}.${nombre.split(' ')[1]?.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}@correo.com`,
    tel: `+54 299 4${String(10 + i * 7).padStart(2, '0')}-${String(1000 + i * 137).slice(0, 4)}`,
    tipo, estado: 'Activo', origen: 'Sitio web', agente: ag(i), op: '', busca: '', zona: '', presupuesto: '', cur: 'USD', dorm: '', notas: '', alta: dayAdd(-30 + i * 2), ...o,
  });
  const clientes: Cliente[] = [
    cli(1, 'Valentina Sosa', 'Comprador', { op: 'Venta', busca: 'House', zona: 'Neuquén Capital', presupuesto: 220000, dorm: 3, origen: 'Sitio web', notas: 'Busca casa con patio para la familia, cerca de escuelas.' }),
    cli(2, 'Federico Álvarez', 'Inversor', { op: 'Venta', busca: 'Apartment', zona: 'Neuquén', presupuesto: 120000, origen: 'Referido', estado: 'En negociación', notas: 'Compra para renta. Interesado en departamentos cerca de Vaca Muerta.' }),
    cli(3, 'Lucía Fernández', 'Inquilino', { op: 'Alquiler', busca: 'Apartment', zona: 'Neuquén Capital', presupuesto: 900000, cur: 'ARS', dorm: 1, origen: 'Instagram' }),
    cli(4, 'Gustavo Pereyra', 'Propietario', { origen: 'Oficina', notas: 'Quiere tasar su casa en Plottier para vender en 2027.' }),
    cli(5, 'Carolina Méndez', 'Comprador', { op: 'Venta', busca: 'House', zona: 'San Martín de los Andes', presupuesto: 300000, dorm: 2, origen: 'Portal' }),
    cli(6, 'Joaquín Torres', 'Inquilino', { op: 'Alquiler', busca: 'House', zona: 'Neuquén', presupuesto: 1500000, cur: 'ARS', dorm: 2, origen: 'WhatsApp', estado: 'Cerró' }),
    cli(7, 'María José Ruiz', 'Propietario', { origen: 'Sitio web', notas: 'Ofrece departamento en el Centro para alquilar.' }),
    cli(8, 'Diego Castro', 'Comprador', { op: 'Venta', busca: 'Land', zona: 'Plottier', presupuesto: 60000, origen: 'Sitio web' }),
    cli(9, 'Paula Giménez', 'Inquilino', { op: 'Alquiler', busca: 'Apartment', zona: 'Neuquén', presupuesto: 750000, cur: 'ARS', dorm: 1, origen: 'Portal', estado: 'En negociación' }),
    cli(10, 'Ramiro Acosta', 'Inversor', { op: 'Venta', busca: 'Land', zona: 'Añelo', presupuesto: 90000, origen: 'Referido' }),
    cli(11, 'Florencia Navarro', 'Comprador', { op: 'Venta', busca: 'Apartment', zona: 'Neuquén Capital', presupuesto: 140000, dorm: 2, origen: 'Instagram', estado: 'Cerró' }),
    cli(12, 'Hernán Molina', 'Propietario', { origen: 'Referido', notas: 'Tiene lote en Centenario, quiere publicarlo.' }),
    cli(13, 'Agustina Romero', 'Comprador', { op: 'Venta', busca: 'House', zona: 'Villa La Angostura', presupuesto: 400000, dorm: 3, origen: 'Sitio web', estado: 'Inactivo' }),
    cli(14, 'Tomás Herrera', 'Inquilino', { op: 'Alquiler', busca: 'House', zona: 'Plottier', presupuesto: 1200000, cur: 'ARS', dorm: 3, origen: 'Oficina' }),
  ];

  const ts = (d: number, h: number, m = 0) => { const t = startOfToday(); t.setDate(t.getDate() + d); t.setHours(h, m); return t.getTime(); };
  const env = (i: number, form: FormName, nombre: string, d: number, h: number, estado: EnvioEstado, o: Partial<Envio> = {}): Envio => ({
    id: `e${i}`, form, nombre, email: `${nombre.split(' ')[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}@correo.com`, tel: '', estado,
    fecha: dayAdd(d), ts: ts(d, h, (i * 13) % 60), pagina: form === 'Contacto de propiedad' ? `/propiedad/${o.prop || ''}` : '/contacto', ...o,
  });
  const envios: Envio[] = [
    env(1, 'Contacto de propiedad', 'Martina López', 0, 10, 'Sin leer', { prop: sale[0]?.id, mensaje: '¿Se puede visitar este sábado? Me interesa mucho.', tel: '+54 299 512-3344' }),
    env(2, 'Tasación', 'Ricardo Vidal', 0, 9, 'Sin leer', { direccion: 'Belgrano 845, Neuquén', tipo: 'Casa', m2: '180', mensaje: 'Quiero saber cuánto vale mi casa para venderla.' }),
    env(3, 'Búsqueda personalizada', 'Sabrina Ortiz', -1, 18, 'Sin leer', { op: 'Alquiler', tipo: 'Departamento', zona: 'Centro, Neuquén', presupuesto: '850000', mensaje: 'Busco 2 ambientes, con mascotas.' }),
    env(4, 'Publicá tu propiedad', 'María José Ruiz', -2, 11, 'Convertido', { direccion: 'Alberdi 210, Neuquén', tipo: 'Departamento', op: 'Alquiler', precio: '780000', cliente: 'c7' }),
    env(5, 'Contacto de propiedad', 'Valentina Sosa', -3, 20, 'Convertido', { prop: sale[1]?.id, mensaje: '¿Aceptan crédito hipotecario?', cliente: 'c1' }),
    env(6, 'Newsletter', 'Pablo Rinaldi', -3, 8, 'Leído', { zona: 'Plottier' }),
    env(7, 'Contacto de propiedad', 'Lucía Fernández', -4, 15, 'Convertido', { prop: rent[0]?.id, mensaje: '¿Piden garantía propietaria?', cliente: 'c3' }),
    env(8, 'Tasación', 'Gustavo Pereyra', -5, 12, 'Convertido', { direccion: 'Ruta 22 km 1230, Plottier', tipo: 'Casa', m2: '240', cliente: 'c4' }),
    env(9, 'Búsqueda personalizada', 'Diego Castro', -6, 17, 'Convertido', { op: 'Venta', tipo: 'Lote', zona: 'Plottier', presupuesto: '60000', cliente: 'c8' }),
    env(10, 'Contacto de propiedad', 'Nicolás Bravo', -7, 21, 'Descartado', { prop: sale[3]?.id, mensaje: 'Hola, ¿precio final?' }),
    env(11, 'Newsletter', 'Camila Funes', -8, 9, 'Leído', { zona: 'San Martín de los Andes' }),
    env(12, 'Contacto de propiedad', 'Carolina Méndez', -9, 14, 'Convertido', { prop: sale[5]?.id, mensaje: 'Quiero coordinar una visita en enero.', cliente: 'c5' }),
    env(13, 'Publicá tu propiedad', 'Hernán Molina', -10, 10, 'Convertido', { direccion: 'Lote 14, Centenario', tipo: 'Lote', op: 'Venta', precio: '45000', cliente: 'c12' }),
    env(14, 'Búsqueda personalizada', 'Tomás Herrera', -11, 19, 'Convertido', { op: 'Alquiler', tipo: 'Casa', zona: 'Plottier', presupuesto: '1200000', cliente: 'c14' }),
    env(15, 'Contacto de propiedad', 'Andrea Paz', -12, 16, 'Leído', { prop: rent[2]?.id, mensaje: '¿Está disponible desde febrero?' }),
    env(16, 'Tasación', 'Jorge Benítez', -13, 11, 'Leído', { direccion: 'Mitre 1500, Cipolletti', tipo: 'Departamento', m2: '70' }),
  ];

  const lead = (i: number, name: string, cliente: string, prop: Property | undefined, stage: Etapa, o: Partial<Lead> = {}): Lead => ({
    id: `l${i}`, name, cliente, prop: prop?.id || P[0].id, orig: 'Sitio web', stage, agent: agentIdByName(prop?.agent.name) || ag(i),
    next: 'Primer contacto', date: '', time: '', msg: '', created: dayAdd(-14 + i), ...o,
  });
  const leads: Lead[] = [
    lead(1, 'Martina López', '', sale[0], 'Nueva', { agent: '', msg: '¿Se puede visitar este sábado?', created: dayAdd(0) }),
    lead(2, 'Sabrina Ortiz', '', rent[1], 'Nueva', { agent: '', orig: 'WhatsApp', created: dayAdd(-1) }),
    lead(3, 'Valentina Sosa', 'c1', sale[1], 'Visita', { next: 'Visita con la familia', date: dayAdd(1), time: '11:00', msg: '¿Aceptan crédito hipotecario?' }),
    lead(4, 'Lucía Fernández', 'c3', rent[0], 'Contactada', { next: 'Enviar requisitos de garantía', orig: 'Instagram' }),
    lead(5, 'Carolina Méndez', 'c5', sale[5], 'Visita', { next: 'Recorrida y fotos', date: dayAdd(3), time: '16:30', orig: 'Portal' }),
    lead(6, 'Federico Álvarez', 'c2', sale[2], 'Negociación', { next: 'Contraoferta del propietario', orig: 'Referido' }),
    lead(7, 'Paula Giménez', 'c9', rent[3], 'Negociación', { next: 'Revisar contrato', orig: 'Portal' }),
    lead(8, 'Diego Castro', 'c8', sale.find(p => p.type === 'Land') || sale[6], 'Contactada', { next: 'Enviar plano del lote' }),
    lead(9, 'Tomás Herrera', 'c14', rent[4], 'Visita', { next: 'Visita al mediodía', date: dayAdd(0), time: '13:00', orig: 'Oficina' }),
    lead(10, 'Joaquín Torres', 'c6', rent[5], 'Cerrada', { next: 'Contrato firmado', orig: 'WhatsApp' }),
    lead(11, 'Florencia Navarro', 'c11', sale[7], 'Cerrada', { next: 'Escritura realizada', orig: 'Instagram' }),
    lead(12, 'Andrea Paz', '', rent[2], 'Contactada', { next: 'Confirmar fecha de ingreso' }),
    lead(13, 'Ramiro Acosta', 'c10', sale.find(p => p.location.includes('Añelo')) || sale[8], 'Visita', { next: 'Visita al lote', date: dayAdd(5), time: '10:00', orig: 'Referido' }),
    lead(14, 'Agustina Romero', 'c13', sale[9], 'Nueva', { agent: '', orig: 'Sitio web', created: dayAdd(-2) }),
  ];

  const opOfProp = (i: number, p: Property | undefined, cliente: string, estado: OpEstado, d: number, fin = ''): Op => ({
    id: `o${i}`, prop: p?.id || P[0].id, cliente, tipo: opOf(p), estado, monto: p?.price || 0, cur: p?.currency || 'USD',
    comision: Math.round((p?.price || 0) * (p?.operation === 'Rent' ? 1 : 0.03)), agente: agentIdByName(p?.agent.name) || ag(i), fecha: dayAdd(d), fin,
  });
  const ops: Op[] = [
    opOfProp(1, sale[7], 'c11', 'Escritura', -12),
    opOfProp(2, rent[5], 'c6', 'Contrato firmado', -20, dayAdd(60)),
    opOfProp(3, sale[2], 'c2', 'Reserva', -2),
    opOfProp(4, rent[3], 'c9', 'Boleto', -1),
    opOfProp(5, sale[10], '', 'Escritura', -25),
    opOfProp(6, rent[6], '', 'Contrato firmado', -40, dayAdd(45)),
  ];

  const lg = (i: number, w: string, r: string, by: string, d: number, h: number): LogEntry => ({ id: `g${i}`, w, r, by, ts: ts(d, h, (i * 7) % 60) });
  const code = (p?: Property) => (p ? propertyCode(p.id) : '');
  const log: LogEntry[] = [
    lg(1, 'Formulario recibido', 'Contacto de propiedad · Martina López', 'Sitio web', 0, 10),
    lg(2, 'Formulario recibido', 'Tasación · Ricardo Vidal', 'Sitio web', 0, 9),
    lg(3, 'Visita agendada', `Valentina Sosa · ${code(sale[1])}`, CRM_AGENTS[0].name, -1, 17),
    lg(4, 'Operación registrada', `${code(rent[3])} · Boleto`, CRM_AGENTS[2].name, -1, 12),
    lg(5, 'Formulario convertido en cliente', 'Publicá tu propiedad · María José Ruiz', CRM_AGENTS[1].name, -2, 12),
    lg(6, 'Operación registrada', `${code(sale[2])} · Reserva`, CRM_AGENTS[3].name, -2, 10),
    lg(7, 'Cliente creado', 'Gustavo Pereyra · Propietario', CRM_AGENTS[4].name, -5, 13),
    lg(8, 'Destacada en portada', `${code(sale[0])} · ${sale[0]?.title}`, 'Administración', -6, 9),
    lg(9, 'Operación actualizada', `${code(sale[7])} · Escritura`, CRM_AGENTS[0].name, -12, 15),
  ];

  const views: Record<string, number> = {};
  P.forEach(p => { views[p.id] = 80 + (hash(p.id) % 900); });

  return { version: VERSION, baseDay: today(), clientes, envios, leads, ops, log, featured: P.slice(0, 3).map(p => p.id), views };
};

/** Corre todas las fechas para que la demo se mantenga actual. */
const shiftAll = (s: CrmState, n: number): CrmState => ({
  ...s,
  baseDay: today(),
  clientes: s.clientes.map(c => ({ ...c, alta: shiftDay(c.alta, n) })),
  envios: s.envios.map(e => ({ ...e, fecha: shiftDay(e.fecha, n), ts: e.ts + n * 864e5 })),
  leads: s.leads.map(l => ({ ...l, created: shiftDay(l.created, n), date: shiftDay(l.date, n) })),
  ops: s.ops.map(o => ({ ...o, fecha: shiftDay(o.fecha, n), fin: shiftDay(o.fin, n) })),
  log: s.log.map(g => ({ ...g, ts: g.ts + n * 864e5 })),
});

// ---------- Almacenamiento ----------
let state: CrmState | null = null;
const listeners = new Set<() => void>();

const read = (): CrmState => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as CrmState;
      if (s.version === VERSION) {
        const n = -(dayDiff(s.baseDay) ?? 0);
        return n > 0 ? shiftAll(s, n) : s;
      }
    }
  } catch { /* datos corruptos o almacenamiento bloqueado: se vuelve a sembrar */ }
  return seed();
};

const getState = () => (state ??= read());
const write = (next: CrmState) => {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* modo privado: sigue en memoria */ }
  listeners.forEach(l => l());
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key === KEY) { state = null; listeners.forEach(l => l()); }
  });
}

const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
export const useCrm = () => useSyncExternalStore(subscribe, getState, getState);

// ---------- Acciones ----------
const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some(x => x.id === item.id) ? list.map(x => (x.id === item.id ? item : x)) : [item, ...list];

const withLog = (s: CrmState, w: string, r: string, by: string): CrmState =>
  ({ ...s, log: [{ id: newId('g'), w, r, by, ts: Date.now() }, ...s.log].slice(0, 200) });

export const crm = {
  get: getState,
  reset: () => write(seed()),
  log: (w: string, r: string, by = 'Panel') => write(withLog(getState(), w, r, by)),

  saveCliente: (c: Cliente, by = 'Panel') => {
    const s = getState(); const isNew = !s.clientes.some(x => x.id === c.id);
    write(withLog({ ...s, clientes: upsert(s.clientes, c) }, isNew ? 'Cliente creado' : 'Cliente actualizado', `${c.nombre} · ${c.tipo}`, by));
  },
  saveLead: (l: Lead, by = 'Panel') => {
    const s = getState(); const old = s.leads.find(x => x.id === l.id);
    const w = !old ? 'Consulta registrada' : l.stage === 'Visita' && old.stage !== 'Visita' ? 'Visita agendada' : old.stage !== l.stage ? `Consulta movida a ${l.stage}` : 'Seguimiento actualizado';
    write(withLog({ ...s, leads: upsert(s.leads, l) }, w, `${l.name} · ${propertyCode(l.prop)}`, by));
  },
  moveLead: (id: string, stage: Etapa) => {
    const l = getState().leads.find(x => x.id === id); if (l && l.stage !== stage) crm.saveLead({ ...l, stage });
  },
  saveOp: (o: Op, by = 'Panel') => {
    const s = getState(); const isNew = !s.ops.some(x => x.id === o.id);
    write(withLog({ ...s, ops: upsert(s.ops, o) }, isNew ? 'Operación registrada' : 'Operación actualizada', `${propertyCode(o.prop)} · ${o.estado}`, by));
  },
  markEnvio: (id: string, estado: EnvioEstado) => {
    const s = getState(); const e = s.envios.find(x => x.id === id); if (!e || e.estado === estado) return;
    const next = { ...s, envios: s.envios.map(x => (x.id === id ? { ...x, estado } : x)) };
    write(estado === 'Descartado' ? withLog(next, 'Formulario descartado', `${e.form} · ${e.nombre}`, 'Panel') : next);
  },
  /** Convierte un formulario en cliente (y en consulta si corresponde). Devuelve el id del cliente. */
  convertEnvio: (id: string, agente: string, props: Property[]) => {
    const s = getState(); const e = s.envios.find(x => x.id === id); if (!e) return '';
    const prop = props.find(p => p.id === e.prop);
    const tipo: ClienteTipo = ['Tasación', 'Publicá tu propiedad'].includes(e.form) ? 'Propietario' : (e.op === 'Alquiler' || prop?.operation === 'Rent') ? 'Inquilino' : 'Comprador';
    const busca = (Object.entries(TYPE_LABEL).find(([, v]) => v.toLowerCase().startsWith(String(e.tipo || '').toLowerCase().slice(0, 4)))?.[0] || prop?.type || '') as Cliente['busca'];
    const c: Cliente = {
      id: newId('c'), nombre: e.nombre, email: e.email, tel: e.tel, tipo, estado: 'Activo', origen: 'Sitio web', agente,
      op: tipo === 'Propietario' ? '' : ((e.op as Operacion) || opOf(prop)), busca: tipo === 'Propietario' ? '' : busca,
      zona: e.zona || prop?.location || '', presupuesto: Number(e.presupuesto) || '', cur: tipo === 'Inquilino' ? 'ARS' : 'USD', dorm: '', notas: e.mensaje || '', alta: today(),
    };
    let next: CrmState = { ...s, clientes: [c, ...s.clientes], envios: s.envios.map(x => (x.id === id ? { ...x, estado: 'Convertido', cliente: c.id } : x)) };
    if (['Contacto de propiedad', 'Búsqueda personalizada'].includes(e.form)) {
      const pr = e.prop || matchProperties(c, props)[0]?.id;
      if (pr) next = { ...next, leads: [{ id: newId('l'), name: c.nombre, cliente: c.id, prop: pr, orig: 'Sitio web', stage: 'Nueva', agent: agente, next: 'Primer contacto', date: '', time: '', msg: e.mensaje || '', created: today() }, ...next.leads] };
    }
    write(withLog(next, 'Formulario convertido en cliente', `${e.form} · ${c.nombre}`, agentById(agente)?.name || 'Panel'));
    return c.id;
  },
  toggleFeatured: (propId: string) => {
    const s = getState(); const on = s.featured.includes(propId);
    write(withLog({ ...s, featured: on ? s.featured.filter(x => x !== propId) : [...s.featured, propId] }, on ? 'Quitada de portada' : 'Destacada en portada', propertyCode(propId), 'Panel'));
  },
  logPropertyChange: (w: string, propId: string, title: string) => crm.log(w, `${propertyCode(propId)} · ${title}`),

  /** Lo usan los formularios del sitio público. */
  submitForm: (e: Omit<Envio, 'id' | 'estado' | 'fecha' | 'ts'>) => {
    const s = getState();
    const envio: Envio = { ...e, id: newId('e'), estado: 'Sin leer', fecha: today(), ts: Date.now() };
    let next: CrmState = { ...s, envios: [envio, ...s.envios] };
    if (e.form === 'Contacto de propiedad' && e.prop) {
      const prop = MOCK_PROPERTIES.find(p => p.id === e.prop);
      next = { ...next, leads: [{ id: newId('l'), name: e.nombre, cliente: '', prop: e.prop, orig: 'Sitio web', stage: 'Nueva', agent: agentIdByName(prop?.agent.name), next: 'Primer contacto', date: '', time: '', msg: e.mensaje || '', created: today() }, ...next.leads] };
    }
    if (e.prop) next = { ...next, views: { ...next.views, [e.prop]: (next.views[e.prop] || 0) + 1 } };
    write(withLog(next, 'Formulario recibido', `${e.form} · ${e.nombre}`, 'Sitio web'));
  },
  /**
   * Visita pedida desde el asistente virtual: deja el formulario en "Formularios web"
   * y la consulta directamente en la etapa Visita, con día y hora, para que aparezca
   * en la agenda del agente de la propiedad.
   */
  submitChatVisit: (v: { nombre: string; tel: string; prop: Property; date: string; time: string; resumen?: string }) => {
    const s = getState();
    const mensaje = `[Asistente virtual] Pidió visitar la propiedad ${dayLabel(v.date).toLowerCase()} a las ${v.time} h.${v.resumen ? ` Búsqueda: ${v.resumen}.` : ''}`;
    const envio: Envio = {
      id: newId('e'), form: 'Contacto de propiedad', nombre: v.nombre, email: '', tel: v.tel, estado: 'Sin leer',
      fecha: today(), ts: Date.now(), pagina: 'Asistente virtual', prop: v.prop.id, mensaje,
    };
    const lead: Lead = {
      id: newId('l'), name: v.nombre, cliente: '', prop: v.prop.id, orig: 'Sitio web', stage: 'Visita',
      agent: v.prop.hasAgent === false ? '' : agentIdByName(v.prop.agent.name), next: 'Confirmar la visita por WhatsApp',
      date: v.date, time: v.time, msg: mensaje, created: today(),
    };
    const next: CrmState = { ...s, envios: [envio, ...s.envios], leads: [lead, ...s.leads], views: { ...s.views, [v.prop.id]: (s.views[v.prop.id] || 0) + 1 } };
    write(withLog(next, 'Visita agendada', `${v.nombre} · ${propertyCode(v.prop.id)} · ${dayLabel(v.date)} ${v.time}`, 'Asistente virtual'));
  },
  countView: (propId: string) => {
    const s = getState(); state = { ...s, views: { ...s.views, [propId]: (s.views[propId] || 0) + 1 } };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* sin almacenamiento */ }
  },
};
