export interface Contract {
  startDate: string;
  endDate: string;
  increaseIntervalMonths: number;
}

export interface Property {
  id: string;
  title: string;
  price: number;
  currency: 'USD' | 'ARS';
  type: 'House' | 'Apartment' | 'Condo' | 'Land';
  operation: 'Sale' | 'Rent';
  location: string;
  /** Dirección de la propiedad (calle y número o referencia). */
  address?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  beds: number;
  baths: number;
  sqft: number;
  imageUrl: string;
  images: string[];
  description: string;
  features: string[];
  agent: {
    name: string;
    photo: string;
    phone: string;
  };
  status: 'available' | 'sold' | 'rented';
  contract?: Contract;
  /** false = oculta de la web (sigue visible en el panel). Por defecto se muestra. */
  published?: boolean;
  /** false = la publicación no tiene agente asignado y se contacta a la inmobiliaria. */
  hasAgent?: boolean;
  /** Etiquetas de la publicación (Departamento, Monoambiente, Casa…). */
  tags?: string[];
  /** Requisitos para alquilar o comprar (recibo de sueldo, garante, anticipo…). */
  requirements?: PropertyRequirement[];
  seo?: PropertySeo;
}

export interface PropertyRequirement {
  name: string;
  /** Detalle opcional, p. ej. "2 meses" para un anticipo. */
  detail?: string;
}

export interface PropertySeo {
  /** Dirección amigable: /propiedades/<slug> */
  slug?: string;
  metaTitle?: string;
  metaDescription?: string;
  /** Miniatura que se usa en Google y al compartir. Si no hay, se usa la portada. */
  thumbnail?: string;
  /** Texto alternativo de la portada y de cada foto de la galería. */
  imageAlt?: string;
  imageTitle?: string;
  galleryAlts?: string[];
  /** Nombre de archivo sugerido para las fotos (sin número ni extensión). */
  imageFileName?: string;
}

export interface Development {
  id: string;
  title: string;
  priceFrom: number;
  currency: 'USD' | 'ARS';
  location: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  status: 'Pre-sale' | 'In Construction' | 'Ready';
  deliveryDate: string;
  unitsAvailable: number;
  imageUrl: string;
  images: string[];
  description: string;
  features: string[];
}

export interface VisibilitySettings {
  name: boolean;
  photo: boolean;
  position: boolean;
  profession: boolean;
  description: boolean;
  email: boolean;
  phone: boolean;
  whatsapp: boolean;
  website: boolean;
}

export interface Agent {
  id: string;
  name: string;
  role: string; // This can be "Position" but keeping it for compatibility
  email: string;
  phone: string;
  whatsapp?: string;
  photo: string;
  location: string;
  listingsCount: number;
  description?: string;
  office?: string;
  position?: string;
  profession?: string;
  website?: string;
  /** Redes sociales del agente (usuario o enlace). */
  social?: AgentSocial;
  visibilitySettings?: VisibilitySettings;
}

export interface AgentSocial {
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  tiktok?: string;
  x?: string;
}

export interface Office {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  imageUrl: string;
  location: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  imageUrl: string;
  category: string;
}

export interface FilterState {
  operation: 'Sale' | 'Rent';
  type: string;
  minPrice: number;
  maxPrice: number;
  location: string;
  minBeds?: number;
  useGeolocation?: boolean;
  geoLat?: number;
  geoLng?: number;
  geoRadius?: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export const openLightbox = (images: string[], index: number = 0, title: string = '') => {
  window.dispatchEvent(new CustomEvent('open-lightbox', {
    detail: { images, index, title }
  }));
};

export const openPropertyDetail = (property: Property) => {
  window.dispatchEvent(new CustomEvent('open-property-detail', {
    detail: { property }
  }));
};