/**
 * Asistente virtual de la demo: un chat guiado que corre entero en el navegador.
 *
 * No usa servidor ni IA: interpreta frases simples ("depto en Alta Barda hasta 100 mil"),
 * pregunta lo que falta (operación, zona, tipo, presupuesto, dormitorios), muestra
 * propiedades del catálogo y, si el visitante deja nombre y WhatsApp, agenda la
 * visita o la consulta en el CRM del panel. Así la demo muestra el circuito completo
 * de un asistente real, siempre con respuestas correctas.
 *
 * `reply()` es una función pura: recibe el estado y lo que hizo el visitante y
 * devuelve el estado nuevo y los mensajes del asistente. El componente
 * ChatAssistantWidget se ocupa de dibujarlos y de guardar en el CRM.
 */
import { Property } from '../types';
import { BRAND } from '../config/brand';
import { filterProperties, normalizeText } from '../utils/search';
import { formatPrice } from '../utils/format';
import { DEFAULT_REQUIREMENTS } from './propertyCatalog';

// ---------- Tipos ----------
export type Op = Property['operation'];
export type PropType = Property['type'];

export interface QuickReply {
  label: string;
  action: Action;
}

export type Action =
  | { type: 'op'; value: Op }
  | { type: 'zone'; value: string }
  | { type: 'ptype'; value: PropType | 'any' }
  | { type: 'budget'; value: number }
  | { type: 'beds'; value: number }
  | { type: 'visit'; propId?: string }
  | { type: 'day'; value: string }
  | { type: 'time'; value: string }
  | { type: 'contact' }
  | { type: 'appraisal' }
  | { type: 'advisor' }
  | { type: 'requirements'; propId: string }
  | { type: 'similar'; propId: string }
  | { type: 'restart' }
  | { type: 'more' };

export interface BotMessage {
  id: string;
  from: 'bot' | 'user';
  text: string;
  ts: number;
  /** Ids de propiedades para mostrar como tarjetas. */
  cards?: string[];
  quick?: QuickReply[];
  /** Botón con enlace externo (pase a WhatsApp). */
  link?: { label: string; href: string };
  /** Marca la confirmación final, para destacarla. */
  success?: boolean;
}

export interface Prefs {
  op?: Op;
  /** '' = cualquier zona. */
  zone?: string;
  type?: PropType | 'any';
  /** 0 = sin tope. */
  maxPrice?: number;
  /** 0 = indistinto. */
  beds?: number;
}

export type Step =
  | 'start' | 'op' | 'zone' | 'type' | 'budget' | 'beds' | 'results'
  | 'visit_prop' | 'visit_day' | 'visit_time' | 'name' | 'phone' | 'appraisal_address' | 'done';

export type Goal = 'visit' | 'contact' | 'appraisal';

export interface ChatState {
  step: Step;
  prefs: Prefs;
  goal?: Goal;
  visit?: { propId: string; date?: string; time?: string };
  appraisalAddress?: string;
  name?: string;
  phone?: string;
  /** Propiedades que se mostraron en la última búsqueda (en orden). */
  shown: string[];
  /** Cuántas se mostraron de esa lista (para "ver más"). */
  shownCount: number;
  /** Ficha que el visitante estaba mirando al abrir el chat. */
  contextPropId?: string;
}

/** Lo que el componente tiene que guardar en el CRM al cerrar un pedido. */
export type Outcome =
  | { kind: 'visit'; name: string; phone: string; property: Property; date: string; time: string; summary: string }
  | { kind: 'contact'; name: string; phone: string; prefs: Prefs; summary: string }
  | { kind: 'appraisal'; name: string; phone: string; address: string };

export type Input = { kind: 'text'; text: string } | { kind: 'action'; action: Action; label: string };

export interface Ctx {
  properties: Property[];
  now: Date;
}

export interface ReplyResult {
  state: ChatState;
  messages: BotMessage[];
  outcome?: Outcome;
}

export const initialState = (): ChatState => ({ step: 'start', prefs: {}, shown: [], shownCount: 0 });

// ---------- Utilidades ----------
let seq = 0;
const msgId = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;
const bot = (text: string, extra: Partial<BotMessage> = {}): BotMessage => ({ id: msgId(), from: 'bot', text, ts: Date.now(), ...extra });
export const userMessage = (text: string): BotMessage => ({ id: msgId(), from: 'user', text, ts: Date.now() });

const firstName = (name?: string) => (name ? name.trim().split(/\s+/)[0] : '');
const pick = <T,>(list: T[], seed: number) => list[Math.abs(seed) % list.length];

const TYPE_NAME: Record<PropType, string> = { House: 'casa', Apartment: 'departamento', Condo: 'oficina o local', Land: 'lote' };
const TYPE_PLURAL: Record<PropType, string> = { House: 'casas', Apartment: 'departamentos', Condo: 'oficinas o locales', Land: 'lotes' };

const shortTitle = (p: Property) => (p.title.length > 34 ? `${p.title.slice(0, 32).trim()}…` : p.title);

// ---------- Interpretación de texto libre ----------
const has = (t: string, re: RegExp) => re.test(t);

