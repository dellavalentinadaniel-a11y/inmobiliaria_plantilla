import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { agentById, initials } from '../../services/crmStore';

/** Piezas visuales compartidas por las secciones del panel comercial. */

export const card = 'bg-white border border-gray-100 rounded-2xl shadow-sm dark:bg-gray-900 dark:border-gray-800 dark:shadow-none';
export const btn = 'inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-xl text-sm font-bold border transition-colors whitespace-nowrap border-gray-200 bg-white text-gray-700 hover:border-gray-400 hover:text-gray-900 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200 dark:hover:border-gray-500 dark:hover:text-white';
export const btnPrimary = 'inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-xl text-sm font-bold transition-colors whitespace-nowrap bg-blue-900 text-white hover:bg-blue-800 dark:bg-accent-500 dark:text-blue-950 dark:hover:bg-accent-400';
export const btnSm = 'inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap border-gray-200 bg-white text-gray-700 hover:border-gray-400 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200 dark:hover:border-gray-500';
export const input = 'w-full min-h-[42px] px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 dark:bg-gray-950 dark:border-gray-700 dark:text-gray-100 dark:focus:border-accent-500 dark:focus:ring-accent-900';
export const label = 'flex flex-col gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-300';
export const muted = 'text-gray-500 dark:text-gray-400';

const TONES: Record<string, string> = {
  red: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300',
  cyan: 'bg-blue-50 text-blue-900 dark:bg-blue-950 dark:text-accent-300',
  amber: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  violet: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  indigo: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
};
const TONE_OF: Record<string, keyof typeof TONES> = {
  // Etapas del CRM
  Nueva: 'red', Contactada: 'indigo', Visita: 'amber', 'Negociación': 'violet', Cerrada: 'green',
  // Formularios
  'Sin leer': 'red', 'Leído': 'indigo', Convertido: 'green', Descartado: 'gray',
  // Clientes
  Activo: 'green', 'En negociación': 'amber', 'Cerró': 'indigo', Inactivo: 'gray',
  // Operaciones
  Reserva: 'amber', Boleto: 'violet', Escritura: 'green', 'Contrato firmado': 'green',
  // Propiedades
  Publicada: 'green', Vendida: 'indigo', Alquilada: 'indigo',
};
export const Pill: React.FC<{ children: React.ReactNode; tone?: keyof typeof TONES }> = ({ children, tone }) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${TONES[tone || TONE_OF[String(children)] || 'gray']}`}>
    {children}
  </span>
);

export const Avatar: React.FC<{ agentId?: string; name?: string; size?: 'sm' | 'md' | 'lg' }> = ({ agentId, name, size = 'sm' }) => {
  const a = agentId ? agentById(agentId) : undefined;
  const n = a?.name || name || '?';
  const dim = size === 'lg' ? 'w-12 h-12 text-sm' : size === 'md' ? 'w-9 h-9 text-xs' : 'w-7 h-7 text-[10px]';
  if (a?.photo) return <img src={a.photo} alt={a.name} title={a.name} className={`${dim} shrink-0 rounded-full object-cover`} />;
  return (
    <span title={a ? a.name : name || 'Sin asignar'} className={`${dim} shrink-0 rounded-full grid place-items-center font-bold text-white`} style={{ background: a?.color || (name ? '#64748b' : '#94a3b8') }}>
      {agentId && !a ? '?' : initials(n)}
    </span>
  );
};

export const Kpi: React.FC<{ label: string; value: React.ReactNode; hint?: React.ReactNode; hero?: boolean }> = ({ label: l, value, hint, hero }) => (
  <div className={hero
    ? 'rounded-2xl p-5 bg-gradient-to-br from-blue-900 to-blue-950 text-white shadow-lg shadow-blue-900/20 dark:from-blue-950 dark:to-gray-900 dark:ring-1 dark:ring-blue-900'
    : `${card} p-5`}>
    <span className={`text-sm font-semibold ${hero ? 'text-blue-100' : muted}`}>{l}</span>
    <b className={`block mt-1.5 mb-1 text-2xl md:text-3xl font-black tracking-tight tabular-nums whitespace-nowrap ${hero ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{value}</b>
    {hint && <small className={`text-xs ${hero ? 'text-blue-100' : muted}`}>{hint}</small>}
  </div>
);

