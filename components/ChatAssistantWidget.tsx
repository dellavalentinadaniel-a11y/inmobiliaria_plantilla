import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Send, X, RotateCcw, BedDouble, Bath, Maximize, MapPin, CalendarCheck, MessageCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Property } from '../types';
import { BRAND, storageKey } from '../config/brand';
import { crm, TYPE_LABEL } from '../services/crmStore';
import { formatPrice } from '../utils/format';
import {
  Action, BotMessage, ChatState, Ctx, Input, Outcome, ReplyResult,
  initialState, reply, start, switchContext, userMessage,
} from '../services/chatAssistant';

interface ChatAssistantWidgetProps {
  properties: Property[];
  /** Ficha abierta en este momento, para que el asistente hable de ella. */
  contextProperty?: Property | null;
  onOpenProperty: (p: Property) => void;
  whatsappHiddenOnMobile?: boolean;
}

const STORE_KEY = storageKey('assistant-chat');
const TEASER_KEY = storageKey('assistant-teaser-seen');

interface Saved { messages: BotMessage[]; state: ChatState }

const load = (): Saved | null => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Saved;
    return Array.isArray(data.messages) && data.state ? data : null;
  } catch {
    return null;
  }
};

/** Tiempo de "escribiendo…" según el largo de la respuesta, para que se sienta natural. */
const typingDelay = (m: BotMessage) => 450 + Math.min(m.text.length * 14, 1300) + (m.cards ? 300 : 0);

const saveOutcome = (o: Outcome) => {
  if (o.kind === 'visit') {
    crm.submitChatVisit({ nombre: o.name, tel: o.phone, prop: o.property, date: o.date, time: o.time, resumen: o.summary });
  } else if (o.kind === 'appraisal') {
    crm.submitForm({
      form: 'Tasación', nombre: o.name, email: '', tel: o.phone, pagina: 'Asistente virtual',
      direccion: o.address, mensaje: '[Asistente virtual] Pidió una tasación sin costo.',
    });
  } else {
    const p = o.prefs;
    crm.submitForm({
      form: 'Búsqueda personalizada', nombre: o.name, email: '', tel: o.phone, pagina: 'Asistente virtual',
      op: p.op === 'Rent' ? 'Alquiler' : p.op === 'Sale' ? 'Venta' : '',
      tipo: p.type && p.type !== 'any' ? TYPE_LABEL[p.type] : '',
      zona: p.zone || '',
      presupuesto: p.maxPrice ? String(p.maxPrice) : '',
      mensaje: `[Asistente virtual] ${o.summary ? `Busca: ${o.summary}. ` : ''}Pidió que lo contacten por WhatsApp.`,
    });
  }
};

