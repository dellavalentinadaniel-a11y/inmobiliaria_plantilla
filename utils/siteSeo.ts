// SEO de las secciones del sitio: dirección de cada página, título, meta descripción,
// si Google la indexa, y los datos estructurados de la inmobiliaria (schema.org).
// Lo usan la app (etiquetas <head> en el navegador) y el build (sitemap.xml, robots.txt).
import { BRAND } from '../config/brand';

export type PageView =
  | 'home' | 'buy' | 'rent' | 'servicios' | 'about' | 'blog' | 'contacto' | 'trabaja' | 'legal'
  | 'login' | 'agent-dashboard';
export type LegalPage = 'aviso-legal' | 'privacidad' | 'cookies';

export interface PageSeo {
  path: string;
  title: string;
  description: string;
  /** false: la página no se indexa ni va al sitemap (login, panel). */
  index: boolean;
  /** Prioridad orientativa para el sitemap (0 a 1). */
  priority: number;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

const city = 'Neuquén';

const PAGES: Record<Exclude<PageView, 'legal'>, PageSeo> = {
  home: {
    path: '/',
    title: BRAND.siteTitle,
    description: `Casas, departamentos, terrenos y locales en venta y alquiler en ${city} Capital, Plottier y la provincia. Asesoramiento inmobiliario de ${BRAND.name}.`,
    index: true, priority: 1, changefreq: 'daily',
  },
  buy: {
    path: '/comprar',
    title: `Propiedades en venta en ${city} | ${BRAND.name}`,
    description: `Casas, departamentos y terrenos en venta en ${city}. Filtrá por barrio, precio y ambientes, mirá fotos y ubicación, y coordiná tu visita con ${BRAND.name}.`,
    index: true, priority: 0.9, changefreq: 'daily',
  },
  rent: {
    path: '/alquilar',
    title: `Alquileres en ${city}: casas y departamentos | ${BRAND.name}`,
    description: `Departamentos, casas y locales en alquiler en ${city}. Consultá requisitos, precios y disponibilidad, y coordiná tu visita con ${BRAND.name}.`,
    index: true, priority: 0.9, changefreq: 'daily',
  },
  servicios: {
    path: '/servicios',
    title: `Servicios inmobiliarios: tasación, venta y alquiler | ${BRAND.name}`,
    description: `Tasaciones, venta, alquiler y administración de propiedades en ${city}. Conocé cómo trabaja ${BRAND.name} y pedí asesoramiento sin cargo.`,
    index: true, priority: 0.7, changefreq: 'monthly',
  },
  about: {
    path: '/nosotros',
    title: `Quiénes somos | ${BRAND.name}`,
    description: `Conocé al equipo de ${BRAND.name}, inmobiliaria en ${city} Capital: nuestra historia, cómo trabajamos y los agentes que te acompañan en cada operación.`,
    index: true, priority: 0.6, changefreq: 'monthly',
  },
  blog: {
    path: '/blog',
    title: `Blog inmobiliario: mercado y consejos en ${city} | ${BRAND.name}`,
    description: `Novedades del mercado inmobiliario de ${city}, guías para comprar, vender o alquilar y consejos de los agentes de ${BRAND.name}.`,
    index: true, priority: 0.6, changefreq: 'weekly',
  },
  contacto: {
    path: '/contacto',
    title: `Contacto | ${BRAND.name}`,
    description: `Escribinos o llamanos al ${BRAND.phone.display}. Atendemos consultas de compra, venta, alquiler y tasaciones en ${city} y alrededores.`,
    index: true, priority: 0.7, changefreq: 'yearly',
  },
  trabaja: {
    path: '/trabaja-con-nosotros',
    title: `Trabajá con nosotros | ${BRAND.name}`,
    description: `Sumate al equipo de ${BRAND.name}. Buscamos agentes y colaboradores inmobiliarios en ${city}. Dejanos tu CV y contanos sobre vos.`,
    index: true, priority: 0.4, changefreq: 'monthly',
  },
  login: {
    path: '/ingresar',
    title: `Ingresar al panel | ${BRAND.name}`,
    description: `Acceso del equipo de ${BRAND.name}.`,
    index: false, priority: 0, changefreq: 'yearly',
  },
  'agent-dashboard': {
    path: '/panel',
    title: `Panel de control | ${BRAND.name}`,
    description: `Panel interno de ${BRAND.name}.`,
    index: false, priority: 0, changefreq: 'yearly',
  },
};

const LEGAL: Record<LegalPage, PageSeo> = {
  'aviso-legal': {
    path: '/legal/aviso-legal',
    title: `Términos y aviso legal | ${BRAND.name}`,
    description: `Condiciones de uso del sitio de ${BRAND.name}, datos del titular y marco legal de la intermediación inmobiliaria en ${city}.`,
    index: true, priority: 0.2, changefreq: 'yearly',
  },
  privacidad: {
    path: '/legal/privacidad',
    title: `Política de privacidad | ${BRAND.name}`,
    description: `Cómo ${BRAND.name} trata y protege los datos personales que dejás en los formularios del sitio, y cómo ejercer tus derechos.`,
    index: true, priority: 0.2, changefreq: 'yearly',
  },
  cookies: {
    path: '/legal/cookies',
    title: `Política de cookies | ${BRAND.name}`,
    description: `Qué cookies usa el sitio de ${BRAND.name}, para qué sirven y cómo configurarlas o desactivarlas desde tu navegador.`,
    index: true, priority: 0.2, changefreq: 'yearly',
  },
};

export const pageSeo = (view: PageView, legal: LegalPage = 'aviso-legal'): PageSeo =>
  view === 'legal' ? LEGAL[legal] : PAGES[view];

/** Todas las páginas fijas que se indexan (para el sitemap). */
export const indexablePages = (): PageSeo[] =>
  [...Object.values(PAGES), ...Object.values(LEGAL)].filter((p) => p.index);

/** Qué página corresponde a una dirección. undefined si no es una sección conocida. */
export const viewFromPath = (pathname: string): { view: PageView; legal?: LegalPage } | undefined => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  for (const [view, seo] of Object.entries(PAGES)) {
    if (seo.path === clean) return { view: view as PageView };
  }
  for (const [legal, seo] of Object.entries(LEGAL)) {
    if (seo.path === clean) return { view: 'legal', legal: legal as LegalPage };
  }
  if (clean === '/legal') return { view: 'legal', legal: 'aviso-legal' };
  return undefined;
};