export const SectionHead: React.FC<{ title: string; subtitle?: string; children?: React.ReactNode }> = ({ title, subtitle, children }) => (
  <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
    <div>
      <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight dark:text-white">{title}</h2>
      {subtitle && <p className={`mt-1 ${muted}`}>{subtitle}</p>}
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </div>
);

export const Tabs: React.FC<{ items: { id: string; label: string; count?: number }[]; value: string; onChange: (id: string) => void }> = ({ items, value, onChange }) => (
  <div className="flex flex-wrap gap-2 mb-4">
    {items.map(t => (
      <button key={t.id} type="button" onClick={() => onChange(t.id)}
        className={`min-h-[36px] px-3.5 rounded-full text-sm font-bold border transition-colors ${value === t.id
          ? 'bg-blue-900 border-blue-900 text-white dark:bg-accent-500 dark:border-accent-500 dark:text-blue-950'
          : 'bg-white border-gray-200 text-gray-600 hover:text-gray-900 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300 dark:hover:text-white'}`}>
        {t.label}{t.count !== undefined && <span className="ml-1.5 opacity-80">{t.count}</span>}
      </button>
    ))}
  </div>
);

export const Bars: React.FC<{ data: [string, number][]; color?: string }> = ({ data, color }) => {
  const max = Math.max(1, ...data.map(d => d[1]));
  return (
    <div className="flex flex-col gap-2.5">
      {data.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[minmax(0,150px)_minmax(0,1fr)_36px] items-center gap-3 text-sm">
          <span className="truncate text-gray-700 dark:text-gray-200">{k}</span>
          <i className="block h-3 rounded-full bg-gray-100 overflow-hidden dark:bg-gray-800">
            <em className={`block h-full rounded-full ${color || 'bg-gradient-to-r from-blue-800 to-accent-500'}`} style={{ width: `${(v / max) * 100}%` }} />
          </i>
          <b className="text-right tabular-nums text-gray-900 dark:text-white">{v}</b>
        </div>
      ))}
    </div>
  );
};

export const Empty: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className={`py-10 text-center text-sm ${muted}`}>{children}</div>
);

/** Panel lateral para ver y editar un registro. */
export const Drawer: React.FC<{ open: boolean; onClose: () => void; children: React.ReactNode }> = ({ open, onClose, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    setTimeout(() => ref.current?.querySelector<HTMLElement>('input,select,textarea,button')?.focus(), 80);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    <>
      <div onClick={onClose} className={`fixed inset-0 z-[70] bg-gray-950/40 backdrop-blur-[1px] transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />
      <aside ref={ref} role="dialog" aria-modal="true"
        className={`fixed inset-y-0 right-0 z-[80] w-full max-w-[520px] overflow-y-auto p-6 bg-white border-l border-gray-100 shadow-2xl transition-transform duration-200 dark:bg-gray-900 dark:border-gray-800 ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        {open && children}
      </aside>
    </>
  );
};

export const DrawerHead: React.FC<{ title: React.ReactNode; subtitle?: React.ReactNode; onClose: () => void; badge?: React.ReactNode }> = ({ title, subtitle, onClose, badge }) => (
  <div className="flex items-start justify-between gap-3 mb-5">
    <div>
      {badge && <div className="mb-2">{badge}</div>}
      <h3 className="text-xl font-black text-gray-900 dark:text-white">{title}</h3>
      {subtitle && <p className={`text-sm mt-0.5 ${muted}`}>{subtitle}</p>}
    </div>
    <button type="button" onClick={onClose} aria-label="Cerrar" className="w-10 h-10 shrink-0 grid place-items-center rounded-xl border border-gray-200 text-gray-500 hover:text-gray-900 dark:border-gray-700 dark:text-gray-400 dark:hover:text-white">
      <X className="w-5 h-5" />
    </button>
  </div>
);

export const MiniList: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-800">
    <h4 className="font-bold text-gray-900 mb-2 dark:text-white">{title}</h4>
    <div className="flex flex-col gap-1.5">{children}</div>
  </div>
);
export const MiniRow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700 dark:bg-gray-950 dark:text-gray-200">{children}</div>
);

/** Aviso flotante breve. */
export const Toast: React.FC<{ text: string }> = ({ text }) => (
  <div className={`fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-xl px-5 py-3 text-sm font-bold shadow-xl transition-all bg-gray-900 text-white dark:bg-accent-500 dark:text-blue-950 ${text ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
    {text}
  </div>
);
