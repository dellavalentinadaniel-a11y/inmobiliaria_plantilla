// Secciones nuevas del editor de propiedades: publicación (estado, visibilidad y
// agente), etiquetas, requisitos y SEO (miniatura, atributos de fotos, meta título,
// meta descripción y slug), con vista previa del resultado en Google.
import React, { useMemo, useState } from 'react';
import {
  Camera, CheckCircle2, ClipboardList, Eye, EyeOff, Image as ImageIcon, Link2, Lock, Pencil, Plus, RefreshCw,
  Search, Sparkles, Tag, Trash2, UserRound, Wand2, X, Check, Globe,
} from 'lucide-react';
import { Property, PropertyRequirement, PropertySeo } from '../types';
import { BRAND } from '../config/brand';
import { useAgentProfiles } from '../services/agentProfiles';
import { catalog, DEFAULT_TAGS, RequirementOption, useCatalog } from '../services/propertyCatalog';
import {
  DESCRIPTION_MIN_FOR_META, META_DESC_MAX, META_DESC_MIN, META_TITLE_MAX, generateImageAttributes, generateMetaDescription,
  generateSlug, missingForImageAttributes, slugify, suggestMetaTitles,
} from '../utils/propertySeo';
import { btn, btnPrimary, btnSm, input, label, muted } from './crm/CrmUi';

export interface ListingExtras {
  status: Property['status'];
  published: boolean;
  /** Id del agente asignado, o '' si la publicación no tiene agente. */
  agentId: string;
  tags: string[];
  requirements: PropertyRequirement[];
  seo: PropertySeo;
  /** true cuando el agente escribió el slug a mano (deja de seguir al título). */
  slugTouched: boolean;
}

export const emptyExtras = (agentId: string): ListingExtras => ({
  status: 'available', published: true, agentId, tags: [], requirements: [], seo: {}, slugTouched: false,
});

/** Datos de la publicación que usan las herramientas SEO. */
export type ListingBasics = Pick<Property, 'title' | 'type' | 'operation' | 'location' | 'beds' | 'baths' | 'sqft' | 'description'> & {
  features: string[];
};

const section = 'rounded-3xl border border-gray-100 bg-white p-6 md:p-8 dark:bg-gray-900 dark:border-gray-800';
const h3 = 'flex items-center gap-2 text-lg font-black text-gray-900 dark:text-white';
const chipOn = 'border-blue-800 bg-blue-900 text-white dark:border-accent-400 dark:bg-accent-500 dark:text-blue-950';
const chipOff = 'border-gray-200 bg-white text-gray-700 hover:border-blue-700 hover:text-blue-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-accent-500 dark:hover:text-accent-300';

const SectionHead: React.FC<{ icon: React.ElementType; title: string; hint?: string }> = ({ icon: Icon, title, hint }) => (
  <div className="mb-5">
    <h3 className={h3}><Icon className="w-5 h-5 text-blue-800 dark:text-accent-400" />{title}</h3>
    {hint && <p className={`mt-1 text-sm ${muted}`}>{hint}</p>}
  </div>
);

const Counter: React.FC<{ value: number; min?: number; max: number }> = ({ value, min = 1, max }) => {
  const ok = value >= min && value <= max;
  const tone = value === 0 ? 'text-gray-500 dark:text-gray-400' : ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400';
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="mt-1.5 flex items-center gap-3">
      <div className="h-1.5 flex-1 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
        <div className={`h-full rounded-full transition-all ${value === 0 ? '' : ok ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs font-bold tabular-nums ${tone}`}>{value}/{max}</span>
    </div>
  );
};

const Locked: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-start gap-3 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-600 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-300">
    <Lock className="w-4 h-4 mt-0.5 shrink-0" /> <span>{children}</span>
  </div>
);

/** Recorta la miniatura a 1200 × 675 (16:9), el formato que Google y las redes muestran mejor. */
const resizeThumbnail = (file: File) => new Promise<string>((resolve, reject) => {
  const img = new Image();
  img.onload = () => {
    const W = 1200, H = 675;
    const scale = Math.max(W / img.width, H / img.height);
    const w = W / scale, h = H / scale;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    cv.getContext('2d')!.drawImage(img, (img.width - w) / 2, (img.height - h) / 2, w, h, 0, 0, W, H);
    URL.revokeObjectURL(img.src);
    resolve(cv.toDataURL('image/jpeg', 0.8));
  };
  img.onerror = reject;
  img.src = URL.createObjectURL(file);
});

