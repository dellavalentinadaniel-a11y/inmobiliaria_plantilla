import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, X, MessageSquare, User, ExternalLink, CheckCheck, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BRAND, storageKey } from '../config/brand';
import { crm } from '../services/crmStore';

interface ChatMessage {
  id: string;
  sessionId: string;
  sender: 'visitor' | 'agent' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
  telegramDelivered?: boolean;
}

interface TelegramChatWidgetProps {
  propertyTitle?: string;
  whatsappHiddenOnMobile?: boolean;
}

const SESSION_STORAGE_KEY = storageKey('tg-chat-session');
const VISITOR_META_KEY = storageKey('tg-visitor-meta');
// Sin servidor de chat (por ejemplo, la demo publicada como sitio estático en Vercel)
// el widget pasa a modo demo: guarda la conversación en este navegador, deja la
// consulta en el panel (Formularios web) y responde con un mensaje automático.
const DEMO_MESSAGES_KEY = storageKey('chat-demo-messages');

const loadDemoMessages = (): ChatMessage[] => {
  try {
    const raw = localStorage.getItem(DEMO_MESSAGES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveDemoMessages = (msgs: ChatMessage[]) => {
  try {
    localStorage.setItem(DEMO_MESSAGES_KEY, JSON.stringify(msgs.slice(-100)));
  } catch {
    // Sin almacenamiento disponible
  }
};

const getOrCreateSessionId = (): string => {
  if (typeof window === 'undefined') return '';
  const existing = localStorage.getItem(SESSION_STORAGE_KEY);
  if (existing && /^ses_[a-zA-Z0-9_-]{8,48}$/.test(existing)) {
    return existing;
  }
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  const nextId = `ses_${randomPart}`;
  localStorage.setItem(SESSION_STORAGE_KEY, nextId);
  return nextId;
};

export const TelegramChatWidget: React.FC<TelegramChatWidgetProps> = ({
  propertyTitle,
  whatsappHiddenOnMobile = false,
}) => {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [visitorContact, setVisitorContact] = useState('');
  const [showContactFields, setShowContactFields] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [telegramConfigured, setTelegramConfigured] = useState<boolean | null>(null);
  const [botUsername, setBotUsername] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);

  const sessionIdRef = useRef<string>('');
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const reconnectAttemptRef = useRef(0);
  const isOpenRef = useRef(isOpen);
  const demoModeRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  isOpenRef.current = isOpen;

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    sessionIdRef.current = getOrCreateSessionId();
    try {
      const savedMeta = localStorage.getItem(VISITOR_META_KEY);
      if (savedMeta) {
        const parsed = JSON.parse(savedMeta);
        if (typeof parsed.name === 'string') setVisitorName(parsed.name);
        if (typeof parsed.contact === 'string') setVisitorContact(parsed.contact);
      }
    } catch {
      // Ignore malformed stored metadata
    }
  }, []);

  const persistVisitorMeta = (name: string, contact: string) => {
    try {
      localStorage.setItem(VISITOR_META_KEY, JSON.stringify({ name, contact }));
    } catch {
      // Ignore storage quota errors
    }
  };

  const appendIdempotentMessage = useCallback((incoming: ChatMessage) => {
    setMessages((prev) => {
      const existingIdx = prev.findIndex((m) => m.id === incoming.id);
      if (existingIdx !== -1) {
        const next = [...prev];
        next[existingIdx] = incoming;
        return next;
      }
      return [...prev, incoming];
    });

    if (incoming.sender === 'agent' && !isOpenRef.current) {
      setUnreadCount((c) => c + 1);
    }
  }, []);

  const enterDemoMode = useCallback(() => {
    if (demoModeRef.current) return;
    demoModeRef.current = true;
    setDemoMode(true);
    setErrorMsg(null);
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    const saved = loadDemoMessages();
    if (saved.length > 0) setMessages((prev) => (prev.length === 0 ? saved : prev));
  }, []);

  useEffect(() => {
    if (demoMode) saveDemoMessages(messages);
  }, [demoMode, messages]);

  const connectWebSocket = useCallback(() => {
    if (!mounted || !sessionIdRef.current || demoModeRef.current) return;
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/chat?sessionId=${encodeURIComponent(sessionIdRef.current)}`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        reconnectAttemptRef.current = 0;
        setErrorMsg(null);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'chat:init') {
            if (Array.isArray(data.messages)) {
              setMessages(data.messages);
            }
            if (typeof data.telegramConfigured === 'boolean') {
              setTelegramConfigured(data.telegramConfigured);
            }
            if (typeof data.botUsername === 'string' || data.botUsername === null) {
              setBotUsername(data.botUsername);
            }
          } else if (data.type === 'chat:message' && data.message) {
            appendIdempotentMessage(data.message);
          } else if (data.type === 'chat:error' && typeof data.error === 'string') {
            setErrorMsg(data.error);
          }
        } catch {
          // Ignore invalid socket frames
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        wsRef.current = null;
        if (demoModeRef.current) return;
        const delay = Math.min(1000 * Math.pow(2, reconnectAttemptRef.current), 15000);
        reconnectAttemptRef.current += 1;
        reconnectTimerRef.current = window.setTimeout(connectWebSocket, delay);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {
      setWsConnected(false);
    }
  }, [mounted, appendIdempotentMessage]);

  useEffect(() => {
    if (!mounted) return;
    connectWebSocket();

    // Also fetch initial status/history via REST in case WS takes a moment
    const sid = sessionIdRef.current;
    if (sid) {
      fetch(`/api/chat/history?sessionId=${encodeURIComponent(sid)}`)
        .then(async (res) => {
          // Sitio estático (sin server.ts): la ruta no existe (404) o devuelve la página HTML.
          // Un error de red o un 5xx pasajero no cambia de modo: el WebSocket sigue reintentando.
          const isJson = (res.headers.get('content-type') || '').includes('application/json');
          if (res.status === 404 || (res.ok && !isJson)) {
            enterDemoMode();
            return null;
          }
          return res.ok ? res.json() : null;
        })
        .then((data) => {
          if (!data) return;
          if (typeof data.telegramConfigured === 'boolean') {
            setTelegramConfigured(data.telegramConfigured);
          }
          if (Array.isArray(data.messages) && data.messages.length > 0) {
            setMessages((prev) => (prev.length === 0 ? data.messages : prev));
          }
        })
        .catch(() => {});
    }

    return () => {
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [mounted, connectWebSocket]);

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length]);

  if (!mounted) return null;

  const sendMessage = async (textToSend: string) => {
    const cleanText = textToSend.trim();
    if (!cleanText || isSending) return;

    setErrorMsg(null);
    setIsSending(true);
    persistVisitorMeta(visitorName.trim(), visitorContact.trim());

    const payload = {
      type: 'chat:send',
      sessionId: sessionIdRef.current,
      text: cleanText,
      senderName: visitorName.trim() || 'Visitante web',
      senderContact: visitorContact.trim(),
      propertyTitle: propertyTitle || '',
    };

    if (demoModeRef.current) {
      sendDemoMessage(cleanText);
      setIsSending(false);
      return;
    }

    try {
      const response = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const isJson = (response.headers.get('content-type') || '').includes('application/json');
      if (response.status === 404 || (response.ok && !isJson)) {
        enterDemoMode();
        sendDemoMessage(cleanText);
        return;
      }
      const data = await response.json().catch(() => null);
      if (!data) {
        setErrorMsg('No se pudo enviar el mensaje. Intentá nuevamente.');
        return;
      }
      if (!response.ok) {
        setErrorMsg(data?.error || 'No se pudo enviar el mensaje.');
        return;
      }

      if (data?.message) {
        appendIdempotentMessage(data.message);
      }
      setDraft('');
    } catch {
      // Fallback to active WebSocket if REST failed transiently
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(payload));
        setDraft('');
      } else {
        setErrorMsg('Sin conexión con el servidor. Intentá nuevamente.');
      }
    } finally {
      setIsSending(false);
    }
  };

  function sendDemoMessage(text: string) {
    const now = new Date().toISOString();
    const name = visitorName.trim() || 'Visitante web';
    const contact = visitorContact.trim();
    const isFirst = !messages.some((m) => m.sender === 'visitor');
    const visitorMsg: ChatMessage = {
      id: `demo_${Date.now().toString(36)}`,
      sessionId: sessionIdRef.current,
      sender: 'visitor',
      senderName: name,
      text,
      timestamp: now,
    };
    appendIdempotentMessage(visitorMsg);
    setDraft('');

    if (isFirst) {
      // La primera consulta de la conversación queda en el panel, como un formulario web.
      crm.submitForm({
        form: 'Búsqueda personalizada',
        nombre: name,
        email: contact.includes('@') ? contact : '',
        tel: contact.includes('@') ? '' : contact,
        mensaje: propertyTitle ? `[Chat · ${propertyTitle}] ${text}` : `[Chat] ${text}`,
        pagina: window.location.pathname,
      });
    }

    window.setTimeout(() => {
      appendIdempotentMessage({
        id: `demo_${Date.now().toString(36)}_a`,
        sessionId: sessionIdRef.current,
        sender: 'agent',
        senderName: BRAND.name,
        text: isFirst
          ? `¡Hola${name !== 'Visitante web' ? ` ${name.split(' ')[0]}` : ''}! Gracias por escribirnos. Un asesor de ${BRAND.name} te va a responder a la brevedad.${contact ? '' : ' Si querés, dejanos tu teléfono o email así te contactamos.'}`
          : 'Recibido. Lo sumamos a tu consulta y te respondemos a la brevedad.',
        timestamp: new Date().toISOString(),
      });
    }, 1200);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(draft);
  };

  const quickSuggestions = propertyTitle
    ? [
        'Hola, ¿sigue disponible esta propiedad?',
        'Quiero coordinar una visita',
        '¿Cuáles son los requisitos?',
      ]
    : [
        'Busco comprar una propiedad',
        'Quiero consultar por un alquiler',
        'Necesito tasar mi inmueble',
      ];

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const launcherPositionClass = whatsappHiddenOnMobile
    ? 'bottom-[84px] right-4 md:bottom-8 md:right-24'
    : 'bottom-[84px] right-[72px] md:bottom-8 md:right-24';

  return (
    <>
      {/* Floating Launcher Pill */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir chat directo por Telegram"
          className={`fixed ${launcherPositionClass} z-30 min-h-[48px] h-12 md:h-14 px-4 rounded-full bg-blue-900 hover:bg-blue-800 dark:bg-blue-800 dark:hover:bg-blue-700 text-white shadow-[0_8px_24px_rgba(88,143,55,0.34)] transition-all duration-200 hover:scale-105 active:scale-95 flex items-center gap-2 font-bold text-xs md:text-sm border border-white/15`}
        >
          <MessageSquare className="w-5 h-5 shrink-0" />
          <span>Chat</span>
          {unreadCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-accent-600 text-blue-950 text-[11px] font-extrabold tabular-nums">
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Live Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-label="Chat en vivo conectado con Telegram"
            className="fixed inset-x-3 bottom-3 top-20 sm:inset-auto sm:bottom-24 sm:right-8 sm:w-[390px] sm:h-[540px] z-50 bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200/90 dark:border-gray-800 flex flex-col overflow-hidden font-sans"
          >
            {/* Header */}
            <div className="bg-blue-900 dark:bg-blue-950 text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0 dark:bg-gray-900/15">
                  <Send className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold leading-tight truncate">
                    {demoMode ? 'Asesoría Directa' : 'Asesoría Directa · Telegram'}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-white/80">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        demoMode || (wsConnected && telegramConfigured)
                          ? 'bg-emerald-400'
                          : wsConnected
                            ? 'bg-amber-400'
                            : 'bg-gray-400'
                      }`}
                    />
                    <span className="truncate">
                      {demoMode
                        ? 'En línea · te respondemos a la brevedad'
                        : telegramConfigured === false
                        ? 'Puente Telegram pendiente de config.'
                        : wsConnected
                          ? 'Conectado en tiempo real'
                          : 'Reconectando...'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {botUsername && (
                  <a
                    href={`https://t.me/${encodeURIComponent(botUsername)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-white/15 transition-colors"
                    title="Abrir en Telegram"
                    aria-label="Abrir chat en Telegram"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-white/15 transition-colors active:scale-95"
                  aria-label="Cerrar chat"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Optional Visitor Identity Toggle + Property Context */}
            <div className="bg-gray-50 dark:bg-gray-950/60 border-b border-gray-100 dark:border-gray-800 px-3.5 py-2 space-y-2 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowContactFields((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-blue-900 dark:hover:text-blue-400 min-h-[32px]"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>
                    {visitorName ? `${visitorName}${visitorContact ? ` · ${visitorContact}` : ''}` : 'Agregar tu nombre y teléfono (opcional)'}
                  </span>
                </button>
                <span className="text-[11px] font-bold text-blue-900 dark:text-blue-400">
                  {showContactFields ? 'Ocultar' : 'Editar'}
                </span>
              </div>

              {showContactFields && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-1">
                  <input
                    type="text"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="Tu nombre"
                    maxLength={80}
                    className="w-full px-3 py-2 text-base sm:text-xs rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-900/30"
                  />
                  <input
                    type="text"
                    value={visitorContact}
                    onChange={(e) => setVisitorContact(e.target.value)}
                    placeholder="Teléfono o email"
                    maxLength={80}
                    className="w-full px-3 py-2 text-base sm:text-xs rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-900/30"
                  />
                </div>
              )}

              {propertyTitle && (
                <div className="text-[11px] bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-300 px-2.5 py-1.5 rounded-lg font-medium truncate border border-blue-100 dark:border-blue-900/50">
                  Consultando por: <span className="font-bold">{propertyTitle}</span>
                </div>
              )}
            </div>

            {/* Message Feed */}
            <div className="flex-grow overflow-y-auto p-3.5 space-y-3 bg-gray-50/40 dark:bg-gray-950/30">
              {messages.length === 0 ? (
                <div className="py-4 space-y-4">
                  <div className="bg-white dark:bg-gray-800/80 border border-gray-100 dark:border-gray-800 rounded-2xl p-3.5 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed shadow-xs">
                    Escribinos tu consulta por acá. Llega directo al <strong className="text-gray-900 dark:text-white">Telegram</strong> de un asesor de {BRAND.name} y podés recibir su respuesta en vivo en esta misma ventana.
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-1">
                      Consultas rápidas
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {quickSuggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => void sendMessage(suggestion)}
                          className="text-left text-xs font-semibold px-3 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-blue-900/50 hover:text-blue-900 dark:hover:text-blue-400 transition-colors active:scale-95"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  if (msg.sender === 'system') {
                    return (
                      <div key={msg.id} className="flex justify-center">
                        <div className="max-w-[92%] bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 text-amber-800 dark:text-amber-200 text-[11px] px-3 py-2 rounded-xl flex items-start gap-2 leading-relaxed">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{msg.text}</span>
                        </div>
                      </div>
                    );
                  }

                  const isVisitor = msg.sender === 'visitor';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isVisitor ? 'items-end' : 'items-start'}`}
                    >
                      {!isVisitor && (
                        <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1 px-1">
                          {msg.senderName}{demoMode ? '' : ' · Telegram'}
                        </span>
                      )}
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-xs ${
                          isVisitor
                            ? 'bg-blue-900 text-white rounded-br-md'
                            : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-100 dark:border-gray-700 rounded-bl-md'
                        }`}
                      >
                        <p>{msg.text}</p>
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums ${
                            isVisitor ? 'text-white/75' : 'text-gray-500 dark:text-gray-400'
                          }`}
                        >
                          <span>{formatTime(msg.timestamp)}</span>
                          {isVisitor && (
                            <CheckCheck
                              className={`w-3.5 h-3.5 ${
                                msg.telegramDelivered ? 'text-emerald-300' : 'text-white/50'
                              }`}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {errorMsg && (
              <div className="px-3.5 py-1.5 bg-accent-50 dark:bg-accent-950/50 text-blue-800 dark:text-accent-400 text-xs font-medium border-t border-accent-100 dark:border-accent-900/40 shrink-0">
                {errorMsg}
              </div>
            )}

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-2.5 sm:p-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2 pb-safe shrink-0"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Escribí tu mensaje..."
                maxLength={1500}
                className="flex-grow min-h-[44px] px-3.5 py-2 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-900/40"
              />
              <button
                type="submit"
                disabled={!draft.trim() || isSending}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-blue-900 hover:bg-blue-800 disabled:opacity-40 text-white transition-all active:scale-95 shrink-0"
                aria-label="Enviar mensaje"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
