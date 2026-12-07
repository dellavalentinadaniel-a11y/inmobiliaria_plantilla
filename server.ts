import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { BRAND } from './config/brand.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ChatMessage {
  id: string;
  sessionId: string;
  sender: 'visitor' | 'agent' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
  telegramDelivered?: boolean;
}

interface ChatSession {
  id: string;
  visitorName: string;
  visitorContact: string;
  propertyTitle?: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

const SESSION_ID_REGEX = /^ses_[a-zA-Z0-9_-]{8,48}$/;
const MAX_MESSAGE_LENGTH = 1500;
const MAX_META_LENGTH = 80;
const MAX_MESSAGES_PER_SESSION = 100;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const sessions = new Map<string, ChatSession>();
const sessionSockets = new Map<string, Set<WebSocket>>();
const telegramMsgToSession = new Map<number, string>();
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

const getTelegramConfig = () => {
  const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  const webhookSecret = (process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
  const botUsername = (process.env.VITE_TELEGRAM_USERNAME || '').trim().replace(/^@/, '');
  return {
    botToken,
    chatId,
    webhookSecret,
    botUsername,
    configured: Boolean(botToken && chatId),
  };
};

const escapeHtml = (input: string): string =>
  input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const sanitizeText = (value: unknown, maxLen: number): string => {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
};

const isRateLimited = (key: string): boolean => {
  const now = Date.now();
  const bucket = rateLimitBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }
  bucket.count += 1;
  return false;
};

const getOrCreateSession = (sessionId: string): ChatSession => {
  let session = sessions.get(sessionId);
  if (!session) {
    session = {
      id: sessionId,
      visitorName: 'Visitante web',
      visitorContact: '',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    sessions.set(sessionId, session);
  }
  return session;
};

const appendMessageToSession = (session: ChatSession, message: ChatMessage): boolean => {
  if (session.messages.some((m) => m.id === message.id)) {
    return false;
  }
  session.messages.push(message);
  if (session.messages.length > MAX_MESSAGES_PER_SESSION) {
    session.messages.shift();
  }
  session.updatedAt = Date.now();
  return true;
};

const broadcastToSession = (sessionId: string, payload: unknown) => {
  const clients = sessionSockets.get(sessionId);
  if (!clients || clients.size === 0) return;
  const serialized = JSON.stringify(payload);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(serialized);
    }
  }
};

const sendToTelegram = async (
  session: ChatSession,
  text: string,
  propertyTitle?: string
): Promise<{ delivered: boolean; error?: string }> => {
  const { botToken, chatId, configured } = getTelegramConfig();
  if (!configured) {
    return { delivered: false, error: 'TELEGRAM_NOT_CONFIGURED' };
  }

  const lines = [
    `<b>Nueva consulta web · ${BRAND.name}</b>`,
    `<b>Sesión:</b> <code>#${escapeHtml(session.id)}</code>`,
    `<b>Nombre:</b> ${escapeHtml(session.visitorName || 'Visitante web')}`,
  ];

  if (session.visitorContact) {
    lines.push(`<b>Contacto:</b> ${escapeHtml(session.visitorContact)}`);
  }
  if (propertyTitle) {
    lines.push(`<b>Propiedad:</b> ${escapeHtml(propertyTitle)}`);
  }

  lines.push('', escapeHtml(text));
  lines.push('', `<i>Responde a este mensaje en Telegram para contestar en el chat en vivo.</i>`);

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const data = (await response.json()) as {
      ok?: boolean;
      description?: string;
      result?: { message_id?: number };
    };

    if (!response.ok || !data.ok) {
      console.error('Telegram API error:', data.description || response.statusText);
      return { delivered: false, error: 'TELEGRAM_API_ERROR' };
    }

    if (typeof data.result?.message_id === 'number') {
      telegramMsgToSession.set(data.result.message_id, session.id);
    }

    return { delivered: true };
  } catch (err) {
    console.error('Failed to send message to Telegram:', err);
    return { delivered: false, error: 'TELEGRAM_NETWORK_ERROR' };
  }
};