/** Zonas del catálogo (barrios y ciudades), de la más larga a la más corta. */
const zonesOf = (properties: Property[]) => {
  const set = new Set<string>();
  properties.forEach((p) => p.location.split(',').forEach((part) => part.trim() && set.add(part.trim())));
  return [...set].sort((a, b) => b.length - a.length);
};

const ZONE_ALIASES: [RegExp, string][] = [
  [/\bsma\b|\bsan martin\b/, 'San Martín de los Andes'],
  [/\b(la )?angostura\b/, 'Villa La Angostura'],
  [/\bcapital\b|\bnqn\b|\bneuquen\b/, 'Neuquén Capital'],
  [/\bcutral\b/, 'Cutral Có'],
  [/\bvaca muerta\b/, 'Añelo'],
  [/\bpehuenia\b/, 'Villa Pehuenia'],
  [/\bjunin\b/, 'Junín de los Andes'],
];

export const parseZone = (t: string, properties: Property[]): string | undefined => {
  for (const z of zonesOf(properties)) {
    const nz = normalizeText(z);
    if (nz.length > 3 && new RegExp(`\\b${nz.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(t)) return z;
  }
  for (const [re, zone] of ZONE_ALIASES) if (re.test(t)) return zone;
  return undefined;
};

export const parseOp = (t: string): Op | undefined => {
  if (has(t, /alquil|alquiler|rentar|\binquilin/)) return 'Rent';
  if (has(t, /compr|\bventa\b|invert|invers/)) return 'Sale';
  return undefined;
};

export const parseType = (t: string): PropType | undefined => {
  if (has(t, /\b(depto|deptos|dpto|departamento|departamentos|monoambiente|ph|duplex en edificio)\b/)) return 'Apartment';
  if (has(t, /\b(casa|casas|chalet|cabana|cabanas)\b/)) return 'House';
  if (has(t, /\b(lote|lotes|terreno|terrenos)\b/)) return 'Land';
  if (has(t, /\b(oficina|oficinas|local|locales|comercial)\b/)) return 'Condo';
  return undefined;
};

/** "100 mil", "100k", "US$ 150.000", "1,2 millones", "$800.000". */
export const parsePrice = (t: string, op?: Op): number | undefined => {
  const re = /(\d{1,3}(?:[.\s]\d{3})+|\d+(?:[.,]\d+)?)\s*(millones|millon|mill|m\b|mil\b|k\b|lucas)?/g;
  for (const m of t.matchAll(re)) {
    // Un número suelto que no es precio ("2 dormitorios", "3 ambientes") no cuenta.
    const after = t.slice((m.index ?? 0) + m[0].length);
    if (!m[2] && /^\s*(dorm|habit|cuarto|ambiente|amb\b|bano|plaza|h\b|hs\b)/.test(after)) continue;
    let n = m[1].includes(',') || (/\.\d{1,2}$/.test(m[1]) && !/\d{4}/.test(m[1]))
      ? parseFloat(m[1].replace(',', '.'))
      : parseFloat(m[1].replace(/[.\s]/g, ''));
    if (Number.isNaN(n)) continue;
    const unit = m[2] || '';
    if (/^mill|^m$/.test(unit)) n *= 1_000_000;
    else if (/^(mil|k|lucas)$/.test(unit)) n *= 1000;
    // "hasta 150" en una compra = 150 mil dólares; en un alquiler, 150 mil pesos.
    else if (n < 5000) {
      if (!op || n < 10) continue;
      n *= 1000;
    }
    return Math.round(n);
  }
  return undefined;
};

export const parseBeds = (t: string): number | undefined => {
  if (has(t, /monoambiente/)) return 0;
  const words: Record<string, number> = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 };
  const m = t.match(/(\d|un|uno|una|dos|tres|cuatro|cinco)\s*(dormitorios?|dorm|habitaciones?|cuartos?|ambientes?|amb\b)/);
  if (!m) return undefined;
  const n = /\d/.test(m[1]) ? Number(m[1]) : words[m[1]];
  return /^amb/.test(m[2]) ? Math.max(0, n - 1) : n;
};

const ANY = /\b(da igual|me da igual|cualquiera|cualquier|indistinto|no se|ninguno|todas|todos|sin tope|sin limite|no importa)\b/;

// ---------- Preguntas ----------
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const askOp = (): BotMessage =>
  bot('¿Estás buscando para comprar o para alquilar?', {
    quick: [
      { label: 'Comprar', action: { type: 'op', value: 'Sale' } },
      { label: 'Alquilar', action: { type: 'op', value: 'Rent' } },
      { label: 'Quiero tasar o vender', action: { type: 'appraisal' } },
    ],
  });

const askZone = (properties: Property[], prefs: Prefs): BotMessage => {
  // Las zonas con más propiedades para esa operación van primero.
  const count = new Map<string, number>();
  properties
    .filter((p) => !prefs.op || p.operation === prefs.op)
    .forEach((p) => {
      const parts = p.location.split(',').map((s) => s.trim());
      const city = parts[parts.length - 1];
      count.set(city, (count.get(city) || 0) + 1);
    });
  const top = [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([z]) => z);
  return bot('¿En qué zona? Podés escribir un barrio o una ciudad, por ejemplo "Alta Barda" o "Plottier".', {
    quick: [...top.map((z) => ({ label: z, action: { type: 'zone', value: z } as Action })), { label: 'Cualquier zona', action: { type: 'zone', value: '' } }],
  });
};

const askType = (): BotMessage =>
  bot('¿Qué tipo de propiedad?', {
    quick: [
      { label: 'Casa', action: { type: 'ptype', value: 'House' } },
      { label: 'Departamento', action: { type: 'ptype', value: 'Apartment' } },
      { label: 'Lote', action: { type: 'ptype', value: 'Land' } },
      { label: 'Oficina o local', action: { type: 'ptype', value: 'Condo' } },
      { label: 'Me da igual', action: { type: 'ptype', value: 'any' } },
    ],
  });

const askBudget = (prefs: Prefs): BotMessage => {
  const rent = prefs.op === 'Rent';
  const opts: [string, number][] = rent
    ? [['Hasta $ 700.000', 700000], ['Hasta $ 1.000.000', 1000000], ['Hasta $ 1.500.000', 1500000]]
    : [['Hasta US$ 100.000', 100000], ['Hasta US$ 200.000', 200000], ['Hasta US$ 350.000', 350000]];
  return bot(rent ? '¿Hasta cuánto querés pagar por mes?' : '¿Cuál es tu presupuesto máximo?', {
    quick: [...opts.map(([label, value]) => ({ label, action: { type: 'budget', value } as Action })), { label: 'Sin tope', action: { type: 'budget', value: 0 } }],
  });
};

const askBeds = (): BotMessage =>
  bot('¿Cuántos dormitorios necesitás como mínimo?', {
    quick: [
      { label: '1', action: { type: 'beds', value: 1 } },
      { label: '2', action: { type: 'beds', value: 2 } },
      { label: '3 o más', action: { type: 'beds', value: 3 } },
      { label: 'Indistinto', action: { type: 'beds', value: 0 } },
    ],
  });

const nextSearchStep = (p: Prefs): Step => {
  if (!p.op) return 'op';
  if (p.zone === undefined) return 'zone';
  if (p.type === undefined) return 'type';
  if (p.maxPrice === undefined) return 'budget';
  if (p.beds === undefined && p.type !== 'Land' && p.type !== 'Condo') return 'beds';
  return 'results';
};

const mainMenu = (): QuickReply[] => [
  { label: 'Comprar', action: { type: 'op', value: 'Sale' } },
  { label: 'Alquilar', action: { type: 'op', value: 'Rent' } },
  { label: 'Tasar mi propiedad', action: { type: 'appraisal' } },
  { label: 'Hablar con un asesor', action: { type: 'advisor' } },
];

// ---------- Búsqueda ----------
const searchWith = (properties: Property[], p: Prefs) =>
  filterProperties(
    properties.filter((x) => x.status === 'available'),
    {
      operation: p.op,
      location: p.zone || undefined,
      type: p.type && p.type !== 'any' ? p.type : undefined,
      maxPrice: p.maxPrice || undefined,
      minBeds: p.beds || undefined,
    },
  );

/** Busca y, si no hay nada exacto, va aflojando filtros como haría un asesor. */
export const findMatches = (properties: Property[], p: Prefs): { list: Property[]; relaxed: string } => {
  const exact = searchWith(properties, p);
  if (exact.length) return { list: rank(exact, p), relaxed: '' };
  const steps: [string, Prefs][] = [
    ['con un dormitorio menos', { ...p, beds: p.beds ? p.beds - 1 : p.beds }],
    ['estirando un poco el presupuesto', { ...p, beds: p.beds ? p.beds - 1 : p.beds, maxPrice: p.maxPrice ? Math.round(p.maxPrice * 1.25) : 0 }],
    ['de otro tipo', { ...p, beds: undefined, maxPrice: p.maxPrice ? Math.round(p.maxPrice * 1.25) : 0, type: 'any' }],
    ['en otras zonas', { ...p, beds: undefined, maxPrice: p.maxPrice ? Math.round(p.maxPrice * 1.25) : 0, zone: '' }],
    ['parecidas', { op: p.op }],
  ];
  for (const [why, q] of steps) {
    const list = searchWith(properties, q);
    if (list.length) return { list: rank(list, p), relaxed: why };
  }
  return { list: [], relaxed: '' };
};

/** Primero las que más se acercan al presupuesto (sin pasarse) y a la zona pedida. */
const rank = (list: Property[], p: Prefs) => {
  const zone = p.zone ? normalizeText(p.zone) : '';
  const score = (x: Property) =>
    (zone && normalizeText(x.location).includes(zone) ? 0 : 1) * 10 +
    (p.maxPrice ? Math.abs(p.maxPrice - x.price) / p.maxPrice : 0);
  return [...list].sort((a, b) => score(a) - score(b));
};

const describePrefs = (p: Prefs) => {
  const bits: string[] = [];
  bits.push(p.type && p.type !== 'any' ? TYPE_PLURAL[p.type] : 'propiedades');
  bits.push(p.op === 'Rent' ? 'en alquiler' : 'en venta');
  if (p.zone) bits.push(`en ${p.zone}`);
  if (p.beds) bits.push(`de ${p.beds}+ dormitorios`);
  if (p.maxPrice) bits.push(`hasta ${formatPrice(p.maxPrice, p.op === 'Rent' ? 'ARS' : 'USD')}`);
  return bits.join(' ');
};

export const summaryOf = (p: Prefs) => sentence(describePrefs(p));

const resultsMessages = (state: ChatState, ctx: Ctx): ReplyResult => {
  const { list, relaxed } = findMatches(ctx.properties, state.prefs);
  if (!list.length) {
    return {
      state: { ...state, step: 'results', shown: [], shownCount: 0 },
      messages: [
        bot(`Por ahora no tengo ${describePrefs(state.prefs)} publicadas. Si me dejás tu WhatsApp, te aviso apenas entre algo así.`, {
          quick: [
            { label: 'Avisame', action: { type: 'contact' } },
            { label: 'Cambiar la búsqueda', action: { type: 'restart' } },
            { label: 'Hablar con un asesor', action: { type: 'advisor' } },
          ],
        }),
      ],
    };
  }
  const shown = list.map((p) => p.id);
  const count = Math.min(3, list.length);
  const intro = relaxed
    ? `No encontré exactamente ${describePrefs(state.prefs)}, pero te muestro opciones ${relaxed} que te pueden interesar:`
    : list.length === 1
      ? `Encontré 1 opción de ${describePrefs(state.prefs)}:`
      : `Encontré ${list.length} opciones de ${describePrefs(state.prefs)}. Estas son las que mejor encajan:`;
  return {
    state: { ...state, step: 'results', shown, shownCount: count },
    messages: [
      bot(intro, { cards: shown.slice(0, count) }),
      bot('¿Querés visitar alguna? Te la agendo en un minuto.', { quick: resultsQuick(list.length > count) }),
    ],
  };
};

const resultsQuick = (more: boolean): QuickReply[] => [
  { label: 'Agendar una visita', action: { type: 'visit' } },
  ...(more ? [{ label: 'Ver más opciones', action: { type: 'more' } as Action }] : []),
  { label: 'Cambiar la búsqueda', action: { type: 'restart' } },
  { label: 'Hablar con un asesor', action: { type: 'advisor' } },
];

const continueSearch = (state: ChatState, ctx: Ctx, lead = ''): ReplyResult => {
  const step = nextSearchStep(state.prefs);
  const s = { ...state, step };
  const pre = lead ? [bot(lead)] : [];
  switch (step) {
    case 'op': return { state: s, messages: [...pre, askOp()] };
    case 'zone': return { state: s, messages: [...pre, askZone(ctx.properties, s.prefs)] };
    case 'type': return { state: s, messages: [...pre, askType()] };
    case 'budget': return { state: s, messages: [...pre, askBudget(s.prefs)] };
    case 'beds': return { state: s, messages: [...pre, askBeds()] };
    default: {
      const r = resultsMessages(s, ctx);
      return { ...r, messages: [...pre, ...r.messages] };
    }
  }
};

// ---------- Visitas ----------
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Próximos 3 días hábiles (lunes a sábado) desde mañana. */
export const visitDays = (now: Date) => {
  const out: { iso: string; label: string }[] = [];
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  while (out.length < 3) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    const label = out.length === 0 && iso(d) === iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))
      ? `Mañana ${d.getDate()}`
      : `${sentence(WEEKDAYS[d.getDay()])} ${d.getDate()}`;
    out.push({ iso: iso(d), label });
  }
  return out;
};

export const dayText = (isoDay: string, now: Date) => {
  const [y, m, dd] = isoDay.split('-').map(Number);
  const d = new Date(y, m - 1, dd);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (iso(d) === iso(tomorrow)) return `mañana ${d.getDate()}`;
  return `el ${WEEKDAYS[d.getDay()]} ${d.getDate()}`;
};

const TIMES = ['10:00', '12:30', '17:00', '18:30'];

const askVisitProp = (state: ChatState, ctx: Ctx): ReplyResult => {
  const ids = state.shown.slice(0, Math.max(state.shownCount, 1));
  const props = ids.map((id) => ctx.properties.find((p) => p.id === id)).filter(Boolean) as Property[];
  if (props.length === 0) {
    // Todavía no buscó nada: primero armamos la búsqueda.
    return continueSearch({ ...state, goal: undefined }, ctx, 'Dale. Primero busquemos la propiedad que querés visitar.');
  }
  if (props.length === 1) return askVisitDay({ ...state, visit: { propId: props[0].id } }, ctx);
  return {
    state: { ...state, step: 'visit_prop', goal: 'visit' },
    messages: [
      bot('¿Cuál querés visitar?', {
        quick: props.map((p) => ({ label: shortTitle(p), action: { type: 'visit', propId: p.id } as Action })),
      }),
    ],
  };
};

const askVisitDay = (state: ChatState, ctx: Ctx): ReplyResult => {
  const p = ctx.properties.find((x) => x.id === state.visit?.propId);
  return {
    state: { ...state, step: 'visit_day', goal: 'visit' },
    messages: [
      bot(`Buenísimo, vamos con ${p ? `"${p.title}"` : 'esa propiedad'}. ¿Qué día te queda bien?`, {
        quick: visitDays(ctx.now).map((d) => ({ label: d.label, action: { type: 'day', value: d.iso } as Action })),
      }),
    ],
  };
};

const askVisitTime = (state: ChatState): ReplyResult => ({
  state: { ...state, step: 'visit_time' },
  messages: [bot('¿En qué horario?', { quick: TIMES.map((t) => ({ label: `${t} h`, action: { type: 'time', value: t } as Action })) })],
});

// ---------- Datos de contacto y cierre ----------
const askNameOrPhone = (state: ChatState, ctx: Ctx): ReplyResult => {
  if (!state.name) {
    return { state: { ...state, step: 'name' }, messages: [bot('Para dejarlo registrado, ¿cómo es tu nombre?')] };
  }
  if (!state.phone) {
    return {
      state: { ...state, step: 'phone' },
      messages: [bot(`Gracias, ${firstName(state.name)}. ¿A qué WhatsApp te escribimos? Con código de área, por ejemplo 299 512 3456.`)],
    };
  }
  return finish(state, ctx);
};

const finish = (state: ChatState, ctx: Ctx): ReplyResult => {
  const name = state.name || 'Visitante web';
  const phone = state.phone || '';
  const done: ChatState = { ...state, step: 'done', goal: undefined };
  const after: QuickReply[] = [
    { label: 'Buscar otra propiedad', action: { type: 'restart' } },
    { label: 'Hablar con un asesor', action: { type: 'advisor' } },
  ];

  if (state.goal === 'visit' && state.visit?.date && state.visit.time) {
    const p = ctx.properties.find((x) => x.id === state.visit!.propId);
    if (p) {
      const agent = p.hasAgent === false ? `un asesor de ${BRAND.name}` : p.agent.name;
      return {
        state: { ...done, visit: undefined },
        outcome: {
          kind: 'visit', name, phone, property: p, date: state.visit.date, time: state.visit.time,
          summary: state.prefs.op ? summaryOf(state.prefs) : '',
        },
        messages: [
          bot(`¡Listo, ${firstName(name)}! Te reservé la visita a "${p.title}" ${dayText(state.visit.date, ctx.now)} a las ${state.visit.time} h.\n\n${agent} te va a escribir al ${phone} para confirmarte el encuentro y la dirección exacta.`, { success: true }),
          bot('¿Te ayudo con algo más?', { quick: after }),
        ],
      };
    }
  }

  if (state.goal === 'appraisal') {
    return {
      state: { ...done, appraisalAddress: undefined },
      outcome: { kind: 'appraisal', name, phone, address: state.appraisalAddress || '' },
      messages: [
        bot(`¡Gracias, ${firstName(name)}! Ya le pasé tu pedido de tasación a nuestro equipo. Te escribimos al ${phone} para coordinar la visita a ${state.appraisalAddress || 'tu propiedad'}. La tasación no tiene costo.`, { success: true }),
        bot('¿Te ayudo con algo más?', { quick: after }),
      ],
    };
  }

  return {
    state: done,
    outcome: { kind: 'contact', name, phone, prefs: state.prefs, summary: state.prefs.op ? summaryOf(state.prefs) : '' },
    messages: [
      bot(`¡Listo, ${firstName(name)}! Un asesor de ${BRAND.name} te va a escribir al ${phone}${state.prefs.op ? ` con opciones de ${describePrefs(state.prefs)}` : ''}.`, { success: true }),
      bot('¿Te ayudo con algo más?', { quick: after }),
    ],
  };
};

/** Enlace a WhatsApp con un resumen de lo que se habló. */
export const advisorLink = (state: ChatState, ctx: Ctx) => {
  const parts = ['¡Hola! Vengo del asistente de la web.'];
  const ctxProp = ctx.properties.find((p) => p.id === (state.visit?.propId || state.contextPropId));
  if (ctxProp) parts.push(`Me interesa "${ctxProp.title}".`);
  else if (state.prefs.op) parts.push(`Busco ${describePrefs(state.prefs)}.`);
  if (state.name) parts.push(`Soy ${state.name}.`);
  return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(parts.join(' '))}`;
};

const handoff = (state: ChatState, ctx: Ctx): ReplyResult => ({
  state: { ...state, step: state.step === 'name' || state.step === 'phone' ? 'done' : state.step },
  messages: [
    bot(`Claro. Te paso con un asesor de ${BRAND.name} por WhatsApp; ya le dejo escrito lo que hablamos así no tenés que repetirlo. Atendemos de lunes a viernes de 9 a 18 h y sábados de 10 a 13 h.`, {
      link: { label: 'Seguir por WhatsApp', href: advisorLink(state, ctx) },
      quick: [{ label: 'Seguir con el asistente', action: { type: 'restart' } }],
    }),
  ],
});

// ---------- Preguntas frecuentes ----------
const requirementsText = (p?: Property) => {
  const reqs = p?.requirements?.length
    ? p.requirements.map((r) => `• ${r.name}${r.detail ? `: ${r.detail}` : ''}`)
    : DEFAULT_REQUIREMENTS.filter((r) => r.for === 'both' || r.for === (p?.operation || 'Rent')).map((r) => `• ${r.name}${r.hint ? `: ${r.hint}` : ''}`);
  const head = p ? `Para "${p.title}" se pide:` : 'Para alquilar, en general se pide:';
  return `${head}\n${reqs.join('\n')}`;
};

const FAQ: [RegExp, (state: ChatState, ctx: Ctx) => string][] = [
  [/requisit|garant|caucion|recibo de sueldo|que piden|que necesito/, (s, c) => requirementsText(c.properties.find((p) => p.id === s.contextPropId))],
  [/mascota|perro|gato/, () => 'Depende de cada propietario. Varias de nuestras propiedades aceptan mascotas; cuando agendás la visita, el asesor te lo confirma para esa en particular.'],
  [/horario|atienden|abren|abierto/, () => 'Atendemos de lunes a viernes de 9 a 18 h y sábados de 10 a 13 h. Este asistente responde las 24 horas.'],
  [/donde estan|direccion|oficina|ubicad/, () => `Estamos en ${BRAND.address.street}, ${BRAND.address.city}. También podés escribirnos al WhatsApp ${BRAND.phone.display}.`],
  [/comision|honorario/, () => 'Los honorarios dependen de la operación. En la visita el asesor te pasa el detalle por escrito, sin sorpresas.'],
  [/credito|hipotecari|financ|cuotas/, () => 'Sí, varias propiedades aceptan crédito hipotecario. Te podemos acompañar con la tasación para el banco y la documentación. En la ficha de cada propiedad tenés un simulador de cuotas.'],
  [/tasa|tasacion|cuanto vale|vender mi|publicar mi/, () => ''],
];

// ---------- Motor ----------
const greeting = (ctx: Ctx, contextProp?: Property): BotMessage[] => {
  const hour = ctx.now.getHours();
  const hello = hour < 12 ? '¡Buen día!' : hour < 20 ? '¡Buenas tardes!' : '¡Buenas noches!';
  if (contextProp) {
    return [
      bot(`${hello} Soy ${BRAND.botName}, el asistente virtual de ${BRAND.name}.`),
      bot(`Veo que estás mirando "${contextProp.title}" (${formatPrice(contextProp.price, contextProp.currency)}). ¿En qué te ayudo?`, { quick: propertyQuick(contextProp) }),
    ];
  }
  return [
    bot(`${hello} Soy ${BRAND.botName}, el asistente virtual de ${BRAND.name}. Te ayudo a encontrar tu próxima propiedad y a coordinar una visita.`),
    bot('¿Qué estás buscando? También podés escribirlo, por ejemplo: "depto en Alta Barda hasta 100 mil".', { quick: mainMenu() }),
  ];
};

const propertyQuick = (p: Property): QuickReply[] => [
  { label: 'Coordinar una visita', action: { type: 'visit', propId: p.id } },
  ...(p.operation === 'Rent' || p.requirements?.length ? [{ label: '¿Qué requisitos piden?', action: { type: 'requirements', propId: p.id } as Action }] : []),
  { label: 'Ver similares', action: { type: 'similar', propId: p.id } },
  { label: 'Hablar con un asesor', action: { type: 'advisor' } },
];

/** Mensajes de bienvenida (al abrir el chat por primera vez o al reiniciar). */
export const start = (ctx: Ctx, contextPropId?: string): ReplyResult => {
  const prop = ctx.properties.find((p) => p.id === contextPropId);
  return { state: { ...initialState(), contextPropId: prop?.id }, messages: greeting(ctx, prop) };
};

/** Cuando el visitante abre otra ficha con el chat ya empezado. */
export const switchContext = (state: ChatState, ctx: Ctx, propId: string): ReplyResult | null => {
  const p = ctx.properties.find((x) => x.id === propId);
  if (!p || state.contextPropId === propId) return null;
  return {
    state: { ...state, contextPropId: propId },
    messages: [bot(`Veo que ahora estás mirando "${p.title}". ¿Te ayudo con esta?`, { quick: propertyQuick(p) })],
  };
};

export const reply = (state: ChatState, input: Input, ctx: Ctx): ReplyResult => {
  if (input.kind === 'action') return onAction(state, input.action, ctx);
  return onText(state, input.text, ctx);
};

const onAction = (state: ChatState, a: Action, ctx: Ctx): ReplyResult => {
  switch (a.type) {
    case 'op': return continueSearch({ ...state, prefs: { ...state.prefs, op: a.value }, goal: undefined }, ctx);
    case 'zone': return continueSearch({ ...state, prefs: { ...state.prefs, zone: a.value } }, ctx);
    case 'ptype': return continueSearch({ ...state, prefs: { ...state.prefs, type: a.value } }, ctx);
    case 'budget': return continueSearch({ ...state, prefs: { ...state.prefs, maxPrice: a.value } }, ctx);
    case 'beds': return continueSearch({ ...state, prefs: { ...state.prefs, beds: a.value } }, ctx);
    case 'more': {
      const next = state.shown.slice(state.shownCount, state.shownCount + 3);
      if (!next.length) return { state, messages: [bot('Esas son todas las que tengo con esa búsqueda.', { quick: resultsQuick(false) })] };
      const count = state.shownCount + next.length;
      return {
        state: { ...state, shownCount: count },
        messages: [bot('Acá van más opciones:', { cards: next }), bot('¿Alguna te gusta para visitar?', { quick: resultsQuick(count < state.shown.length) })],
      };
    }
    case 'visit':
      if (a.propId) return askVisitDay({ ...state, goal: 'visit', visit: { propId: a.propId } }, ctx);
      return askVisitProp({ ...state, goal: 'visit' }, ctx);
    case 'day': return askVisitTime({ ...state, visit: state.visit ? { ...state.visit, date: a.value } : undefined });
    case 'time': return askNameOrPhone({ ...state, visit: state.visit ? { ...state.visit, time: a.value } : undefined }, ctx);
    case 'contact': return askNameOrPhone({ ...state, goal: 'contact' }, ctx);
    case 'appraisal':
      return {
        state: { ...state, goal: 'appraisal', step: 'appraisal_address' },
        messages: [bot('¡Genial! Tasamos sin costo. ¿Cuál es la dirección de la propiedad? (calle, número y barrio o ciudad)')],
      };
    case 'advisor': return handoff(state, ctx);
    case 'requirements': {
      const p = ctx.properties.find((x) => x.id === a.propId);
      return {
        state,
        messages: [bot(requirementsText(p), { quick: p ? propertyQuick(p).filter((q) => q.action.type !== 'requirements') : mainMenu() })],
      };
    }
    case 'similar': {
      const p = ctx.properties.find((x) => x.id === a.propId);
      if (!p) return continueSearch(state, ctx);
      const city = p.location.split(',').map((s) => s.trim()).pop() || '';
      const prefs: Prefs = { op: p.operation, zone: city, type: p.type, maxPrice: Math.round(p.price * 1.2), beds: p.type === 'Land' ? undefined : Math.max(0, p.beds - 1) };
      const r = resultsMessages({ ...state, prefs }, ctx);
      const shown = r.state.shown.filter((id) => id !== p.id);
      if (!shown.length) return r;
      return resultsMessages({ ...state, prefs }, { ...ctx, properties: ctx.properties.filter((x) => x.id !== p.id) });
    }
    case 'restart': {
      const s: ChatState = { ...initialState(), contextPropId: state.contextPropId, name: state.name, phone: state.phone };
      return { state: s, messages: [bot('Dale, arrancamos de nuevo. ¿Qué estás buscando?', { quick: mainMenu() })] };
    }
  }
};

const onText = (state: ChatState, raw: string, ctx: Ctx): ReplyResult => {
  const t = normalizeText(raw);

  // Intenciones que valen en cualquier momento.
  if (/\b(asesor|humano|persona real|hablar con alguien|operador|vendedor|agente)\b|whats ?app/.test(t) && !(state.step === 'phone' && /\d{6}/.test(t))) {
    return handoff(state, ctx);
  }
  if (/^(reiniciar|empezar de nuevo|volver a empezar|menu)\b/.test(t)) return onAction(state, { type: 'restart' }, ctx);

  // Pasos que esperan un dato puntual.
  if (state.step === 'name') {
    const name = raw.replace(/^(me llamo|soy|mi nombre es)\s+/i, '').trim().slice(0, 60);
    if (name.length < 2 || /\d/.test(name)) return { state, messages: [bot('No me quedó claro. ¿Me decís tu nombre?')] };
    return askNameOrPhone({ ...state, name: name.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') }, ctx);
  }
  if (state.step === 'phone') {
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      return { state, messages: [bot('Ese número no me cierra. Pasámelo con código de área, por ejemplo 299 512 3456.')] };
    }
    return askNameOrPhone({ ...state, phone: raw.trim().slice(0, 30) }, ctx);
  }
  if (state.step === 'appraisal_address') {
    if (raw.trim().length < 4) return { state, messages: [bot('¿Me pasás la dirección completa? Calle, número y barrio.')] };
    return askNameOrPhone({ ...state, appraisalAddress: raw.trim().slice(0, 120) }, ctx);
  }
  if (state.step === 'visit_day') {
    const days = visitDays(ctx.now);
    const d = days.find((x) => t.includes(normalizeText(x.label.split(' ')[0]))) || (/\bmanana\b/.test(t) ? days[0] : undefined);
    if (d) return askVisitTime({ ...state, visit: state.visit ? { ...state.visit, date: d.iso } : undefined });
  }
  if (state.step === 'visit_time') {
    const m = t.match(/(\d{1,2})(?:[:.h ](\d{2}))?/);
    if (m) {
      let h = Number(m[1]);
      if (h < 8) h += 12;
      if (h >= 9 && h <= 20) return askNameOrPhone({ ...state, visit: state.visit ? { ...state.visit, time: `${pad(h)}:${m[2] || '00'}` } : undefined }, ctx);
    }
    return { state, messages: [bot('Coordinamos visitas de 9 a 20 h. ¿Qué horario te queda bien?', { quick: TIMES.map((x) => ({ label: `${x} h`, action: { type: 'time', value: x } as Action })) })] };
  }
  if (state.step === 'visit_prop') {
    const p = state.shown.map((id) => ctx.properties.find((x) => x.id === id)).find((x) => x && normalizeText(x.title).split(' ').some((w) => w.length > 4 && t.includes(w)));
    const nth = t.match(/\b(primera|1|segunda|2|tercera|3)\b/);
    const idx = nth ? ({ primera: 0, '1': 0, segunda: 1, '2': 1, tercera: 2, '3': 2 } as Record<string, number>)[nth[1]] : -1;
    const chosen = p?.id || (idx >= 0 ? state.shown[idx] : undefined);
    if (chosen) return askVisitDay({ ...state, visit: { propId: chosen } }, ctx);
  }

  // Intenciones de acción.
  if (/\b(visita|visitar|verla|conocerla|recorrer|ir a ver)\b/.test(t)) {
    return onAction(state, { type: 'visit', propId: state.contextPropId && !state.shown.length ? state.contextPropId : undefined }, ctx);
  }
  if (/\b(tasar|tasacion|tasen|cuanto vale|vender mi|publicar mi)\b/.test(t)) return onAction(state, { type: 'appraisal' }, ctx);
  if (/\b(contactenme|llamenme|escribanme|avisame|avisenme)\b/.test(t)) return onAction(state, { type: 'contact' }, ctx);
  if (/\b(mas opciones|ver mas|otras)\b/.test(t) && state.step === 'results') return onAction(state, { type: 'more' }, ctx);

  // Datos de la búsqueda escritos en texto libre.
  const prefs: Prefs = { ...state.prefs };
  let found = 0;
  const op = parseOp(t); if (op) { prefs.op = op; found++; }
  const type = parseType(t); if (type) { prefs.type = type; found++; }
  const zone = parseZone(t, ctx.properties); if (zone) { prefs.zone = zone; found++; }
  const beds = parseBeds(t); if (beds !== undefined) { prefs.beds = beds; found++; }
  const budgetHint = /\b(hasta|maximo|max|presupuesto|tengo|de|por|unos|menos de)\b|\$|usd|u\$s|dolar|peso|mil|k\b|millon/.test(t) || state.step === 'budget';
  const price = budgetHint ? parsePrice(t, prefs.op) : undefined;
  if (price) { prefs.maxPrice = price; found++; }
  if (/\b(usd|u\$s|dolar|dolares)\b/.test(t) && !prefs.op) prefs.op = 'Sale';

  // Número suelto ("2", "dos", "3 o más") como respuesta a la pregunta de dormitorios.
  if (!found && state.step === 'beds') {
    const words: Record<string, number> = { uno: 1, una: 1, un: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 };
    const m = t.match(/^\s*(\d|uno|una|un|dos|tres|cuatro|cinco)\b/);
    if (m) { prefs.beds = /\d/.test(m[1]) ? Number(m[1]) : words[m[1]]; found++; }
  }

  // "Me da igual" responde la pregunta en curso.
  if (!found && ANY.test(t)) {
    if (state.step === 'zone') { prefs.zone = ''; found++; }
    else if (state.step === 'type') { prefs.type = 'any'; found++; }
    else if (state.step === 'budget') { prefs.maxPrice = 0; found++; }
    else if (state.step === 'beds') { prefs.beds = 0; found++; }
  }

  if (found) {
    const changed = state.step === 'results' || state.step === 'done';
    const s: ChatState = { ...state, prefs, goal: undefined };
    if (found >= 2 || changed) {
      return continueSearch(s, ctx, pick(['Perfecto, anotado.', 'Buenísimo, ya lo tengo.', 'Genial.'], raw.length));
    }
    return continueSearch(s, ctx);
  }

  // Preguntas frecuentes.
  for (const [re, answer] of FAQ) {
    if (re.test(t)) {
      const text = answer(state, ctx);
      if (!text) return onAction(state, { type: 'appraisal' }, ctx);
      const ctxProp = ctx.properties.find((p) => p.id === state.contextPropId);
      return { state, messages: [bot(text, { quick: ctxProp ? propertyQuick(ctxProp) : state.step === 'results' ? resultsQuick(false) : mainMenu() })] };
    }
  }

  if (/^(hola|buenas|buen dia|buenas tardes|buenas noches|hey|que tal)\b/.test(t)) {
    return { state, messages: [bot('¡Hola! ¿Qué estás buscando? Contame operación, zona y presupuesto, y te muestro opciones.', { quick: mainMenu() })] };
  }
  if (/\b(gracias|genial|perfecto|ok|dale|buenisimo|joya)\b/.test(t)) {
    return { state, messages: [bot(`¡De nada${state.name ? `, ${firstName(state.name)}` : ''}! Si necesitás algo más, acá estoy.`, { quick: mainMenu() })] };
  }

  // No entendió: repregunta lo que estaba pendiente.
  if (state.step === 'visit_day' && state.visit) {
    const r = askVisitDay(state, ctx);
    return { ...r, messages: [bot('No te entendí el día. Elegí uno de estos:', { quick: r.messages[0].quick })] };
  }
  if (state.step === 'visit_prop') {
    const r = askVisitProp(state, ctx);
    return { ...r, messages: [bot('No me quedó claro cuál. Tocá la que querés visitar:', { quick: r.messages[r.messages.length - 1].quick })] };
  }
  const fallback = 'Perdón, no te entendí del todo. Puedo buscar propiedades, agendar una visita, pedir una tasación o pasarte con un asesor.';
  const pending = nextSearchStep(state.prefs);
  if (['op', 'zone', 'type', 'budget', 'beds'].includes(state.step)) {
    const r = continueSearch(state, ctx);
    return { ...r, messages: [bot('No te entendí del todo. Elegí una opción o escribilo de otra forma.'), ...r.messages.slice(-1)] };
  }
  return { state, messages: [bot(fallback, { quick: pending === 'results' && state.shown.length ? resultsQuick(false) : mainMenu() })] };
};
