import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Copy, Plus, RotateCcw, Star, Send } from 'lucide-react';
import { Property } from '../../types';
import {
  crm, useCrm, STAGES, CLIENTE_TIPOS, FORMS, FIELD_LABELS, TYPE_LABEL, CRM_AGENTS, FormName, Etapa,
  agentById, agentIdByName, matchProperties, money, dayAdd, dayDiff, dayLabel, tsLabel, today, propertyCode,
} from '../../services/crmStore';
import {
  card, btn, btnPrimary, btnSm, input, label, muted, Pill, Avatar, Kpi, SectionHead, Tabs, Bars, Empty, Drawer, Toast,
} from './CrmUi';
import { CrmDrawerContent, DrawerState } from './CrmDrawers';

export type CrmView = 'resumen' | 'clientes' | 'formularios' | 'crm' | 'agenda' | 'operaciones' | 'equipo' | 'reportes' | 'trazabilidad';

interface Props {
  view: CrmView;
  properties: Property[];
  query: string;
  onNavigate: (tab: string) => void;
  onNewProperty: () => void;
  onEditAgent?: (id: string) => void;
}

const has = (q: string, ...parts: (string | undefined)[]) => !q || parts.join(' ').toLowerCase().includes(q);

/** Secciones comerciales del panel: resumen, clientes, formularios, CRM, agenda, operaciones, equipo, reportes e historial. */
export const CrmSection: React.FC<Props> = ({ view, properties, query, onNavigate, onNewProperty, onEditAgent }) => {
  const s = useCrm();
  const q = query.trim().toLowerCase();
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [toastText, setToastText] = useState('');
  const timer = useRef<number>();
  const toast = useCallback((t: string) => {
    setToastText(t); window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToastText(''), 2600);
  }, []);
  const close = useCallback(() => setDrawer(null), []);
  // Estado de cada sección (vive acá para no perderse cuando cambian los datos)
  const [cliTipo, setCliTipo] = useState('Todos');
  const [envTab, setEnvTab] = useState('Todos');
  const [sim, setSim] = useState<FormName>('Tasación');
  const [over, setOver] = useState<Etapa | null>(null);
  const P = (id: string) => properties.find(p => p.id === id);
  const code = (id: string) => propertyCode(id, properties);

  const body = (() => {
    switch (view) {
      case 'resumen': return Resumen();
      case 'clientes': return Clientes();
      case 'formularios': return Formularios();
      case 'crm': return Pipeline();
      case 'agenda': return Agenda();
      case 'operaciones': return Operaciones();
      case 'equipo': return Equipo();
      case 'reportes': return Reportes();
      case 'trazabilidad': return Trazabilidad();
    }
  })();

  // ---------- Resumen ----------
  function Resumen() {
    const act = properties.filter(p => p.status === 'available');
    const open = s.leads.filter(l => l.stage !== 'Cerrada');
    const vis = s.leads.filter(l => l.date && (dayDiff(l.date) ?? -1) >= 0).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const cartera = act.filter(p => p.operation === 'Sale' && p.currency === 'USD').reduce((a, p) => a + p.price, 0);
    const unread = s.envios.filter(e => e.estado === 'Sin leer');
    const sin = s.leads.filter(l => !l.agent && l.stage !== 'Cerrada');
    const com = s.ops.filter(o => o.cur === 'USD').reduce((a, o) => a + o.comision, 0);
    const hour = new Date().getHours();
    return (
      <>
        <SectionHead title={`${hour < 13 ? 'Buen día' : hour < 20 ? 'Buenas tardes' : 'Buenas noches'}, el negocio está en movimiento`}
          subtitle={`${open.length} consultas abiertas, ${unread.length} formularios sin leer y ${vis.length} visitas por delante.`}>
          <button className={btnPrimary} onClick={onNewProperty}><Plus className="w-4 h-4" />Nueva publicación</button>
        </SectionHead>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Kpi hero label="Cartera en venta" value={money(cartera, 'USD')} hint={`${act.filter(p => p.operation === 'Sale').length} propiedades activas`} />
          <Kpi label="Clientes en base" value={s.clientes.length} hint={`${s.clientes.filter(c => c.estado === 'Activo' || c.estado === 'En negociación').length} activos`} />
          <Kpi label="Formularios sin leer" value={unread.length} hint={`${s.envios.filter(e => e.fecha === today()).length} recibidos hoy`} />
          <Kpi label="Comisiones del período" value={money(com, 'USD')} hint={`${s.ops.length} operaciones registradas`} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-4 mt-4">
          <div className={`${card} p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div><h3 className="font-bold text-gray-900 dark:text-white">Formularios recibidos desde el sitio</h3><p className={`text-sm ${muted}`}>Últimos 14 días</p></div>
              <button className={btnSm} onClick={() => onNavigate('formularios')}>Ver bandeja</button>
            </div>
            {Spark()}
          </div>
          <div className={`${card} p-5`}>
            <h3 className="font-bold text-gray-900 dark:text-white">Embudo comercial</h3>
            <p className={`text-sm mb-4 ${muted}`}>De la consulta al cierre</p>
            <Bars data={STAGES.map(st => [st === 'Visita' ? 'Visita agendada' : st, s.leads.filter(l => l.stage === st).length] as [string, number])} />
            <p className={`text-xs mt-4 ${muted}`}>Tasa de cierre: {s.leads.length ? Math.round(s.leads.filter(l => l.stage === 'Cerrada').length / s.leads.length * 100) : 0}% de las consultas.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-4">
          <div className={`${card} p-5`}>
            <h3 className="font-bold text-gray-900 dark:text-white">Atendé primero</h3>
            <p className={`text-sm mb-2 ${muted}`}>Formularios sin leer y consultas sin responsable</p>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {unread.slice(0, 4).map(e => (
                <Row key={e.id} left={<Avatar name={e.nombre} />} title={e.nombre} sub={`${e.form} · ${dayLabel(e.fecha)}`}
                  action={<button className={btnSm} onClick={() => setDrawer({ kind: 'envio', id: e.id })}>Abrir</button>} />
              ))}
              {sin.slice(0, 3).map(l => (
                <Row key={l.id} left={<Avatar name={l.name} />} title={l.name} sub={`${P(l.prop)?.title || ''} · ${l.orig}`}
                  action={<button className={btnSm} onClick={() => setDrawer({ kind: 'lead', id: l.id })}>Asignar</button>} />
              ))}
              {!unread.length && !sin.length && <Empty>Todo al día.</Empty>}
            </div>
          </div>
          <div className={`${card} p-5`}>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div><h3 className="font-bold text-gray-900 dark:text-white">Próximas visitas</h3><p className={`text-sm ${muted}`}>Agenda del equipo</p></div>
              <button className={btnSm} onClick={() => onNavigate('agenda')}>Agenda</button>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {vis.slice(0, 4).map(l => (
                <Row key={l.id} left={<span className="w-14 text-lg font-black tabular-nums text-blue-900 dark:text-accent-400">{l.time || '--'}</span>}
                  title={`${dayLabel(l.date)} · ${code(l.prop)}`} sub={`${l.name} con ${agentById(l.agent)?.name || 'sin asignar'}`}
                  action={<button className={btnSm} onClick={() => setDrawer({ kind: 'lead', id: l.id })}>Abrir</button>} />
              ))}
              {!vis.length && <Empty>Sin visitas agendadas.</Empty>}
            </div>
          </div>
        </div>
      </>
    );
  }

  function Spark() {
    const d = Array.from({ length: 14 }, (_, i) => s.envios.filter(e => e.fecha === dayAdd(i - 13)).length);
    const W = 640, H = 220, pl = 28, pb = 26, pr = 24, mx = Math.max(...d, 3) + 1;
    const x = (i: number) => pl + i * (W - pl - pr) / 13;
    const y = (v: number) => 10 + (H - pb - 10) * (1 - v / mx);
    const pts = d.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    const step = mx > 8 ? 2 : 1;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-56" role="img" aria-label="Formularios por día">
        <defs><linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#06b6d4" stopOpacity=".35" /><stop offset="1" stopColor="#06b6d4" stopOpacity="0" /></linearGradient></defs>
        {Array.from({ length: Math.floor(mx / step) + 1 }, (_, k) => k * step).map(v => (
          <g key={v}><line x1={pl} x2={W - pr + 10} y1={y(v)} y2={y(v)} className="stroke-gray-100 dark:stroke-gray-800" />
            <text x={pl - 8} y={y(v) + 4} textAnchor="end" fontSize="11" className="fill-gray-400">{v}</text></g>
        ))}
        <polygon points={`${pl},${y(0)} ${pts} ${x(13)},${y(0)}`} fill="url(#spark-fill)" />
        <polyline points={pts} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-blue-800 dark:stroke-accent-400" />
        {d.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r={i === 13 ? 5 : 3} className="fill-blue-800 dark:fill-accent-400"><title>{v} formularios</title></circle>
            {(i % 2 === 1 || i === 13) && <text x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" className="fill-gray-400">{dayAdd(i - 13).slice(8)}/{+dayAdd(i - 13).slice(5, 7)}</text>}
          </g>
        ))}
      </svg>
    );
  }

  // ---------- Clientes ----------
  function Clientes() {
    const list = s.clientes.filter(c => (cliTipo === 'Todos' || c.tipo === cliTipo) && has(q, c.nombre, c.email, c.tel, c.zona)).sort((a, b) => b.alta.localeCompare(a.alta));
    const copyCsv = async () => {
      const cols = ['nombre', 'email', 'tel', 'tipo', 'estado', 'origen', 'op', 'zona', 'presupuesto', 'cur', 'alta'] as const;
      const csv = [cols.join(','), ...s.clientes.map(c => cols.map(k => `"${String(c[k] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
      try { await navigator.clipboard.writeText(csv); toast('Clientes copiados como CSV'); } catch { toast('No se pudo copiar'); }
    };
    return (
      <>
        <SectionHead title="Clientes" subtitle="Compradores, inquilinos, propietarios e inversores con su búsqueda y su historial.">
          <button className={btn} onClick={copyCsv}><Copy className="w-4 h-4" />Copiar como CSV</button>
          <button className={btnPrimary} onClick={() => setDrawer({ kind: 'cliente', id: 'new' })}><Plus className="w-4 h-4" />Nuevo cliente</button>
        </SectionHead>
        <Tabs value={cliTipo} onChange={setCliTipo} items={['Todos', ...CLIENTE_TIPOS].map(t => ({ id: t, label: t, count: t === 'Todos' ? s.clientes.length : s.clientes.filter(c => c.tipo === t).length }))} />
        <div className={`${card} overflow-x-auto`}>
          {list.length ? (
            <table className="w-full text-sm min-w-[820px]">
              <thead><tr className={`text-left text-xs ${muted}`}>{['Cliente', 'Tipo', 'Busca', 'Presupuesto', 'Agente', 'Estado', 'Coincidencias'].map(h => <th key={h} className="px-4 py-3 font-bold border-b border-gray-100 dark:border-gray-800">{h}</th>)}</tr></thead>
              <tbody>
                {list.map(c => (
                  <tr key={c.id} onClick={() => setDrawer({ kind: 'cliente', id: c.id })} className="cursor-pointer border-b border-gray-50 hover:bg-gray-50 dark:border-gray-800/60 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3"><b className="block text-gray-900 dark:text-white">{c.nombre}</b><small className={muted}>{c.email}</small></td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{c.tipo}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{[c.op, c.busca && TYPE_LABEL[c.busca], c.zona].filter(Boolean).join(' · ') || '—'}</td>
                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap text-gray-900 dark:text-gray-100">{c.presupuesto ? money(c.presupuesto, c.cur) : '—'}</td>
                    <td className="px-4 py-3"><span className="inline-flex items-center gap-2"><Avatar agentId={c.agente || undefined} name={c.agente ? undefined : '?'} /><span className="text-gray-700 dark:text-gray-200">{agentById(c.agente)?.name || 'Sin asignar'}</span></span></td>
                    <td className="px-4 py-3"><Pill>{c.estado}</Pill></td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold text-gray-900 dark:text-white">{c.tipo === 'Propietario' ? '—' : matchProperties(c, properties).length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <Empty>No hay clientes con ese filtro.</Empty>}
        </div>
      </>
    );
  }

  // ---------- Formularios ----------
  function Formularios() {
    const forms = Object.keys(FORMS) as FormName[];
    const list = s.envios.filter(e => (envTab === 'Todos' || e.form === envTab || (envTab === 'Sin leer' && e.estado === 'Sin leer')) && has(q, e.nombre, e.email, e.mensaje)).sort((a, b) => b.ts - a.ts);
    const submit = (ev: React.FormEvent<HTMLFormElement>) => {
      ev.preventDefault();
      const fd = new FormData(ev.currentTarget); const g = (k: string) => String(fd.get(k) ?? '').trim();
      const extra: Record<string, string> = {};
      FORMS[sim].forEach(k => { extra[k] = g(k); });
      crm.submitForm({ form: sim, nombre: g('nombre'), email: g('email'), tel: g('tel'), pagina: sim === 'Contacto de propiedad' ? `/propiedad/${extra.prop}` : '/contacto', ...extra });
      ev.currentTarget.reset();
      toast('Formulario enviado: ya está en la bandeja');
    };
    return (
      <>
        <SectionHead title="Formularios web" subtitle="Todo lo que llega desde el sitio: contacto por propiedad, tasaciones, captación de propiedades, búsquedas y newsletter." />
        <Tabs value={envTab} onChange={setEnvTab} items={['Todos', 'Sin leer', ...forms].map(t => ({ id: t, label: t, count: t === 'Todos' ? s.envios.length : t === 'Sin leer' ? s.envios.filter(e => e.estado === 'Sin leer').length : s.envios.filter(e => e.form === t).length }))} />
        <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-4 items-start">
          <div className={`${card} overflow-x-auto`}>
            {list.length ? (
              <table className="w-full text-sm min-w-[560px]">
                <thead><tr className={`text-left text-xs ${muted}`}>{['Remitente', 'Formulario', 'Recibido', 'Estado'].map(h => <th key={h} className="px-4 py-3 font-bold border-b border-gray-100 dark:border-gray-800">{h}</th>)}</tr></thead>
                <tbody>
                  {list.map(e => (
                    <tr key={e.id} onClick={() => setDrawer({ kind: 'envio', id: e.id })} className={`cursor-pointer border-b border-gray-50 hover:bg-gray-50 dark:border-gray-800/60 dark:hover:bg-gray-800/50 ${e.estado === 'Sin leer' ? 'font-semibold' : ''}`}>
                      <td className="px-4 py-3"><b className="block text-gray-900 dark:text-white">{e.nombre}</b><small className={muted}>{e.email}</small></td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{e.form}{e.prop && <small className={`block ${muted}`}>{code(e.prop)}</small>}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-gray-700 dark:text-gray-200">{tsLabel(e.ts)}</td>
                      <td className="px-4 py-3"><Pill>{e.estado}</Pill></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <Empty>No hay envíos en esta bandeja.</Empty>}
          </div>
          <form onSubmit={submit} className={`${card} p-5 grid gap-3`}>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Probá un formulario del sitio</h3>
              <p className={`text-sm ${muted}`}>Completalo como un visitante y el envío aparece en la bandeja. También llegan los formularios reales de Contacto, de cada ficha y del newsletter.</p>
            </div>
            <label className={label}>Formulario<select className={input} value={sim} onChange={e => setSim(e.target.value as FormName)}>{forms.map(f => <option key={f}>{f}</option>)}</select></label>
            <label className={label}>Nombre<input className={input} name="nombre" required /></label>
            <label className={label}>Email<input className={input} name="email" type="email" required /></label>
            <label className={label}>Teléfono<input className={input} name="tel" type="tel" /></label>
            {FORMS[sim].map(k => (
              <label key={k} className={label}>{FIELD_LABELS[k]}
                {k === 'prop' ? <select className={input} name="prop">{properties.map(p => <option key={p.id} value={p.id}>{code(p.id)} · {p.title}</option>)}</select>
                  : k === 'tipo' ? <select className={input} name="tipo">{Object.values(TYPE_LABEL).map(t => <option key={t}>{t}</option>)}</select>
                    : k === 'op' ? <select className={input} name="op"><option>Venta</option><option>Alquiler</option></select>
                      : k === 'mensaje' ? <textarea className={`${input} min-h-[80px]`} name="mensaje" />
                        : <input className={input} name={k} type={['m2', 'presupuesto', 'precio'].includes(k) ? 'number' : 'text'} min={0} />}
              </label>
            ))}
            <button type="submit" className={btnPrimary}><Send className="w-4 h-4" />Enviar formulario</button>
          </form>
        </div>
      </>
    );
  }

  // ---------- CRM (tablero) ----------
  function Pipeline() {
    return (
      <>
        <SectionHead title="CRM de consultas" subtitle="Cada contacto con su responsable, su etapa y el próximo paso. Arrastrá las tarjetas para cambiar de etapa.">
          <button className={btnPrimary} onClick={() => setDrawer({ kind: 'lead', id: 'new' })}><Plus className="w-4 h-4" />Registrar consulta</button>
        </SectionHead>
        <div className="grid grid-flow-col auto-cols-[minmax(240px,1fr)] gap-3 overflow-x-auto pb-3">
          {STAGES.map(st => {
            const L = s.leads.filter(l => l.stage === st && has(q, l.name, P(l.prop)?.title));
            return (
              <section key={st}
                onDragOver={e => { e.preventDefault(); setOver(st); }} onDragLeave={() => setOver(null)}
                onDrop={e => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) { crm.moveLead(id, st); toast(`Consulta movida a ${st === 'Visita' ? 'Visita agendada' : st}`); } }}
                className={`flex flex-col gap-2 rounded-2xl p-2.5 min-h-[320px] transition-colors ${over === st ? 'bg-blue-50 ring-2 ring-blue-300 dark:bg-blue-950/60 dark:ring-accent-700' : 'bg-gray-100/80 dark:bg-gray-900/70'}`}>
                <h3 className="flex items-center justify-between px-1.5 pt-1 pb-1.5 text-sm font-bold text-gray-900 dark:text-white">
                  <span className="flex items-center gap-2"><Pill>{st}</Pill>{st === 'Visita' && <span className={muted}>agendada</span>}</span><span className={muted}>{L.length}</span>
                </h3>
                {L.map(l => (
                  <button key={l.id} type="button" draggable onDragStart={e => e.dataTransfer.setData('text/plain', l.id)} onClick={() => setDrawer({ kind: 'lead', id: l.id })}
                    className="text-left flex flex-col gap-1.5 rounded-xl border p-3 bg-white border-gray-200 hover:border-blue-300 hover:shadow-md transition-all cursor-grab active:cursor-grabbing dark:bg-gray-850 dark:border-gray-700 dark:hover:border-accent-700">
                    <span className="flex items-start justify-between gap-2"><b className="text-sm text-gray-900 dark:text-white">{l.name}</b><Pill tone="gray">{l.orig}</Pill></span>
                    <span className={`text-xs ${muted}`}>{code(l.prop)} · {P(l.prop)?.title}</span>
                    <span className="text-xs text-gray-700 dark:text-gray-300">→ {l.next}{l.date ? ` · ${dayLabel(l.date)} ${l.time}` : ''}</span>
                    <span className="flex items-center justify-between"><span className={`text-xs ${muted}`}>{dayLabel(l.created)}</span><Avatar agentId={l.agent || undefined} name={l.agent ? undefined : '?'} /></span>
                  </button>
                ))}
              </section>
            );
          })}
        </div>
      </>
    );
  }

  // ---------- Agenda ----------
  function Agenda() {
    const v = s.leads.filter(l => l.date && (dayDiff(l.date) ?? -9) >= -1).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const days: string[] = Array.from(new Set(v.map(l => l.date)));
    return (
      <>
        <SectionHead title="Agenda de visitas" subtitle="Visitas coordinadas desde el CRM, por día y agente.">
          <button className={btn} onClick={() => onNavigate('crm')}>Agendar desde el CRM</button>
        </SectionHead>
        {days.length ? days.map(d => (
          <section key={d} className={`${card} p-5 mb-4`}>
            <h3 className="text-lg font-black text-gray-900 mb-1 capitalize dark:text-white">{dayLabel(d)}</h3>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {v.filter(l => l.date === d).map(l => (
                <Row key={l.id} left={<span className="w-14 text-lg font-black tabular-nums text-blue-900 dark:text-accent-400">{l.time || '--'}</span>}
                  title={P(l.prop)?.title || code(l.prop)} sub={`${l.name} · ${P(l.prop)?.location || ''} · ${l.next}`}
                  action={<><Avatar agentId={l.agent || undefined} name={l.agent ? undefined : '?'} /><button className={btnSm} onClick={() => setDrawer({ kind: 'lead', id: l.id })}>Abrir</button></>} />
              ))}
            </div>
          </section>
        )) : <div className={card}><Empty>No hay visitas agendadas.</Empty></div>}
      </>
    );
  }

  // ---------- Operaciones ----------
  function Operaciones() {
    const list = [...s.ops].sort((a, b) => b.fecha.localeCompare(a.fecha)).filter(o => has(q, P(o.prop)?.title, s.clientes.find(c => c.id === o.cliente)?.nombre));
    const sum = (c: 'USD' | 'ARS') => s.ops.filter(o => o.cur === c).reduce((a, o) => a + o.comision, 0);
    const venc = s.ops.filter(o => o.fin && (dayDiff(o.fin) ?? -1) >= 0 && (dayDiff(o.fin) ?? 999) <= 90);
    return (
      <>
        <SectionHead title="Operaciones" subtitle="Reservas, boletos, escrituras y contratos de alquiler, con su comisión.">
          <button className={btnPrimary} onClick={() => setDrawer({ kind: 'op', id: 'new' })}><Plus className="w-4 h-4" />Registrar operación</button>
        </SectionHead>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
          <Kpi hero label="Comisiones en USD" value={money(sum('USD'), 'USD')} hint="ventas del período" />
          <Kpi label="Comisiones en pesos" value={money(sum('ARS'), 'ARS')} hint="alquileres del período" />
          <Kpi label="En curso" value={s.ops.filter(o => o.estado === 'Reserva' || o.estado === 'Boleto').length} hint="reservas y boletos" />
          <Kpi label="Contratos por vencer" value={venc.length} hint="en los próximos 90 días" />
        </div>
        <div className={`${card} overflow-x-auto`}>
          {list.length ? (
            <table className="w-full text-sm min-w-[820px]">
              <thead><tr className={`text-left text-xs ${muted}`}>{['Propiedad', 'Cliente', 'Tipo', 'Monto', 'Comisión', 'Estado', 'Fecha'].map(h => <th key={h} className="px-4 py-3 font-bold border-b border-gray-100 dark:border-gray-800">{h}</th>)}</tr></thead>
              <tbody>
                {list.map(o => (
                  <tr key={o.id} onClick={() => setDrawer({ kind: 'op', id: o.id })} className="cursor-pointer border-b border-gray-50 hover:bg-gray-50 dark:border-gray-800/60 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3"><b className="block text-gray-900 dark:text-white">{code(o.prop)}</b><small className={muted}>{P(o.prop)?.title}</small></td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{s.clientes.find(c => c.id === o.cliente)?.nombre || '—'}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{o.tipo}{o.fin && <small className={`block ${muted}`}>vence {dayLabel(o.fin)}</small>}</td>
                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap text-gray-900 dark:text-gray-100">{money(o.monto, o.cur)}</td>
                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap font-bold text-gray-900 dark:text-white">{money(o.comision, o.cur)}</td>
                    <td className="px-4 py-3"><Pill>{o.estado}</Pill></td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-700 dark:text-gray-200">{dayLabel(o.fecha)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <Empty>Todavía no hay operaciones.</Empty>}
        </div>
      </>
    );
  }

  // ---------- Equipo ----------
  function Equipo() {
    return (
      <>
        <SectionHead title="Equipo" subtitle="Carga de trabajo y resultados de cada agente." />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {CRM_AGENTS.map(a => {
            const L = s.leads.filter(l => l.agent === a.id);
            const nextV = L.filter(l => l.date && (dayDiff(l.date) ?? -1) >= 0).sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time))[0];
            const stats: [number, string][] = [
              [properties.filter(p => agentIdByName(p.agent.name) === a.id).length, 'Propiedades'],
              [s.clientes.filter(c => c.agente === a.id).length, 'Clientes'],
              [s.ops.filter(o => o.agente === a.id).length, 'Operaciones'],
            ];
            return (
              <div key={a.id} className={`${card} p-5 flex flex-col gap-4`}>
                <div className="flex items-center gap-3">
                  <Avatar agentId={a.id} size="lg" />
                  <div><h3 className="font-bold text-gray-900 dark:text-white">{a.name}</h3><span className={`text-sm ${muted}`}>{a.role}</span></div>
                </div>
                <div className="grid grid-cols-3 text-center rounded-xl bg-gray-50 py-3 dark:bg-gray-950">
                  {stats.map(([n, t]) => <div key={t}><b className="block text-xl font-black text-gray-900 dark:text-white">{n}</b><span className={`text-xs ${muted}`}>{t}</span></div>)}
                </div>
                <span className={`text-sm ${muted}`}>{L.filter(l => l.stage !== 'Cerrada').length} consultas abiertas · próxima visita: {nextV ? `${dayLabel(nextV.date)} ${nextV.time}` : 'sin agenda'}</span>
                {onEditAgent && <button className={btnSm} onClick={() => onEditAgent(a.id)}>Editar perfil</button>}
              </div>
            );
          })}
        </div>
      </>
    );
  }

  // ---------- Reportes ----------
  function Reportes() {
    const cnt = <T,>(arr: T[], k: keyof T): [string, number][] => {
      const m: Record<string, number> = {};
      arr.forEach(x => { const v = String(x[k] || 'Sin dato'); m[v] = (m[v] || 0) + 1; });
      return Object.entries(m).sort((a, b) => b[1] - a[1]);
    };
    const conv = s.envios.length ? Math.round(s.envios.filter(e => e.estado === 'Convertido').length / s.envios.length * 100) : 0;
    const views = (Object.values(s.views) as number[]).reduce((a, b) => a + b, 0);
    const interest: [string, number][] = Object.entries(TYPE_LABEL).map(([k, v]) => [v, s.leads.filter(l => P(l.prop)?.type === k).length] as [string, number]).sort((a, b) => b[1] - a[1]);
    return (
      <>
        <SectionHead title={`De cada 10 formularios, ${Math.round(conv / 10)} se convierten en cliente`} subtitle="Origen de clientes y consultas, formularios del sitio e interés por tipo de inmueble." />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Kpi label="Formulario → cliente" value={`${conv}%`} hint={`${s.envios.length} envíos en la base`} />
          <Kpi label="Consulta → visita" value={`${s.leads.length ? Math.round(s.leads.filter(l => ['Visita', 'Negociación', 'Cerrada'].includes(l.stage)).length / s.leads.length * 100) : 0}%`} hint={`${s.leads.length} consultas`} />
          <Kpi label="Visitas a fichas" value={views.toLocaleString('es-AR')} hint="acumuladas" />
          <Kpi label="Propietarios captados" value={s.clientes.filter(c => c.tipo === 'Propietario').length} hint="por tasación y captación" />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-4">
          <div className={`${card} p-5`}><h3 className="font-bold mb-4 text-gray-900 dark:text-white">Envíos por formulario</h3><Bars data={cnt(s.envios, 'form')} /></div>
          <div className={`${card} p-5`}><h3 className="font-bold mb-4 text-gray-900 dark:text-white">Clientes por origen</h3><Bars data={cnt(s.clientes, 'origen')} color="bg-gray-700 dark:bg-gray-400" /></div>
          <div className={`${card} p-5`}><h3 className="font-bold mb-4 text-gray-900 dark:text-white">Clientes por tipo</h3><Bars data={cnt(s.clientes, 'tipo')} /></div>
          <div className={`${card} p-5`}><h3 className="font-bold mb-4 text-gray-900 dark:text-white">Consultas por tipo de inmueble</h3><Bars data={interest} color="bg-gray-700 dark:bg-gray-400" /></div>
        </div>
      </>
    );
  }

  // ---------- Trazabilidad ----------
  function Trazabilidad() {
    const list = s.log.filter(e => has(q, e.w, e.r, e.by)).sort((a, b) => b.ts - a.ts);
    return (
      <>
        <SectionHead title="Trazabilidad" subtitle="Quién cambió qué y cuándo, en publicaciones, clientes, formularios y operaciones.">
          <button className={btn} onClick={() => { crm.reset(); toast('Demo reiniciada con los datos de ejemplo'); }}><RotateCcw className="w-4 h-4" />Reiniciar datos de la demo</button>
        </SectionHead>
        <div className={`${card} p-5`}>
          <ol className="relative border-l-2 border-gray-100 ml-2 dark:border-gray-800">
            {list.map(e => (
              <li key={e.id} className="ml-5 pb-5 last:pb-0">
                <span className="absolute -left-[7px] mt-1.5 w-3 h-3 rounded-full bg-accent-500 ring-4 ring-white dark:ring-gray-900" />
                <b className="block text-gray-900 dark:text-white">{e.w}</b>
                <span className="block text-sm text-gray-700 dark:text-gray-200">{e.r}</span>
                <span className={`text-xs ${muted}`}>{e.by} · {tsLabel(e.ts)}</span>
              </li>
            ))}
          </ol>
          {!list.length && <Empty>Sin movimientos.</Empty>}
        </div>
      </>
    );
  }

  return (
    <div className="animate-fade-in">
      {body}
      <p className={`mt-8 text-xs ${muted}`}>
        Demo: los clientes, formularios y operaciones son ficticios y se guardan solo en este navegador. No se envía ningún mensaje real.
      </p>
      <Drawer open={!!drawer} onClose={close}>
        {drawer && <CrmDrawerContent drawer={drawer} properties={properties} open={setDrawer} close={close} toast={toast} />}
      </Drawer>
      <Toast text={toastText} />
    </div>
  );
};

const Row: React.FC<{ left: React.ReactNode; title: React.ReactNode; sub: React.ReactNode; action?: React.ReactNode }> = ({ left, title, sub, action }) => (
  <div className="flex items-center gap-3 py-3">
    {left}
    <div className="flex-1 min-w-0"><b className="block truncate text-gray-900 dark:text-white">{title}</b><span className={`block truncate text-sm ${muted}`}>{sub}</span></div>
    {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
  </div>
);

/** Estrella para destacar una propiedad en la portada (usada en el inventario). */
export const FeaturedStar: React.FC<{ propId: string }> = ({ propId }) => {
  const s = useCrm();
  const on = s.featured.includes(propId);
  return (
    <button type="button" onClick={e => { e.stopPropagation(); crm.toggleFeatured(propId); }} title={on ? 'Quitar de la portada' : 'Destacar en la portada'}
      aria-label={on ? 'Quitar de la portada' : 'Destacar en la portada'} className="p-1 text-amber-500 hover:scale-110 transition-transform">
      <Star className={`w-5 h-5 ${on ? 'fill-current' : ''}`} />
    </button>
  );
};

/** Vistas y consultas por propiedad, para mostrar en el inventario. */
export const usePropertyStats = () => {
  const s = useCrm();
  return useMemo(() => ({
    views: (id: string) => s.views[id] || 0,
    leads: (id: string) => s.leads.filter(l => l.prop === id).length,
  }), [s]);
};

export const useUnreadCounts = () => {
  const s = useCrm();
  return { formularios: s.envios.filter(e => e.estado === 'Sin leer').length, crm: s.leads.filter(l => l.stage === 'Nueva').length };
};

