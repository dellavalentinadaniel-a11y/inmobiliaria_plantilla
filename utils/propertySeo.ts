// Herramientas SEO de las publicaciones: slug, meta título, meta descripción,
// atributos de las fotos y datos para Google. Todo se arma con los datos de la ficha.
import { Property } from '../types';
import { BRAND } from '../config/brand';
import { normalizeText } from './search';

export const META_TITLE_MAX = 60;
export const META_DESC_MIN = 120;
export const META_DESC_MAX = 160;
/** Largo mínimo de la descripción para habilitar la meta descripción. */
export const DESCRIPTION_MIN_FOR_META = 80;

const TYPE_NAME: Record<Property['type'], string> = {
  House: 'Casa',
  Apartment: 'Departamento',
  Condo: 'Oficina',
  Land: 'Terreno',
};

/** Nombre del tipo, usando la etiqueta más específica si la hay (Monoambiente, Local comercial…). */
export const typeName = (p: Pick<Property, 'type'> & { tags?: string[] }) => {
  const specific = ['Monoambiente', 'Local comercial', 'Oficina', 'PH', 'Dúplex', 'Lote', 'Chacra'];
  const tag = p.tags?.find((t) => specific.includes(t));
  return tag || TYPE_NAME[p.type] || 'Propiedad';
};

const opName = (op: Property['operation']) => (op === 'Sale' ? 'venta' : 'alquiler');

/** Barrio y ciudad a partir de "Barrio, Ciudad". */
export const splitLocation = (location: string) => {
  const parts = location.split(',').map((s) => s.trim()).filter(Boolean);
  const city = (parts.length > 1 ? parts[parts.length - 1] : parts[0] || '').replace(/ Capital$/, '');
  const area = parts.length > 1 ? parts[0] : '';
  return { area, city, place: [area, city].filter(Boolean).join(', ') };
};

const STOP = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'en', 'y', 'con', 'a', 'al', 'un', 'una', 'para', 'por', 'capital']);

/** Texto a slug: minúsculas, sin tildes ni símbolos, palabras separadas por guiones. */
export const slugify = (text: string, maxLength = 60) => {
  const words = normalizeText(text)
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w && !STOP.has(w));
  const out: string[] = [];
  for (const w of words) {
    if (out.includes(w)) continue;
    if ([...out, w].join('-').length > maxLength) break;
    out.push(w);
  }
  return out.join('-');
};

type SeoInput = Pick<Property, 'title' | 'type' | 'operation' | 'location' | 'beds' | 'baths' | 'sqft' | 'description' | 'features'> & {
  tags?: string[];
  address?: string;
};

/** Slug optimizado: tipo + operación + barrio + ciudad + dato clave, sin palabras vacías. */
export const generateSlug = (p: SeoInput, taken: string[] = []) => {
  const { area, city } = splitLocation(p.location);
  const extra = p.beds > 0 ? `${p.beds} ${p.beds === 1 ? "dormitorio" : "dormitorios"}` : p.sqft > 0 ? `${p.sqft} m2` : '';
  const base = slugify([typeName(p), opName(p.operation), area, city, extra].join(' ')) || slugify(p.title) || 'propiedad';
  let slug = base;
  let n = 2;
  while (taken.includes(slug)) slug = `${base}-${n++}`;
  return slug;
};

/** Varias propuestas de meta título de hasta 60 caracteres, de la más completa a la más corta. */
export const suggestMetaTitles = (p: SeoInput): string[] => {
  // Sin título ni ubicación no hay con qué armar un título útil.
  if (!p.title.trim() || !p.location.trim()) return [];
  const { area, city, place } = splitLocation(p.location);
  const t = typeName(p);
  const op = opName(p.operation);
  const rooms = p.beds > 0 ? `${p.beds} dorm.` : '';
  const size = p.sqft > 0 ? `${p.sqft} m²` : '';
  const brand = BRAND.name;
  const candidates = [
    `${t} en ${op} en ${place}${rooms ? ` · ${rooms}` : ''} | ${brand}`,
    `${t} en ${op} en ${area || city}${size ? ` · ${size}` : ''} | ${brand}`,
    `${t} en ${op} en ${place} | ${brand}`,
    `${t} en ${op} en ${area || city} | ${brand}`,
    `${p.title} | ${brand}`,
    `${t} en ${op} en ${area || city}`,
  ];
  const seen = new Set<string>();
  return candidates
    .map((c) => c.replace(/\s+/g, ' ').replace(/ en ,/g, ' en').trim())
    .filter((c) => c.length <= META_TITLE_MAX && !seen.has(c) && seen.add(c))
    .slice(0, 3);
};