const handleIncomingTelegramUpdate = (update: any) => {
  const msg = update?.message;
  if (!msg || typeof msg.text !== 'string') return;

  const { chatId } = getTelegramConfig();
  if (!chatId || String(msg.chat?.id) !== chatId) return;

  // Ignore bot commands unless replying to a session
  const replyToId = msg.reply_to_message?.message_id;
  let targetSessionId: string | undefined;

  if (typeof replyToId === 'number') {
    targetSessionId = telegramMsgToSession.get(replyToId);
  }

  // Fallback: match explicit #ses_xxxx tag in reply text or replied message text
  if (!targetSessionId) {
    const combined = `${msg.text} ${msg.reply_to_message?.text || ''}`;
    const match = combined.match(/#(ses_[a-zA-Z0-9_-]{8,48})/);
    if (match) {
      targetSessionId = match[1];
    }
  }

  // Fallback if only one active session exists in memory
  if (!targetSessionId && sessions.size === 1) {
    targetSessionId = Array.from(sessions.keys())[0];
  }

  if (!targetSessionId) return;

  const cleanText = sanitizeText(msg.text.replace(/#ses_[a-zA-Z0-9_-]{8,48}/g, ''), MAX_MESSAGE_LENGTH);
  if (!cleanText) return;

  const session = getOrCreateSession(targetSessionId);
  const agentName = sanitizeText(
    [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || `Asesor ${BRAND.name}`,
    MAX_META_LENGTH
  );

  const agentMessage: ChatMessage = {
    id: `tg_${msg.message_id}`,
    sessionId: session.id,
    sender: 'agent',
    senderName: agentName,
    text: cleanText,
    timestamp: new Date().toISOString(),
  };

  if (appendMessageToSession(session, agentMessage)) {
    broadcastToSession(session.id, { type: 'chat:message', message: agentMessage });
  }
};

const processVisitorMessage = async (
  sessionId: string,
  rawPayload: {
    text?: unknown;
    senderName?: unknown;
    senderContact?: unknown;
    propertyTitle?: unknown;
  },
  rateKey: string
) => {
  if (!SESSION_ID_REGEX.test(sessionId)) {
    return { status: 400, error: 'Sesión inválida.' };
  }

  if (isRateLimited(rateKey)) {
    return { status: 429, error: 'Demasiados mensajes seguidos. Esperá un momento.' };
  }

  const text = sanitizeText(rawPayload.text, MAX_MESSAGE_LENGTH);
  if (!text) {
    return { status: 400, error: 'El mensaje no puede estar vacío.' };
  }

  const session = getOrCreateSession(sessionId);
  const senderName = sanitizeText(rawPayload.senderName, MAX_META_LENGTH);
  const senderContact = sanitizeText(rawPayload.senderContact, MAX_META_LENGTH);
  const propertyTitle = sanitizeText(rawPayload.propertyTitle, 140);

  if (senderName) session.visitorName = senderName;
  if (senderContact) session.visitorContact = senderContact;
  if (propertyTitle) session.propertyTitle = propertyTitle;

  const visitorMessage: ChatMessage = {
    id: `vis_${crypto.randomUUID()}`,
    sessionId: session.id,
    sender: 'visitor',
    senderName: session.visitorName || 'Tú',
    text,
    timestamp: new Date().toISOString(),
    telegramDelivered: false,
  };

  const telegramResult = await sendToTelegram(session, text, propertyTitle || session.propertyTitle);
  visitorMessage.telegramDelivered = telegramResult.delivered;

  if (appendMessageToSession(session, visitorMessage)) {
    broadcastToSession(session.id, { type: 'chat:message', message: visitorMessage });
  }

  if (!telegramResult.delivered) {
    const noticeText =
      telegramResult.error === 'TELEGRAM_NOT_CONFIGURED'
        ? 'Tu mensaje quedó guardado, pero el puente con Telegram aún no está configurado en el servidor (faltan TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID).'
        : 'No pudimos entregar el mensaje a Telegram en este instante. Podés reintentar o usar WhatsApp.';

    const systemMessage: ChatMessage = {
      id: `sys_${crypto.randomUUID()}`,
      sessionId: session.id,
      sender: 'system',
      senderName: 'Sistema',
      text: noticeText,
      timestamp: new Date().toISOString(),
    };
    if (appendMessageToSession(session, systemMessage)) {
      broadcastToSession(session.id, { type: 'chat:message', message: systemMessage });
    }
  }

  return {
    status: 200,
    message: visitorMessage,
    telegramDelivered: telegramResult.delivered,
    telegramError: telegramResult.error,
  };
};

const startTelegramPollingIfAvailable = async () => {
  const { botToken, chatId, configured } = getTelegramConfig();
  if (!configured || process.env.TELEGRAM_USE_WEBHOOK === 'true') {
    return;
  }

  try {
    const infoRes = await fetch(`https://api.telegram.org/bot${botToken}/getWebhookInfo`);
    const infoData = (await infoRes.json()) as { ok?: boolean; result?: { url?: string } };
    if (infoData.ok && infoData.result?.url) {
      // Webhook is active, skip getUpdates polling to prevent 409 Conflict
      return;
    }
  } catch {
    return;
  }

  let offset = 0;
  let stopped = false;

  const poll = async () => {
    while (!stopped) {
      const current = getTelegramConfig();
      if (!current.configured || current.chatId !== chatId) break;

      try {
        const res = await fetch(
          `https://api.telegram.org/bot${current.botToken}/getUpdates?timeout=25&offset=${offset}&allowed_updates=${encodeURIComponent(JSON.stringify(['message']))}`
        );
        if (!res.ok) {
          await new Promise((r) => setTimeout(r, 5000));
          continue;
        }
        const data = (await res.json()) as { ok?: boolean; result?: any[] };
        if (data.ok && Array.isArray(data.result)) {
          for (const upd of data.result) {
            if (typeof upd.update_id === 'number' && upd.update_id >= offset) {
              offset = upd.update_id + 1;
            }
            handleIncomingTelegramUpdate(upd);
          }
        }
      } catch {
        await new Promise((r) => setTimeout(r, 5000));
      }
    }
  };

  void poll();
};

const createServer = async () => {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/chat/status', (_req, res) => {
    const cfg = getTelegramConfig();
    res.json({
      telegramConfigured: cfg.configured,
      botUsername: cfg.botUsername || null,
    });
  });

  app.get('/api/chat/history', (req, res) => {
    const sessionId = typeof req.query.sessionId === 'string' ? req.query.sessionId.trim() : '';
    if (!SESSION_ID_REGEX.test(sessionId)) {
      res.status(400).json({ error: 'Sesión inválida.' });
      return;
    }
    const session = sessions.get(sessionId);
    res.json({
      sessionId,
      messages: session ? session.messages : [],
      telegramConfigured: getTelegramConfig().configured,
    });
  });

  app.post('/api/chat/send', async (req, res) => {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
    const clientIp = req.ip || 'unknown';
    const result = await processVisitorMessage(sessionId, req.body || {}, `${sessionId}:${clientIp}`);
    if (result.status !== 200) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({
      ok: true,
      message: result.message,
      telegramDelivered: result.telegramDelivered,
      telegramError: result.telegramError,
    });
  });

  app.post('/api/telegram/webhook', (req, res) => {
    const { webhookSecret } = getTelegramConfig();
    if (!webhookSecret) {
      res.status(403).json({ error: 'Webhook secret not configured' });
      return;
    }

    const provided = String(req.headers['x-telegram-bot-api-secret-token'] || '');
    const expectedBuf = Buffer.from(webhookSecret);
    const providedBuf = Buffer.from(provided);
    if (
      expectedBuf.length !== providedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, providedBuf)
    ) {
      res.status(403).json({ error: 'Unauthorized webhook request' });
      return;
    }

    handleIncomingTelegramUpdate(req.body);
    res.status(200).json({ ok: true });
  });

  // WebSocket Server mounted safely on /ws/chat without interfering with Vite HMR upgrades
  const wss = new WebSocketServer({ noServer: true });

  wss.on('connection', (ws, _req, sessionId: string) => {
    if (!sessionSockets.has(sessionId)) {
      sessionSockets.set(sessionId, new Set());
    }
    sessionSockets.get(sessionId)!.add(ws);

    const session = getOrCreateSession(sessionId);
    const cfg = getTelegramConfig();

    ws.send(
      JSON.stringify({
        type: 'chat:init',
        sessionId: session.id,
        messages: session.messages,
        telegramConfigured: cfg.configured,
        botUsername: cfg.botUsername || null,
      })
    );

    ws.on('message', async (raw) => {
      try {
        const parsed = JSON.parse(raw.toString());
        if (parsed?.type === 'chat:send') {
          const result = await processVisitorMessage(sessionId, parsed, sessionId);
          if (result.status !== 200 && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'chat:error', error: result.error }));
          }
        }
      } catch {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'chat:error', error: 'Formato de mensaje inválido.' }));
        }
      }
    });

    ws.on('close', () => {
      const set = sessionSockets.get(sessionId);
      if (set) {
        set.delete(ws);
        if (set.size === 0) {
          sessionSockets.delete(sessionId);
        }
      }
    });
  });

  httpServer.on('upgrade', (request, socket, head) => {
    try {
      const parsedUrl = new URL(request.url || '', 'http://localhost');
      if (parsedUrl.pathname !== '/ws/chat') {
        return;
      }
      const sessionId = (parsedUrl.searchParams.get('sessionId') || '').trim();
      if (!SESSION_ID_REGEX.test(sessionId)) {
        socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
        socket.destroy();
        return;
      }

      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request, sessionId);
      });
    } catch {
      socket.destroy();
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`${BRAND.name} server listening on http://0.0.0.0:${port}`);
    void startTelegramPollingIfAvailable();
  });
};

void createServer();