/**
 * Dirección pública del sitio, sin barra final. En el navegador es la dirección actual;
 * en el build sale de SITE_URL, o de la dirección de producción de Vercel, o del dominio de la marca.
 */
export const siteOrigin = (env: Record<string, string | undefined> = {}) => {
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  const raw = env.SITE_URL || env.VERCEL_PROJECT_PRODUCTION_URL || BRAND.domain;
  return (raw.startsWith('http') ? raw : `https://${raw}`).replace(/\/+$/, '');
};

/** Datos estructurados de la inmobiliaria y del sitio, para todas las páginas. */
export const organizationJsonLd = (origin: string) => {
  const sameAs = [BRAND.social.facebook, BRAND.social.instagram].filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateAgent',
        '@id': `${origin}/#inmobiliaria`,
        name: BRAND.name,
        url: `${origin}/`,
        logo: `${origin}${BRAND.logoUrl}`,
        image: `${origin}${BRAND.logoUrl}`,
        email: BRAND.emails.info,
        telephone: BRAND.phone.href,
        address: {
          '@type': 'PostalAddress',
          streetAddress: BRAND.address.street,
          addressLocality: 'Neuquén',
          addressRegion: 'Neuquén',
          postalCode: (BRAND.address.city.match(/[A-Z]\d{4}/) || [])[0],
          addressCountry: 'AR',
        },
        areaServed: [
          { '@type': 'City', name: 'Neuquén' },
          { '@type': 'AdministrativeArea', name: 'Provincia de Neuquén' },
        ],
        sameAs: sameAs.length ? sameAs : undefined,
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#sitio`,
        url: `${origin}/`,
        name: BRAND.name,
        inLanguage: 'es-AR',
        publisher: { '@id': `${origin}/#inmobiliaria` },
      },
    ],
  };
};