const cut = (text: string, max: number) => {
  if (text.length <= max) return text;
  const s = text.slice(0, max - 1);
  return s.slice(0, s.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '…';
};

/** Meta descripción de 120 a 160 caracteres: datos clave + primera frase de la descripción + llamado a la acción. */
export const generateMetaDescription = (p: SeoInput) => {
  const { place } = splitLocation(p.location);
  const facts = [
    p.beds > 0 ? `${p.beds} ${p.beds === 1 ? 'dormitorio' : 'dormitorios'}` : '',
    p.baths > 0 ? `${p.baths} ${p.baths === 1 ? 'baño' : 'baños'}` : '',
    p.sqft > 0 ? `${p.sqft} m²` : '',
  ].filter(Boolean).join(', ');
  const head = `${typeName(p)} en ${opName(p.operation)} en ${place}${facts ? `: ${facts}` : ''}.`;
  const firstSentence = (p.description || '').split(/(?<=[.!?])\s/)[0]?.trim() || '';
  const cta = p.operation === 'Sale' ? 'Consultá y coordiná tu visita.' : 'Consultá requisitos y coordiná tu visita.';
  let text = `${head} ${firstSentence}`.trim();
  if ((text + ' ' + cta).length <= META_DESC_MAX) text = `${text} ${cta}`;
  return cut(text.replace(/\s+/g, ' '), META_DESC_MAX);
};

export interface ImageAttributes {
  alt: string;
  title: string;
  fileName: string;
  galleryAlts: string[];
}

/** Datos mínimos para poder generar los atributos de las fotos. Devuelve lo que falta. */
export const missingForImageAttributes = (p: SeoInput, hasCover: boolean) => {
  const missing: string[] = [];
  if (!p.title.trim()) missing.push('título');
  if (!p.location.trim()) missing.push('ubicación');
  if (!(p.beds > 0 || p.sqft > 0)) missing.push('dormitorios o metros');
  if (!hasCover) missing.push('foto de portada');
  return missing;
};

/** Texto alternativo, título y nombre de archivo de las fotos, con los datos de la publicación. */
export const generateImageAttributes = (p: SeoInput, galleryCount: number): ImageAttributes => {
  const { place } = splitLocation(p.location);
  const t = typeName(p);
  const op = opName(p.operation);
  const facts = [p.beds > 0 ? `${p.beds} ${p.beds === 1 ? 'dormitorio' : 'dormitorios'}` : '', p.sqft > 0 ? `${p.sqft} m²` : ''].filter(Boolean).join(', ');
  const highlight = p.features?.[0] ? ` con ${p.features[0].toLowerCase()}` : '';
  const alt = cut(`${t} en ${op} en ${place}${facts ? `, ${facts}` : ''}${highlight}`, 125);
  const title = `${p.title} – ${BRAND.name}`;
  const fileName = slugify(`${t} ${op} ${place}`, 50);
  const galleryAlts = Array.from({ length: galleryCount }, (_, i) =>
    cut(`${t} en ${op} en ${place}: foto ${i + 1} de ${galleryCount}`, 125)
  );
  return { alt, title, fileName, galleryAlts };
};

/** Dirección pública de una publicación. */
export const propertyPath = (p: Pick<Property, 'id' | 'seo'>) => `/propiedades/${p.seo?.slug || p.id}`;
export const propertyUrl = (p: Pick<Property, 'id' | 'seo'>) =>
  `${typeof window !== 'undefined' ? window.location.origin : `https://${BRAND.domain}`}${propertyPath(p)}`;

/** Busca la publicación de una dirección /propiedades/<slug> (o un id). */
export const findByPath = (props: Property[], pathname: string) => {
  const m = pathname.match(/^\/propiedades\/([^/?#]+)/);
  if (!m) return undefined;
  const key = decodeURIComponent(m[1]);
  return props.find((p) => p.seo?.slug === key) || props.find((p) => p.id === key);
};

export const isPublished = (p: Property) => p.published !== false;

/** Meta título efectivo (el cargado o uno sugerido). */
export const effectiveMetaTitle = (p: Property) => p.seo?.metaTitle || suggestMetaTitles(p)[0] || `${p.title} | ${BRAND.name}`;
export const effectiveMetaDescription = (p: Property) => p.seo?.metaDescription || generateMetaDescription(p);

const absoluteUrl = (url: string, origin: string) => (/^(https?:|data:)/.test(url) ? url : `${origin}${url.startsWith('/') ? '' : '/'}${url}`);

const ACCOMMODATION: Record<Property['type'], string> = {
  House: 'SingleFamilyResidence',
  Apartment: 'Apartment',
  Condo: 'Accommodation',
  Land: 'Place',
};

/**
 * Datos estructurados (schema.org) de una ficha: el aviso (RealEstateListing) con su
 * precio, el inmueble (dirección, ambientes, superficie, mapa), la inmobiliaria que lo
 * ofrece (RealEstateAgent) y la miga de pan Inicio › Comprar/Alquilar › ficha.
 */
export const propertyJsonLd = (p: Property, origin: string) => {
  const url = `${origin}${propertyPath(p)}`;
  const { area, city } = splitLocation(p.location);
  const images = [p.seo?.thumbnail || p.imageUrl, ...(p.images || [])]
    .filter((i, idx, all): i is string => !!i && !i.startsWith('data:') && all.indexOf(i) === idx)
    .map((i) => absoluteUrl(i, origin));
  const agencyId = `${origin}/#inmobiliaria`;
  const isSale = p.operation === 'Sale';
  const listPath = isSale ? '/comprar' : '/alquilar';
  const sold = p.status !== 'available';

  const place: Record<string, unknown> = {
    '@type': ACCOMMODATION[p.type] || 'Accommodation',
    name: typeName(p),
    address: {
      '@type': 'PostalAddress',
      streetAddress: p.address || undefined,
      addressLocality: city || undefined,
      addressRegion: 'Neuquén',
      addressCountry: 'AR',
    },
    geo: p.coordinates?.lat
      ? { '@type': 'GeoCoordinates', latitude: p.coordinates.lat, longitude: p.coordinates.lng }
      : undefined,
    containedInPlace: area ? { '@type': 'Place', name: area } : undefined,
  };
  if (p.type !== 'Land') {
    if (p.beds > 0) place.numberOfBedrooms = p.beds;
    if (p.baths > 0) place.numberOfBathroomsTotal = p.baths;
  }
  if (p.sqft > 0) place.floorSize = { '@type': 'QuantitativeValue', value: p.sqft, unitCode: 'MTK' };
  if (p.features?.length) {
    place.amenityFeature = p.features.slice(0, 10).map((f) => ({ '@type': 'LocationFeatureSpecification', name: f, value: true }));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateListing',
        '@id': `${url}#aviso`,
        url,
        name: p.title,
        headline: effectiveMetaTitle(p),
        description: effectiveMetaDescription(p),
        inLanguage: 'es-AR',
        image: images.length ? images.slice(0, 8) : undefined,
        keywords: p.tags?.length ? p.tags.join(', ') : undefined,
        about: place,
        provider: { '@id': agencyId },
        offers: {
          '@type': 'Offer',
          url,
          price: p.price,
          priceCurrency: p.currency,
          businessFunction: isSale ? 'http://purl.org/goodrelations/v1#Sell' : 'http://purl.org/goodrelations/v1#LeaseOut',
          availability: sold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
          ...(isSale ? {} : { priceSpecification: { '@type': 'UnitPriceSpecification', price: p.price, priceCurrency: p.currency, unitCode: 'MON' } }),
          seller: { '@id': agencyId },
        },
      },
      {
        '@type': 'RealEstateAgent',
        '@id': agencyId,
        name: BRAND.name,
        url: `${origin}/`,
        telephone: BRAND.phone.href,
        email: BRAND.emails.info,
        logo: absoluteUrl(BRAND.logoUrl, origin),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: isSale ? 'Comprar' : 'Alquilar', item: `${origin}${listPath}` },
          { '@type': 'ListItem', position: 3, name: p.title, item: url },
        ],
      },
    ],
  };
};