export const ChatAssistantWidget: React.FC<ChatAssistantWidgetProps> = ({
  properties,
  contextProperty,
  onOpenProperty,
  whatsappHiddenOnMobile = false,
}) => {
  const saved = useRef(load());
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<BotMessage[]>(saved.current?.messages ?? []);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const [teaser, setTeaser] = useState(false);
  const [unread, setUnread] = useState(0);

  const stateRef = useRef<ChatState>(saved.current?.state ?? initialState());
  const queueRef = useRef<number[]>([]);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  const ctx = useCallback((): Ctx => ({ properties, now: new Date() }), [properties]);

  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 900);
    return () => window.clearTimeout(t);
  }, []);

  // Burbuja de bienvenida, una vez por visita.
  useEffect(() => {
    if (!mounted || messages.length) return;
    try { if (sessionStorage.getItem(TEASER_KEY)) return; } catch { /* sin almacenamiento */ }
    const t = window.setTimeout(() => setTeaser(true), 5000);
    return () => window.clearTimeout(t);
  }, [mounted, messages.length]);

  const hideTeaser = () => {
    setTeaser(false);
    try { sessionStorage.setItem(TEASER_KEY, '1'); } catch { /* sin almacenamiento */ }
  };

  // Guarda la conversación para que siga ahí al cambiar de página o recargar.
  useEffect(() => {
    if (typing) return;
    try {
      if (messages.length) localStorage.setItem(STORE_KEY, JSON.stringify({ messages: messages.slice(-80), state: stateRef.current }));
      else localStorage.removeItem(STORE_KEY);
    } catch { /* modo privado: queda en memoria */ }
  }, [messages, typing]);

  useEffect(() => () => queueRef.current.forEach((t) => window.clearTimeout(t)), []);

  /** Muestra las respuestas del asistente de a una, con el indicador de "escribiendo…". */
  const playBot = useCallback((r: ReplyResult) => {
    stateRef.current = r.state;
    if (r.outcome) saveOutcome(r.outcome);
    queueRef.current.forEach((t) => window.clearTimeout(t));
    queueRef.current = [];
    let at = 0;
    setTyping(r.messages.length > 0);
    r.messages.forEach((m, i) => {
      at += typingDelay(m);
      queueRef.current.push(window.setTimeout(() => {
        setMessages((prev) => [...prev, { ...m, ts: Date.now() }]);
        if (!isOpenRef.current) setUnread((u) => u + 1);
        if (i === r.messages.length - 1) setTyping(false);
      }, at));
    });
  }, []);

  // Al abrir: saludo inicial, o comentario sobre la ficha que se está mirando.
  useEffect(() => {
    if (!isOpen || !properties.length || typing) return;
    if (!messages.length) {
      playBot(start(ctx(), contextProperty?.id));
      return;
    }
    if (contextProperty) {
      const r = switchContext(stateRef.current, ctx(), contextProperty.id);
      if (r) playBot(r);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, contextProperty?.id, properties.length]);

  useEffect(() => {
    if (isOpen) {
      setUnread(0);
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isOpen, messages.length, typing]);

  const send = (input: Input, shown: string) => {
    if (typing) return;
    setMessages((prev) => [...prev, userMessage(shown)]);
    playBot(reply(stateRef.current, input, ctx()));
  };

  const onQuick = (label: string, action: Action) => send({ kind: 'action', action, label }, label);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || typing) return;
    setDraft('');
    send({ kind: 'text', text }, text);
  };

  const restart = () => {
    queueRef.current.forEach((t) => window.clearTimeout(t));
    queueRef.current = [];
    setTyping(false);
    setMessages([]);
    stateRef.current = initialState();
    window.setTimeout(() => playBot(start(ctx(), contextProperty?.id)), 50);
  };

  const openProperty = (p: Property) => {
    onOpenProperty(p);
    if (window.innerWidth < 640) setIsOpen(false);
  };

  if (!mounted) return null;

  const byId = (id: string) => properties.find((p) => p.id === id);
  const last = messages[messages.length - 1];
  const quick = !typing && last?.from === 'bot' ? last.quick : undefined;
  const step = stateRef.current.step;
  const placeholder = step === 'name' ? 'Escribí tu nombre…'
    : step === 'phone' ? 'Tu WhatsApp, ej. 299 512 3456'
    : step === 'appraisal_address' ? 'Calle, número y barrio…'
    : 'Escribí tu consulta…';

  const formatTime = (ts: number) => new Date(ts).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });

  const launcherPosition = whatsappHiddenOnMobile
    ? 'bottom-[84px] right-4 md:bottom-8 md:right-24'
    : 'bottom-[84px] right-[72px] md:bottom-8 md:right-24';

  return (
    <>
      {!isOpen && (
        <div className={`fixed ${launcherPosition} z-30 flex flex-col items-end gap-2`}>
          <AnimatePresence>
            {teaser && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                className="relative max-w-[240px] bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 text-sm rounded-2xl rounded-br-md shadow-xl border border-gray-100 dark:border-gray-800 px-4 py-3 pr-8"
              >
                <button type="button" onClick={hideTeaser} aria-label="Cerrar aviso" className="absolute top-1.5 right-1.5 p-1 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                  <X className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => { hideTeaser(); setIsOpen(true); }} className="text-left">
                  <span className="font-bold">¡Hola! 👋</span> ¿Buscás casa o depto? Te muestro opciones y te agendo una visita.
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            type="button"
            onClick={() => { hideTeaser(); setIsOpen(true); }}
            aria-label={`Abrir el asistente virtual ${BRAND.botName}`}
            className="relative min-h-[48px] h-12 md:h-14 pl-3 pr-4 rounded-full bg-blue-900 hover:bg-blue-800 dark:bg-blue-800 dark:hover:bg-blue-700 text-white shadow-[0_8px_24px_rgba(14,116,144,0.38)] transition-all duration-200 hover:scale-105 active:scale-95 flex items-center gap-2 font-bold text-xs md:text-sm border border-white/15"
          >
            <span className="relative flex items-center justify-center w-8 h-8 rounded-full bg-accent-500 text-blue-950">
              <Bot className="w-5 h-5" />
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-blue-900" />
            </span>
            <span>Asistente</span>
            {unread > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-accent-500 text-blue-950 text-[11px] font-extrabold tabular-nums">{unread}</span>
            )}
          </button>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-label={`Chat con ${BRAND.botName}, asistente virtual de ${BRAND.name}`}
            className="fixed inset-x-3 bottom-3 top-20 sm:inset-auto sm:bottom-24 sm:right-8 sm:w-[400px] sm:h-[600px] sm:max-h-[calc(100vh-120px)] z-50 bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200/90 dark:border-gray-800 flex flex-col overflow-hidden font-sans"
          >
            {/* Encabezado */}
            <div className="bg-blue-900 dark:bg-blue-950 text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-10 h-10 rounded-full bg-accent-500 text-blue-950 flex items-center justify-center shrink-0">
                  <Bot className="w-6 h-6" />
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-blue-900 dark:border-blue-950" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold leading-tight truncate">{BRAND.botName} · {BRAND.name}</h3>
                  <p className="text-[11px] text-white/80 mt-0.5 truncate">
                    {typing ? 'Escribiendo…' : 'Asistente virtual · responde al instante'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={restart} title="Empezar de nuevo" aria-label="Empezar la conversación de nuevo" className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-white/15 transition-colors">
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setIsOpen(false)} aria-label="Cerrar chat" className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-white/15 transition-colors active:scale-95">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Conversación */}
            <div className="flex-grow overflow-y-auto px-3.5 py-4 space-y-2.5 bg-gray-50/60 dark:bg-gray-950/40" aria-live="polite">
              {messages.map((m) => (
                <div key={m.id} className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      m.from === 'user'
                        ? 'bg-blue-900 text-white rounded-br-md'
                        : m.success
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 border border-emerald-200 dark:border-emerald-900 rounded-bl-md'
                          : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-100 dark:border-gray-700 rounded-bl-md shadow-sm'
                    }`}
                  >
                    {m.success && <CheckCircle2 className="w-4 h-4 inline -mt-0.5 mr-1.5 text-emerald-600 dark:text-emerald-400" />}
                    {m.text}
                    <span className={`block mt-1 text-right text-[10px] tabular-nums ${m.from === 'user' ? 'text-white/70' : 'text-gray-400'}`}>{formatTime(m.ts)}</span>
                  </div>

                  {m.link && (
                    <a
                      href={m.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" /> {m.link.label}
                    </a>
                  )}

                  {m.cards && m.cards.length > 0 && (
                    <div className="mt-2 w-full space-y-2">
                      {m.cards.map((id) => {
                        const p = byId(id);
                        if (!p) return null;
                        return (
                          <div key={id} className="flex gap-3 p-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl shadow-sm">
                            <button type="button" onClick={() => openProperty(p)} className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-700" aria-label={`Ver ${p.title}`}>
                              <img src={p.imageUrl} alt={p.seo?.imageAlt || p.title} loading="lazy" className="w-full h-full object-cover" />
                            </button>
                            <div className="min-w-0 flex-1 flex flex-col">
                              <p className="text-[13px] font-extrabold text-blue-900 dark:text-accent-400">
                                {formatPrice(p.price, p.currency)}{p.operation === 'Rent' && <span className="font-semibold text-gray-500 dark:text-gray-400"> /mes</span>}
                              </p>
                              <button type="button" onClick={() => openProperty(p)} className="text-left text-[13px] font-bold text-gray-900 dark:text-white leading-snug line-clamp-2 hover:underline">
                                {p.title}
                              </button>
                              <p className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 truncate">
                                <MapPin className="w-3 h-3 shrink-0" /> {p.location}
                              </p>
                              <p className="flex items-center gap-2.5 text-[11px] text-gray-600 dark:text-gray-300 mt-0.5">
                                {p.beds > 0 && <span className="flex items-center gap-0.5"><BedDouble className="w-3 h-3" />{p.beds}</span>}
                                {p.baths > 0 && <span className="flex items-center gap-0.5"><Bath className="w-3 h-3" />{p.baths}</span>}
                                <span className="flex items-center gap-0.5"><Maximize className="w-3 h-3" />{p.sqft} m²</span>
                              </p>
                              <div className="flex gap-1.5 mt-auto pt-1.5">
                                <button type="button" onClick={() => openProperty(p)} className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:border-blue-900 dark:hover:border-accent-400">
                                  Ver ficha
                                </button>
                                <button
                                  type="button"
                                  disabled={typing}
                                  onClick={() => onQuick(`Quiero visitar "${p.title}"`, { type: 'visit', propId: p.id })}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-accent-500 hover:bg-accent-400 text-blue-950 disabled:opacity-50"
                                >
                                  <CalendarCheck className="w-3 h-3" /> Visitar
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              {typing && (
                <div className="flex items-start" aria-label={`${BRAND.botName} está escribiendo`}>
                  <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-500"
                        animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {quick && quick.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {quick.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => onQuick(q.label, q.action)}
                      className="text-left text-xs font-bold px-3 py-2 rounded-full bg-white dark:bg-gray-800 border border-blue-900/30 dark:border-accent-400/40 text-blue-900 dark:text-accent-400 hover:bg-blue-900 hover:text-white dark:hover:bg-accent-500 dark:hover:text-blue-950 transition-colors active:scale-95"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Escribir */}
            <form onSubmit={onSubmit} className="p-2.5 sm:p-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shrink-0">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type={step === 'phone' ? 'tel' : 'text'}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={placeholder}
                  maxLength={300}
                  aria-label="Mensaje para el asistente"
                  className="flex-grow min-h-[44px] px-3.5 py-2 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-900/40 dark:focus:ring-accent-400/40"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || typing}
                  aria-label="Enviar mensaje"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-blue-900 hover:bg-blue-800 disabled:opacity-40 text-white transition-all active:scale-95 shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-1.5 text-center text-[10px] text-gray-400 dark:text-gray-500">
                Asistente automático de {BRAND.name} · un asesor puede seguir la charla por WhatsApp
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
