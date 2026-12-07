import React, { useState } from 'react';
import { Property } from '../../types';
import {
  crm, useCrm, Cliente, Lead, Op, CLIENTE_TIPOS, CLIENTE_ESTADOS, ORIGENES, STAGES, OP_ESTADOS, CRM_AGENTS,
  TYPE_LABEL, FORMS, FIELD_LABELS, matchProperties, money, dayLabel, tsLabel, today, newId, propertyCode,
} from '../../services/crmStore';
import { DrawerHead, Pill, MiniList, MiniRow, btn, btnPrimary, input, label, muted } from './CrmUi';

export type DrawerState =
  | { kind: 'cliente'; id: string }
  | { kind: 'lead'; id: string; cliente?: string }
  | { kind: 'op'; id: string; lead?: string }
  | { kind: 'envio'; id: string }
  | null;

interface Props {
  drawer: NonNullable<DrawerState>;
  properties: Property[];
  open: (d: DrawerState) => void;
  close: () => void;
  toast: (t: string) => void;
}

const Opts: React.FC<{ items: readonly string[]; empty?: string }> = ({ items, empty }) => (
  <>{empty !== undefined && <option value="">{empty}</option>}{items.map(o => <option key={o} value={o}>{o}</option>)}</>
);
const AgentOpts: React.FC<{ none?: boolean }> = ({ none }) => (
  <>{none && <option value="">Sin asignar</option>}{CRM_AGENTS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</>
);
const PropOpts: React.FC<{ properties: Property[] }> = ({ properties }) => (
  <>{properties.map(p => <option key={p.id} value={p.id}>{propertyCode(p.id, properties)} · {p.title}</option>)}</>
);
const ClienteOpts: React.FC<{ clientes: Cliente[] }> = ({ clientes }) => (
  <><option value="">Sin vincular</option>{[...clientes].sort((a, b) => a.nombre.localeCompare(b.nombre)).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</>
);

// ---------- Cliente ----------
const ClienteDrawer: React.FC<Props & { id: string }> = ({ id, properties, open, close, toast }) => {
  const s = useCrm();
  const isNew = id === 'new';
  const base: Cliente = isNew
    ? { id: newId('c'), nombre: '', email: '', tel: '', tipo: 'Comprador', estado: 'Activo', origen: 'Oficina', agente: '', op: 'Venta', busca: '', zona: '', presupuesto: '', cur: 'USD', dorm: '', notas: '', alta: today() }
    : s.clientes.find(c => c.id === id)!;
  const [c, setC] = useState<Cliente>(base);
  if (!base) return null;
  const set = (k: keyof Cliente, v: any) => setC(prev => ({ ...prev, [k]: v }));
  const leads = s.leads.filter(l => l.cliente === c.id);
  const envios = s.envios.filter(e => e.cliente === c.id);
  const ops = s.ops.filter(o => o.cliente === c.id);
  const matches = c.tipo === 'Propietario' ? [] : matchProperties(c, properties);
  const P = (pid: string) => properties.find(p => p.id === pid);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    crm.saveCliente(c);
    toast(isNew ? 'Cliente creado' : 'Cliente guardado');
    if (isNew) open({ kind: 'cliente', id: c.id });
  };

  return (
    <>
      <DrawerHead onClose={close} title={isNew ? 'Nuevo cliente' : c.nombre}
        subtitle={isNew ? 'Cargá sus datos y lo que busca.' : `Cliente desde ${dayLabel(base.alta)} · ${base.origen}`}
        badge={!isNew && <Pill>{base.estado}</Pill>} />
      <form onSubmit={submit} className="grid grid-cols-2 gap-3">
        <label className={`${label} col-span-2`}>Nombre y apellido<input className={input} required value={c.nombre} onChange={e => set('nombre', e.target.value)} /></label>
        <label className={label}>Email<input className={input} type="email" value={c.email} onChange={e => set('email', e.target.value)} /></label>
        <label className={label}>Teléfono<input className={input} value={c.tel} onChange={e => set('tel', e.target.value)} /></label>
        <label className={label}>Tipo<select className={input} value={c.tipo} onChange={e => set('tipo', e.target.value)}><Opts items={CLIENTE_TIPOS} /></select></label>
        <label className={label}>Estado<select className={input} value={c.estado} onChange={e => set('estado', e.target.value)}><Opts items={CLIENTE_ESTADOS} /></select></label>
        <label className={label}>Origen<select className={input} value={c.origen} onChange={e => set('origen', e.target.value)}><Opts items={ORIGENES} /></select></label>
        <label className={label}>Agente<select className={input} value={c.agente} onChange={e => set('agente', e.target.value)}><AgentOpts none /></select></label>
        {c.tipo !== 'Propietario' && <>
          <label className={label}>Operación buscada<select className={input} value={c.op} onChange={e => set('op', e.target.value)}><Opts items={['Venta', 'Alquiler']} empty="Cualquiera" /></select></label>
          <label className={label}>Tipo de inmueble<select className={input} value={c.busca} onChange={e => set('busca', e.target.value)}><option value="">Cualquiera</option>{Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className={label}>Zona<input className={input} value={c.zona} onChange={e => set('zona', e.target.value)} placeholder="Ej: Plottier" /></label>
          <label className={label}>Dormitorios mín.<input className={input} type="number" min={0} value={c.dorm} onChange={e => set('dorm', e.target.value === '' ? '' : +e.target.value)} /></label>
          <label className={label}>Presupuesto<input className={input} type="number" min={0} value={c.presupuesto} onChange={e => set('presupuesto', e.target.value === '' ? '' : +e.target.value)} /></label>
          <label className={label}>Moneda<select className={input} value={c.cur} onChange={e => set('cur', e.target.value)}><Opts items={['USD', 'ARS']} /></select></label>
        </>}
        <label className={`${label} col-span-2`}>Notas<textarea className={`${input} min-h-[80px]`} value={c.notas} onChange={e => set('notas', e.target.value)} /></label>
        <button type="submit" className={`${btnPrimary} col-span-2`}>{isNew ? 'Crear cliente' : 'Guardar cliente'}</button>
        {!isNew && <button type="button" className={`${btn} col-span-2`} onClick={() => open({ kind: 'lead', id: 'new', cliente: c.id })}>Registrar consulta para este cliente</button>}
      </form>
      {!isNew && <>
        {matches.length > 0 && (
          <MiniList title={`Propiedades que coinciden (${matches.length})`}>
            {matches.slice(0, 6).map(p => <MiniRow key={p.id}><span className="truncate">{propertyCode(p.id, properties)} · {p.title}</span><b className="whitespace-nowrap">{money(p.price, p.currency)}</b></MiniRow>)}
          </MiniList>
        )}
        <MiniList title={`Consultas (${leads.length})`}>
          {leads.length ? leads.map(l => (
            <button key={l.id} type="button" onClick={() => open({ kind: 'lead', id: l.id })} className="text-left">
              <MiniRow><span className="truncate">{propertyCode(l.prop, properties)} · {l.next}</span><Pill>{l.stage}</Pill></MiniRow>
            </button>
          )) : <MiniRow><span>Sin consultas</span></MiniRow>}
        </MiniList>
        <MiniList title={`Formularios enviados (${envios.length})`}>
          {envios.length ? envios.map(e => <MiniRow key={e.id}><span>{e.form}</span><span className={muted}>{dayLabel(e.fecha)}</span></MiniRow>) : <MiniRow><span>Ninguno</span></MiniRow>}
        </MiniList>
        {ops.length > 0 && (
          <MiniList title="Operaciones">
            {ops.map(o => <MiniRow key={o.id}><span>{propertyCode(o.prop, properties)} · {o.tipo} · {P(o.prop)?.location}</span><b>{money(o.monto, o.cur)}</b></MiniRow>)}
          </MiniList>
        )}
      </>}
    </>
  );
};

// ---------- Consulta (lead) ----------
const LeadDrawer: React.FC<Props & { id: string; cliente?: string }> = ({ id, cliente, properties, open, close, toast }) => {
  const s = useCrm();
  const isNew = id === 'new';
  const c0 = cliente ? s.clientes.find(c => c.id === cliente) : undefined;
  const base: Lead | undefined = isNew
    ? { id: newId('l'), name: c0?.nombre || '', cliente: cliente || '', prop: (c0 && matchProperties(c0, properties)[0]?.id) || properties[0]?.id || '', orig: c0?.origen || 'Oficina', stage: 'Nueva', agent: c0?.agente || '', next: 'Primer contacto', date: '', time: '', msg: '', created: today() }
    : s.leads.find(l => l.id === id);
  const [l, setL] = useState<Lead | undefined>(base);
  if (!l || !base) return null;
  const set = (k: keyof Lead, v: string) => setL(prev => prev && ({ ...prev, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    crm.saveLead({ ...l, stage: l.date && l.stage === 'Nueva' ? 'Visita' : l.stage });
    toast(isNew ? 'Consulta registrada' : 'Seguimiento guardado');
    close();
  };

  return (
    <>
      <DrawerHead onClose={close} badge={<Pill>{base.stage}</Pill>}
        title={isNew ? 'Registrar consulta' : base.name}
        subtitle={isNew ? 'Un contacto interesado en una propiedad.' : `${base.orig} · recibida ${dayLabel(base.created)}`} />
      {!isNew && base.msg && <div className="mb-4 rounded-xl bg-gray-50 px-4 py-3 text-sm italic text-gray-700 dark:bg-gray-950 dark:text-gray-200">“{base.msg}”</div>}
      <form onSubmit={submit} className="grid grid-cols-2 gap-3">
        {isNew && <>
          <label className={`${label} col-span-2`}>Nombre del contacto<input className={input} required value={l.name} onChange={e => set('name', e.target.value)} /></label>
          <label className={`${label} col-span-2`}>Mensaje<textarea className={`${input} min-h-[70px]`} value={l.msg} onChange={e => set('msg', e.target.value)} /></label>
          <label className={`${label} col-span-2`}>Canal de origen<select className={input} value={l.orig} onChange={e => set('orig', e.target.value)}><Opts items={ORIGENES} /></select></label>
        </>}
        <label className={`${label} col-span-2`}>Propiedad<select className={input} value={l.prop} onChange={e => set('prop', e.target.value)}><PropOpts properties={properties} /></select></label>
        <label className={`${label} col-span-2`}>Cliente vinculado<select className={input} value={l.cliente} onChange={e => set('cliente', e.target.value)}><ClienteOpts clientes={s.clientes} /></select></label>
        <label className={label}>Responsable<select className={input} value={l.agent} onChange={e => set('agent', e.target.value)}><AgentOpts none /></select></label>
        <label className={label}>Etapa<select className={input} value={l.stage} onChange={e => set('stage', e.target.value)}>{STAGES.map(st => <option key={st} value={st}>{st === 'Visita' ? 'Visita agendada' : st}</option>)}</select></label>
        <label className={`${label} col-span-2`}>Próximo paso<input className={input} value={l.next} onChange={e => set('next', e.target.value)} /></label>
        <label className={label}>Fecha de visita<input className={input} type="date" value={l.date} onChange={e => set('date', e.target.value)} /></label>
        <label className={label}>Hora<input className={input} type="time" value={l.time} onChange={e => set('time', e.target.value)} /></label>
        <button type="submit" className={`${btnPrimary} col-span-2`}>{isNew ? 'Registrar consulta' : 'Guardar seguimiento'}</button>
        {!isNew && <>
          {l.cliente && s.clientes.some(c => c.id === l.cliente) && <button type="button" className={`${btn} col-span-2`} onClick={() => open({ kind: 'cliente', id: l.cliente })}>Ver ficha del cliente</button>}
          <button type="button" className={`${btn} col-span-2`} onClick={() => open({ kind: 'op', id: 'new', lead: l.id })}>Registrar operación</button>
        </>}
      </form>
    </>
  );
};

// ---------- Operación ----------
const OpDrawer: React.FC<Props & { id: string; lead?: string }> = ({ id, lead, properties, close, toast }) => {
  const s = useCrm();
  const isNew = id === 'new';
  const l = lead ? s.leads.find(x => x.id === lead) : undefined;
  const pp = l ? properties.find(p => p.id === l.prop) : properties[0];
  const base: Op | undefined = isNew
    ? { id: newId('o'), prop: pp?.id || '', cliente: l?.cliente || '', tipo: pp?.operation === 'Rent' ? 'Alquiler' : 'Venta', estado: 'Reserva', monto: pp?.price || 0, cur: pp?.currency || 'USD', comision: Math.round((pp?.price || 0) * (pp?.operation === 'Rent' ? 1 : 0.03)), agente: l?.agent || CRM_AGENTS[0].id, fecha: today(), fin: '' }
    : s.ops.find(o => o.id === id);
  const [o, setO] = useState<Op | undefined>(base);
  if (!o) return null;
  const set = (k: keyof Op, v: any) => setO(prev => prev && ({ ...prev, [k]: v }));
  const onProp = (pid: string) => {
    const p = properties.find(x => x.id === pid);
    setO(prev => prev && ({ ...prev, prop: pid, tipo: p?.operation === 'Rent' ? 'Alquiler' : 'Venta', monto: p?.price || 0, cur: p?.currency || 'USD', comision: Math.round((p?.price || 0) * (p?.operation === 'Rent' ? 1 : 0.03)) }));
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    crm.saveOp(o);
    if (l && l.stage !== 'Cerrada' && ['Escritura', 'Contrato firmado'].includes(o.estado)) crm.moveLead(l.id, 'Cerrada');
    toast('Operación guardada');
    close();
  };
  return (
    <>
      <DrawerHead onClose={close} title={isNew ? 'Registrar operación' : `Operación ${propertyCode(o.prop, properties)}`} badge={!isNew && <Pill>{o.estado}</Pill>} />
      <form onSubmit={submit} className="grid grid-cols-2 gap-3">
        <label className={`${label} col-span-2`}>Propiedad<select className={input} value={o.prop} onChange={e => onProp(e.target.value)}><PropOpts properties={properties} /></select></label>
        <label className={`${label} col-span-2`}>Cliente<select className={input} value={o.cliente} onChange={e => set('cliente', e.target.value)}><ClienteOpts clientes={s.clientes} /></select></label>
        <label className={label}>Tipo<select className={input} value={o.tipo} onChange={e => set('tipo', e.target.value)}><Opts items={['Venta', 'Alquiler']} /></select></label>
        <label className={label}>Estado<select className={input} value={o.estado} onChange={e => set('estado', e.target.value)}><Opts items={OP_ESTADOS} /></select></label>
        <label className={label}>Monto{o.tipo === 'Alquiler' ? ' (mensual)' : ''}<input className={input} type="number" min={0} value={o.monto} onChange={e => set('monto', +e.target.value || 0)} /></label>
        <label className={label}>Moneda<select className={input} value={o.cur} onChange={e => set('cur', e.target.value)}><Opts items={['USD', 'ARS']} /></select></label>
        <label className={label}>Comisión<input className={input} type="number" min={0} value={o.comision} onChange={e => set('comision', +e.target.value || 0)} /></label>
        <label className={label}>Agente<select className={input} value={o.agente} onChange={e => set('agente', e.target.value)}><AgentOpts /></select></label>
        <label className={label}>Fecha<input className={input} type="date" value={o.fecha} onChange={e => set('fecha', e.target.value)} /></label>
        <label className={label}>Fin de contrato<input className={input} type="date" value={o.fin} onChange={e => set('fin', e.target.value)} /></label>
        <p className={`col-span-2 text-xs ${muted}`}>Sugerencia: 3% en ventas y un mes en alquileres. Al pasar a Escritura o Contrato firmado, la consulta vinculada se marca como cerrada.</p>
        <button type="submit" className={`${btnPrimary} col-span-2`}>{isNew ? 'Registrar operación' : 'Guardar operación'}</button>
      </form>
    </>
  );
};

// ---------- Formulario recibido ----------
const EnvioDrawer: React.FC<Props & { id: string }> = ({ id, properties, open, close, toast }) => {
  const s = useCrm();
  const e = s.envios.find(x => x.id === id);
  const [agente, setAgente] = useState(e?.form === 'Tasación' ? (CRM_AGENTS[4]?.id || CRM_AGENTS[0].id) : CRM_AGENTS[0].id);
  React.useEffect(() => { if (e?.estado === 'Sin leer') crm.markEnvio(e.id, 'Leído'); }, [e?.id]);
  if (!e) return null;
  const prop = properties.find(p => p.id === e.prop);
  const rows: [string, string | undefined][] = [
    ['Formulario', e.form], ['Recibido', e.ts ? tsLabel(e.ts) : dayLabel(e.fecha)], ['Email', e.email], ['Teléfono', e.tel],
    ...(FORMS[e.form] || []).filter(k => k !== 'mensaje').map(k => [FIELD_LABELS[k],
      k === 'prop' ? (prop ? `${propertyCode(prop.id, properties)} · ${prop.title}` : '') :
      (k === 'presupuesto' || k === 'precio') && (e as any)[k] && !isNaN(Number((e as any)[k])) ? Number((e as any)[k]).toLocaleString('es-AR') : (e as any)[k]] as [string, string]),
    ['Página de origen', e.pagina],
  ];
  const cliente = e.cliente ? s.clientes.find(c => c.id === e.cliente) : undefined;
  return (
    <>
      <DrawerHead onClose={close} title={e.nombre} badge={<Pill>{e.estado === 'Sin leer' ? 'Leído' : e.estado}</Pill>} />
      <dl className="grid grid-cols-[130px_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
        {rows.filter(r => r[1]).map(([k, v]) => (
          <React.Fragment key={k}><dt className={muted}>{k}</dt><dd className="text-gray-900 break-words dark:text-gray-100">{v}</dd></React.Fragment>
        ))}
      </dl>
      {e.mensaje && <div className="my-4 rounded-xl bg-gray-50 px-4 py-3 text-sm italic text-gray-700 dark:bg-gray-950 dark:text-gray-200">“{e.mensaje}”</div>}
      <div className="mt-5 grid gap-3">
        {cliente ? (
          <button type="button" className={btn} onClick={() => open({ kind: 'cliente', id: cliente.id })}>Ver cliente: {cliente.nombre}</button>
        ) : e.estado !== 'Descartado' ? (
          <>
            <label className={label}>Asignar a<select className={input} value={agente} onChange={ev => setAgente(ev.target.value)}><AgentOpts /></select></label>
            <button type="button" className={btnPrimary} onClick={() => { const cid = crm.convertEnvio(e.id, agente, properties); toast('Cliente creado'); if (cid) open({ kind: 'cliente', id: cid }); }}>
              Convertir en cliente{['Contacto de propiedad', 'Búsqueda personalizada'].includes(e.form) ? ' + consulta' : ''}
            </button>
            <button type="button" className={btn} onClick={() => { crm.markEnvio(e.id, 'Descartado'); toast('Envío descartado'); close(); }}>Descartar</button>
          </>
        ) : <p className={`text-sm ${muted}`}>Este envío fue descartado.</p>}
      </div>
    </>
  );
};

export const CrmDrawerContent: React.FC<Props> = (props) => {
  const d = props.drawer;
  const key = `${d.kind}-${d.id}`;
  if (d.kind === 'cliente') return <ClienteDrawer key={key} {...props} id={d.id} />;
  if (d.kind === 'lead') return <LeadDrawer key={key} {...props} id={d.id} cliente={d.cliente} />;
  if (d.kind === 'op') return <OpDrawer key={key} {...props} id={d.id} lead={d.lead} />;
  return <EnvioDrawer key={key} {...props} id={d.id} />;
};