// ---------------------------------------------------------------------------
// 1. Publicación: estado, visibilidad y agente
// ---------------------------------------------------------------------------
export const PublicationFields: React.FC<{
  operation: Property['operation'];
  value: ListingExtras;
  onChange: (patch: Partial<ListingExtras>) => void;
}> = ({ operation, value, onChange }) => {
  const agents = useAgentProfiles();
  const closed: Property['status'] = operation === 'Sale' ? 'sold' : 'rented';
  const statuses: [Property['status'], string][] = [['available', 'Disponible'], [closed, operation === 'Sale' ? 'Vendida' : 'Alquilada']];
  const current = value.status === 'available' ? 'available' : closed;
  const selected = agents.find((a) => a.id === value.agentId);

  return (
    <div className={section}>
      <SectionHead icon={Globe} title="Publicación" hint="Estado de la propiedad, si se ve en la web y quién la atiende." />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className={label}>
          Estado
          <div className="flex rounded-xl bg-gray-100 p-1 dark:bg-gray-950" role="radiogroup" aria-label="Estado de la propiedad">
            {statuses.map(([s, l]) => (
              <button key={s} type="button" role="radio" aria-checked={current === s} onClick={() => onChange({ status: s })}
                className={`flex-1 min-h-[38px] rounded-lg text-sm font-bold transition-colors ${current === s
                  ? s === 'available' ? 'bg-emerald-600 text-white' : 'bg-blue-900 text-white dark:bg-accent-500 dark:text-blue-950'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className={label}>
          Visibilidad en la web
          <button type="button" role="switch" aria-checked={value.published} onClick={() => onChange({ published: !value.published })}
            className={`flex min-h-[46px] items-center justify-between gap-3 rounded-xl border px-4 text-sm font-semibold transition-colors ${value.published
              ? 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950/60 dark:text-accent-300'
              : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'}`}>
            <span className="flex items-center gap-2">{value.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}{value.published ? 'Visible' : 'Oculta'}</span>
            <span className={`relative w-10 h-6 shrink-0 rounded-full transition-colors ${value.published ? 'bg-blue-800 dark:bg-accent-500' : 'bg-amber-400 dark:bg-amber-700'}`}>
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${value.published ? 'left-5' : 'left-1'}`} />
            </span>
          </button>
        </div>

        <label className={label}>
          <span>Agente asignado <span className="font-medium text-gray-500 dark:text-gray-400">(opcional)</span></span>
          <div className="flex items-center gap-2">
            {selected?.photo
              ? <img src={selected.photo} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
              : <span className="flex w-10 h-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"><UserRound className="w-5 h-5" /></span>}
            <select value={value.agentId} onChange={(e) => onChange({ agentId: e.target.value })} className={input}>
              <option value="">Sin agente (inmobiliaria)</option>
              {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
        </label>
      </div>
      {!value.published && (
        <p className="mt-4 text-sm text-amber-800 dark:text-amber-300">
          La publicación queda guardada en el panel, pero no aparece en el buscador, en los listados ni en Google.
        </p>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. Etiquetas
// ---------------------------------------------------------------------------
export const TagsField: React.FC<{ value: string[]; onChange: (tags: string[]) => void }> = ({ value, onChange }) => {
  const { tags } = useCatalog();
  const [draft, setDraft] = useState('');
  const toggle = (t: string) => onChange(value.includes(t) ? value.filter((x) => x !== t) : [...value, t]);
  const create = () => {
    const name = catalog.addTag(draft);
    if (name && !value.includes(name)) onChange([...value, name]);
    setDraft('');
  };
  const all = [...tags, ...value.filter((t) => !tags.includes(t))];

  return (
    <div className={section}>
      <SectionHead icon={Tag} title="Etiquetas" hint="Ayudan a clasificar la publicación. Las nuevas quedan disponibles para todo el equipo." />
      <div className="flex flex-wrap gap-2">
        {all.map((t) => {
          const on = value.includes(t);
          const custom = !DEFAULT_TAGS.includes(t);
          return (
            <span key={t} className={`inline-flex items-center rounded-full border text-sm font-bold transition-colors ${on ? chipOn : chipOff}`}>
              <button type="button" aria-pressed={on} onClick={() => toggle(t)} className="inline-flex items-center gap-1.5 min-h-[36px] pl-3.5 pr-3">
                {on ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}{t}
              </button>
              {custom && !on && (
                <button type="button" onClick={() => catalog.removeTag(t)} title={`Borrar la etiqueta "${t}"`} aria-label={`Borrar la etiqueta ${t}`}
                  className="mr-1.5 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-red-600 dark:hover:bg-gray-800">
                  <X className="w-3 h-3" />
                </button>
              )}
            </span>
          );
        })}
      </div>
      <div className="mt-4 flex gap-2">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); create(); } }}
          placeholder="Nueva etiqueta, p. ej. Dúplex, Apto crédito, Con cochera…" className={input} aria-label="Nueva etiqueta" />
        <button type="button" onClick={create} disabled={!draft.trim()} className={`${btnPrimary} disabled:opacity-40`}>
          <Plus className="w-4 h-4" /> Crear
        </button>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3. Requisitos
// ---------------------------------------------------------------------------
const FOR_LABEL: Record<RequirementOption['for'], string> = { Rent: 'Alquiler', Sale: 'Venta', both: 'Venta y alquiler' };

export const RequirementsField: React.FC<{
  operation: Property['operation'];
  value: PropertyRequirement[];
  onChange: (reqs: PropertyRequirement[]) => void;
}> = ({ operation, value, onChange }) => {
  const { requirements } = useCatalog();
  const [manage, setManage] = useState(false);
  const [draft, setDraft] = useState<RequirementOption>({ name: '', for: operation, hint: '' });
  const [editing, setEditing] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<RequirementOption>({ name: '', for: 'both' });

  const assigned = (name: string) => value.some((r) => r.name === name);
  const toggle = (opt: RequirementOption) =>
    onChange(assigned(opt.name) ? value.filter((r) => r.name !== opt.name) : [...value, { name: opt.name, detail: opt.hint || '' }]);
  const setDetail = (name: string, detail: string) => onChange(value.map((r) => (r.name === name ? { ...r, detail } : r)));

  const suggested = requirements.filter((r) => r.for === 'both' || r.for === operation);
  const others = requirements.filter((r) => !suggested.includes(r));

  const create = () => {
    const name = catalog.addRequirement({ ...draft, hint: draft.hint?.trim() || undefined });
    if (name && !assigned(name)) onChange([...value, { name, detail: draft.hint?.trim() || '' }]);
    setDraft({ name: '', for: operation, hint: '' });
  };
  const saveEdit = (old: string) => {
    catalog.updateRequirement(old, editDraft);
    if (assigned(old) && editDraft.name.trim()) onChange(value.map((r) => (r.name === old ? { ...r, name: editDraft.name.trim() } : r)));
    setEditing(null);
  };

  const chip = (opt: RequirementOption) => {
    const on = assigned(opt.name);
    return (
      <button key={opt.name} type="button" aria-pressed={on} onClick={() => toggle(opt)}
        className={`inline-flex items-center gap-1.5 min-h-[36px] rounded-full border px-3.5 text-sm font-bold transition-colors ${on ? chipOn : chipOff}`}>
        {on ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}{opt.name}
      </button>
    );
  };

  return (
    <div className={section}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHead icon={ClipboardList} title="Requisitos" hint={`Lo que se le pide al interesado para ${operation === 'Rent' ? 'alquilar' : 'comprar'}. Se muestran en la ficha.`} />
        <button type="button" onClick={() => setManage((m) => !m)} className={btnSm}>
          <Pencil className="w-3.5 h-3.5" /> {manage ? 'Listo' : 'Editar lista de requisitos'}
        </button>
      </div>

      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Sugeridos para {operation === 'Rent' ? 'alquiler' : 'venta'}</p>
      <div className="flex flex-wrap gap-2">{suggested.map(chip)}</div>
      {others.length > 0 && (
        <>
          <p className="mt-4 mb-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Otros</p>
          <div className="flex flex-wrap gap-2">{others.map(chip)}</div>
        </>
      )}

      {value.length > 0 && (
        <div className="mt-6 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Asignados a esta propiedad ({value.length})</p>
          {value.map((r) => (
            <div key={r.name} className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-2xl border border-blue-100 bg-blue-50/60 p-3 dark:border-blue-900 dark:bg-blue-950/40">
              <span className="flex items-center gap-2 sm:w-56 shrink-0 text-sm font-bold text-blue-950 dark:text-accent-200">
                <CheckCircle2 className="w-4 h-4 text-blue-800 dark:text-accent-400" />{r.name}
              </span>
              <input value={r.detail || ''} onChange={(e) => setDetail(r.name, e.target.value)} placeholder="Detalle (opcional): cantidad, plazo, condiciones…"
                className={input} aria-label={`Detalle de ${r.name}`} />
              <button type="button" onClick={() => onChange(value.filter((x) => x.name !== r.name))} className="self-end sm:self-auto rounded-lg p-2 text-gray-500 hover:bg-white hover:text-red-600 dark:hover:bg-gray-900" aria-label={`Quitar ${r.name}`}>
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-gray-200 p-4 dark:border-gray-700">
        <p className="mb-3 text-sm font-bold text-gray-800 dark:text-gray-100">Nuevo requisito</p>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_170px_1fr_auto] gap-2">
          <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Nombre, p. ej. Informe Veraz" className={input} aria-label="Nombre del requisito" />
          <select value={draft.for} onChange={(e) => setDraft({ ...draft, for: e.target.value as RequirementOption['for'] })} className={input} aria-label="Se pide en">
            <option value="Rent">Para alquiler</option>
            <option value="Sale">Para venta</option>
            <option value="both">Para ambos</option>
          </select>
          <input value={draft.hint || ''} onChange={(e) => setDraft({ ...draft, hint: e.target.value })} placeholder="Detalle por defecto (opcional)" className={input} aria-label="Detalle por defecto" />
          <button type="button" onClick={create} disabled={!draft.name.trim()} className={`${btnPrimary} disabled:opacity-40`}><Plus className="w-4 h-4" /> Crear y asignar</button>
        </div>
      </div>

      {manage && (
        <div className="mt-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Lista de requisitos del equipo</p>
          {requirements.map((r) => editing === r.name ? (
            <div key={r.name} className="grid grid-cols-1 md:grid-cols-[1fr_170px_1fr_auto] gap-2 rounded-2xl border border-blue-200 p-2 dark:border-blue-900">
              <input value={editDraft.name} onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })} className={input} aria-label="Nombre" />
              <select value={editDraft.for} onChange={(e) => setEditDraft({ ...editDraft, for: e.target.value as RequirementOption['for'] })} className={input} aria-label="Se pide en">
                <option value="Rent">Para alquiler</option><option value="Sale">Para venta</option><option value="both">Para ambos</option>
              </select>
              <input value={editDraft.hint || ''} onChange={(e) => setEditDraft({ ...editDraft, hint: e.target.value })} placeholder="Detalle por defecto" className={input} aria-label="Detalle por defecto" />
              <div className="flex gap-2">
                <button type="button" onClick={() => saveEdit(r.name)} className={btnPrimary}>Guardar</button>
                <button type="button" onClick={() => setEditing(null)} className={btn}>Cancelar</button>
              </div>
            </div>
          ) : (
            <div key={r.name} className="flex items-center gap-3 rounded-2xl border border-gray-100 px-4 py-2.5 dark:border-gray-800">
              <span className="flex-1 text-sm">
                <b className="text-gray-900 dark:text-gray-100">{r.name}</b>
                <span className={`ml-2 ${muted}`}>{FOR_LABEL[r.for]}{r.hint ? ` · ${r.hint}` : ''}</span>
              </span>
              <button type="button" onClick={() => { setEditing(r.name); setEditDraft({ ...r }); }} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-blue-900 dark:hover:bg-gray-800 dark:hover:text-accent-300" aria-label={`Editar ${r.name}`}><Pencil className="w-4 h-4" /></button>
              <button type="button" onClick={() => catalog.removeRequirement(r.name)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-red-600 dark:hover:bg-gray-800" aria-label={`Borrar ${r.name}`}><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. SEO y Google
// ---------------------------------------------------------------------------
export const SeoPanel: React.FC<{
  basics: ListingBasics;
  tags: string[];
  coverImage: string | null;
  galleryCount: number;
  takenSlugs: string[];
  value: ListingExtras;
  onChange: (patch: Partial<ListingExtras>) => void;
}> = ({ basics, tags, coverImage, galleryCount, takenSlugs, value, onChange }) => {
  const seo = value.seo;
  const setSeo = (patch: Partial<PropertySeo>) => onChange({ seo: { ...seo, ...patch } });
  const data = { ...basics, tags };
  const [thumbError, setThumbError] = useState('');

  const titles = useMemo(() => suggestMetaTitles(data), [basics.title, basics.type, basics.operation, basics.location, basics.beds, basics.sqft, tags.join()]);
  const missingImg = missingForImageAttributes(data, !!coverImage);
  const descReady = basics.description.trim().length >= DESCRIPTION_MIN_FOR_META;
  const autoSlug = generateSlug(data, takenSlugs);
  const slug = value.slugTouched ? seo.slug || '' : seo.slug || (basics.title.trim() && basics.location.trim() ? autoSlug : '');
  const slugTaken = !!slug && takenSlugs.includes(slug);
  const thumb = seo.thumbnail || coverImage || '';

  const metaTitle = seo.metaTitle || '';
  const metaDesc = seo.metaDescription || '';

  const onThumb = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!f.type.startsWith('image/')) { setThumbError('Elegí un archivo de imagen (JPG, PNG o WebP).'); return; }
    setThumbError('');
    try { setSeo({ thumbnail: await resizeThumbnail(f) }); } catch { setThumbError('No se pudo leer la imagen.'); }
  };

  const checks: [boolean, string][] = [
    [!!thumb, 'Miniatura para Google'],
    [!!seo.imageAlt, 'Texto alternativo de las fotos'],
    [metaTitle.length >= 30 && metaTitle.length <= META_TITLE_MAX, `Meta título de 30 a ${META_TITLE_MAX} caracteres`],
    [metaDesc.length >= META_DESC_MIN && metaDesc.length <= META_DESC_MAX, `Meta descripción de ${META_DESC_MIN} a ${META_DESC_MAX} caracteres`],
    [!!slug && !slugTaken, 'Slug único y optimizado'],
  ];
  const score = checks.filter(([ok]) => ok).length;

  const host = BRAND.domain;
  const previewTitle = metaTitle || titles[0] || basics.title || 'Título de la publicación';
  const previewDesc = metaDesc || (descReady ? generateMetaDescription(data) : 'Completá la descripción para generar la meta descripción que muestra Google.');

  return (
    <div className={section}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHead icon={Search} title="SEO y Google" hint="Cómo aparece la propiedad en los resultados de búsqueda y al compartirla." />
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-black ${score === checks.length ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'}`}>
          SEO {score}/{checks.length}
        </span>
      </div>

      {/* Vista previa en Google */}
      <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-950" aria-label="Vista previa en Google">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Vista previa en Google</p>
        <div className="flex gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <img src={BRAND.logoUrl} alt="" className="w-7 h-7 rounded-full bg-gray-100 object-cover" />
              <div className="min-w-0 leading-tight">
                <p className="text-sm text-gray-900 dark:text-gray-100">{BRAND.name}</p>
                <p className="truncate text-xs text-gray-600 dark:text-gray-400">https://{host} › propiedades › {slug || '…'}</p>
              </div>
            </div>
            <p className="mt-2 text-xl leading-snug text-[#1a0dab] dark:text-[#99c3ff] line-clamp-2">{previewTitle}</p>
            <p className="mt-1 text-sm leading-relaxed text-gray-700 dark:text-gray-300 line-clamp-2">{previewDesc}</p>
          </div>
          {thumb && <img src={thumb} alt="" className="hidden sm:block w-[104px] h-[104px] shrink-0 rounded-xl object-cover" />}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Miniatura */}
        <div>
          <p className="mb-1.5 flex items-center gap-2 text-sm font-black text-gray-900 dark:text-white"><ImageIcon className="w-4 h-4" /> Miniatura para Google</p>
          <p className={`mb-3 text-sm ${muted}`}>Es la foto que aparece junto al resultado y al compartir el enlace. Se recorta a 1200 × 675.</p>
          <div className="flex items-center gap-4">
            <div className="relative w-40 aspect-video shrink-0 overflow-hidden rounded-xl bg-gray-100 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700">
              {thumb ? <img src={thumb} alt="Miniatura actual" className="w-full h-full object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-xs text-gray-500">Sin foto</span>}
              {!seo.thumbnail && thumb && <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white">Portada</span>}
            </div>
            <div className="flex flex-col gap-2">
              <label className={`${btn} cursor-pointer`}>
                <Camera className="w-4 h-4" /> Subir miniatura
                <input type="file" accept="image/*" className="sr-only" onChange={onThumb} />
              </label>
              {seo.thumbnail && <button type="button" onClick={() => setSeo({ thumbnail: undefined })} className={btnSm}>Usar la portada</button>}
            </div>
          </div>
          {thumbError && <p className="mt-2 text-sm text-red-600">{thumbError}</p>}
        </div>

        {/* Atributos de las fotos */}
        <div>
          <p className="mb-1.5 flex items-center gap-2 text-sm font-black text-gray-900 dark:text-white"><Wand2 className="w-4 h-4" /> Atributos de las fotos</p>
          <p className={`mb-3 text-sm ${muted}`}>Texto alternativo, título y nombre de archivo, armados con los datos de la publicación.</p>
          {missingImg.length > 0 ? (
            <Locked>Se habilita al completar: {missingImg.join(', ')}.</Locked>
          ) : (
            <>
              <button type="button" className={btnPrimary}
                onClick={() => {
                  const a = generateImageAttributes(data, galleryCount);
                  setSeo({ imageAlt: a.alt, imageTitle: a.title, imageFileName: a.fileName, galleryAlts: a.galleryAlts });
                }}>
                <Sparkles className="w-4 h-4" /> {seo.imageAlt ? 'Volver a generar atributos' : 'Generar atributos automáticamente'}
              </button>
              {seo.imageAlt && (
                <div className="mt-4 space-y-3">
                  <label className={label}>Texto alternativo (alt) de la portada
                    <input value={seo.imageAlt} onChange={(e) => setSeo({ imageAlt: e.target.value })} className={input} maxLength={125} />
                  </label>
                  <label className={label}>Título de la imagen
                    <input value={seo.imageTitle || ''} onChange={(e) => setSeo({ imageTitle: e.target.value })} className={input} />
                  </label>
                  <label className={label}>Nombre de archivo sugerido
                    <input value={seo.imageFileName || ''} onChange={(e) => setSeo({ imageFileName: slugify(e.target.value, 60) })} className={input} />
                    <span className={`font-medium ${muted}`}>Ej.: {seo.imageFileName}-1.jpg</span>
                  </label>
                  {seo.galleryAlts && seo.galleryAlts.length > 1 && (
                    <details className="text-sm">
                      <summary className="cursor-pointer font-bold text-blue-900 dark:text-accent-300">Ver el alt de las {seo.galleryAlts.length} fotos de la galería</summary>
                      <ol className={`mt-2 list-decimal space-y-1 pl-5 ${muted}`}>{seo.galleryAlts.map((a, i) => <li key={i}>{a}</li>)}</ol>
                    </details>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <hr className="my-8 border-gray-100 dark:border-gray-800" />

      {/* Meta título */}
      <div>
        <label className={label} htmlFor="seo-meta-title">Meta título</label>
        <input id="seo-meta-title" value={metaTitle} onChange={(e) => setSeo({ metaTitle: e.target.value })} placeholder={titles[0] || 'Completá título, tipo y ubicación para ver sugerencias'} className={`${input} mt-1.5`} />
        <Counter value={metaTitle.length} min={30} max={META_TITLE_MAX} />
        {titles.length > 0 && (
          <div className="mt-3">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-300"><Sparkles className="w-3.5 h-3.5" /> Sugeridos (tocá uno para usarlo)</p>
            <div className="flex flex-col gap-2">
              {titles.map((t) => (
                <button key={t} type="button" onClick={() => setSeo({ metaTitle: t })}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${metaTitle === t ? chipOn : chipOff}`}>
                  <span className="font-semibold">{t}</span><span className="shrink-0 text-xs font-bold opacity-75 tabular-nums">{t.length}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Meta descripción */}
      <div className="mt-8">
        <label className={label} htmlFor="seo-meta-desc">Meta descripción</label>
        {!descReady ? (
          <div className="mt-1.5">
            <Locked>Se habilita al completar la descripción de la propiedad (mínimo {DESCRIPTION_MIN_FOR_META} caracteres; van {basics.description.trim().length}).</Locked>
          </div>
        ) : (
          <>
            <textarea id="seo-meta-desc" rows={3} value={metaDesc} onChange={(e) => setSeo({ metaDescription: e.target.value })}
              placeholder="Resumen de 120 a 160 caracteres que Google muestra debajo del título." className={`${input} mt-1.5 resize-none`} />
            <Counter value={metaDesc.length} min={META_DESC_MIN} max={META_DESC_MAX} />
            <button type="button" onClick={() => setSeo({ metaDescription: generateMetaDescription(data) })} className={`${btnSm} mt-3`}>
              <Wand2 className="w-3.5 h-3.5" /> {metaDesc ? 'Volver a generar desde la descripción' : 'Generar desde la descripción'}
            </button>
          </>
        )}
      </div>

      {/* Slug */}
      <div className="mt-8">
        <label className={label} htmlFor="seo-slug">Slug (dirección de la página)</label>
        <div className="mt-1.5 flex flex-col sm:flex-row gap-2">
          <div className={`flex flex-1 items-center overflow-hidden rounded-xl border bg-gray-50 dark:bg-gray-950 ${slugTaken ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'}`}>
            <span className="hidden md:flex items-center gap-1 pl-3 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap"><Link2 className="w-4 h-4" />{host}/propiedades/</span>
            <input id="seo-slug" value={slug} onChange={(e) => onChange({ slugTouched: true, seo: { ...seo, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') } })}
              onBlur={() => setSeo({ slug: slugify(slug, 80) })}
              placeholder="se-genera-con-los-datos" className="min-h-[42px] flex-1 bg-transparent px-2 text-sm font-semibold text-gray-900 outline-none dark:text-gray-100" />
          </div>
          <button type="button" onClick={() => onChange({ slugTouched: false, seo: { ...seo, slug: autoSlug } })} className={btn}
            disabled={!basics.title.trim() || !basics.location.trim()}>
            <RefreshCw className="w-4 h-4" /> Generar slug optimizado
          </button>
        </div>
        {slugTaken
          ? <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400">Ese slug ya lo usa otra publicación. Probá con «Generar slug optimizado».</p>
          : <p className={`mt-2 text-sm ${muted}`}>Corto, en minúsculas, sin tildes ni palabras vacías (de, en, la…). Incluye tipo, operación y zona.</p>}
      </div>

      {/* Lista de control */}
      <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-2">
        {checks.map(([ok, text]) => (
          <li key={text} className={`flex items-center gap-2 text-sm font-semibold ${ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>
            {ok ? <CheckCircle2 className="w-4 h-4" /> : <span className="w-4 h-4 rounded-full border-2 border-current" />}{text}
          </li>
        ))}
      </ul>
    </div>
  );
};

/** Slug final al guardar (el escrito, o el generado si quedó vacío). */
export const finalSlug = (basics: ListingBasics, tags: string[], extras: ListingExtras, takenSlugs: string[]) => {
  const s = slugify(extras.seo.slug || '', 80);
  if (s && !takenSlugs.includes(s)) return s;
  return generateSlug({ ...basics, tags }, takenSlugs);
};
