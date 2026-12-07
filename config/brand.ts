/**
 * Ficha de marca de la plantilla.
 *
 * Todo lo que identifica a la inmobiliaria (nombre, logo, contacto, redes)
 * se configura acá. Para adaptar el demo a otra empresa, editá solo este archivo.
 */

export interface BrandConfig {
  /** Nombre comercial completo, tal como aparece en textos. */
  name: string;
  /** Primera línea del logotipo (en mayúsculas en el header y footer). */
  wordmark: string;
  /** Segunda línea del logotipo, más chica. */
  wordmarkTagline: string;
  /** Iniciales que se dibujan dentro del isotipo cuando no hay logoUrl. */
  monogram: string;
  /** Logo propio (SVG o PNG en /public). Si queda vacío se usa el isotipo dibujado. */
  logoUrl: string;
  /** Prefijo para claves de localStorage/sessionStorage e IDs generados. */
  slug: string;
  /** Título de la pestaña del navegador. */
  siteTitle: string;
  domain: string;
  emails: {
    info: string;
    contact: string;
    privacy: string;
    jobs: string;
  };
  phone: {
    /** Como se muestra en pantalla. */
    display: string;
    /** Formato para enlaces tel: */
    href: string;
  };
  /** Número de WhatsApp en formato internacional, solo dígitos. */
  whatsapp: string;
  address: {
    street: string;
    city: string;
    /** Texto que se busca en Google Maps para el mapa embebido. */
    mapQuery: string;
  };
  social: {
    facebook: string;
    instagram: string;
  };
  /** Nombre del asistente virtual con IA. */
  botName: string;
}

export const BRAND: BrandConfig = {
  name: 'SEO Growthers',
  wordmark: 'SEO GROWTHERS',
  wordmarkTagline: 'propiedades',
  monogram: 'SG',
  logoUrl: '/brand/logo.png',
  slug: 'seogrowthers',
  siteTitle: 'SEO Growthers Propiedades - Tu Inmobiliaria de Confianza',
  domain: 'seogrowthers.com',
  emails: {
    info: 'info@seogrowthers.com',
    contact: 'contacto@seogrowthers.com',
    privacy: 'privacidad@seogrowthers.com',
    jobs: 'rrhh@seogrowthers.com',
  },
  // TODO: reemplazar por el teléfono y WhatsApp reales de la empresa.
  phone: {
    display: '+54 299 000-0000',
    href: '+542990000000',
  },
  whatsapp: '542990000000',
  address: {
    street: 'Neuquén Capital',
    city: 'Q8300 Neuquén, Argentina',
    mapQuery: 'Neuquén, Argentina',
  },
  // Dejá un valor vacío para ocultar el ícono de esa red.
  social: {
    facebook: '',
    instagram: '',
  },
  botName: 'GrowthBot',
};

/** Clave de almacenamiento local con el prefijo de la marca. */
export const storageKey = (key: string) => `${BRAND.slug}-${key}`;

/** Enlace a Google Maps con la ubicación de la marca. */
export const mapsSearchUrl = () =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${BRAND.name}, ${BRAND.address.mapQuery}`)}`;
