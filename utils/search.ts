import { FilterState, Property } from '../types';

/** Pasa a minúsculas y quita tildes, para que "neuquen" encuentre "Neuquén". */
export const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

/** Distancia en kilómetros entre dos coordenadas (fórmula de Haversine). */
export const distanceKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export interface PropertySearch {
  operation?: FilterState['operation'];
  location?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  minBeds?: number;
  minBaths?: number;
  minSqft?: number;
  geo?: { lat: number; lng: number; radiusKm: number } | null;
}

/** Texto en el que se busca la ubicación: barrio, ciudad, dirección y título. */
const searchableText = (p: Property) => normalizeText([p.location, p.address ?? '', p.title].join(' '));

/** Aplica todos los filtros del buscador a una lista de propiedades. */
export const filterProperties = (properties: Property[], search: PropertySearch): Property[] => {
  const words = search.location ? normalizeText(search.location).split(/[\s,]+/).filter(Boolean) : [];

  return properties.filter((p) => {
    if (search.operation && p.operation !== search.operation) return false;
    if (search.type && p.type !== search.type) return false;
    if (search.minPrice && p.price < search.minPrice) return false;
    if (search.maxPrice && p.price > search.maxPrice) return false;
    if (search.minBeds && p.beds < search.minBeds) return false;
    if (search.minBaths && p.baths < search.minBaths) return false;
    if (search.minSqft && p.sqft < search.minSqft) return false;

    if (search.geo) {
      if (!p.coordinates) return false;
      const d = distanceKm(search.geo.lat, search.geo.lng, p.coordinates.lat, p.coordinates.lng);
      if (d > search.geo.radiusKm) return false;
    } else if (words.length) {
      const haystack = searchableText(p);
      if (!words.every((w) => haystack.includes(w))) return false;
    }
    return true;
  });
};

/** Convierte los filtros del buscador principal al formato de filterProperties. */
export const fromFilterState = (f: Partial<FilterState>): PropertySearch => ({
  operation: f.operation,
  location: f.useGeolocation ? '' : f.location,
  type: f.type,
  minPrice: f.minPrice || undefined,
  maxPrice: f.maxPrice && f.maxPrice < 9999999999 ? f.maxPrice : undefined,
  minBeds: f.minBeds || undefined,
  geo:
    f.useGeolocation && f.geoLat !== undefined && f.geoLng !== undefined
      ? { lat: f.geoLat, lng: f.geoLng, radiusKm: f.geoRadius ?? 10 }
      : null,
});

/** Barrios y ciudades presentes en el catálogo, para sugerir mientras se escribe. */
export const getLocationSuggestions = (properties: Property[]): string[] => {
  const set = new Set<string>();
  properties.forEach((p) => {
    set.add(p.location);
    const parts = p.location.split(',').map((s) => s.trim());
    if (parts.length > 1) set.add(parts[parts.length - 1]);
  });
  return [...set].sort((a, b) => a.localeCompare(b, 'es'));
};

/** Localidades de Neuquén con coordenadas, para buscar "cerca de". */
export const NEUQUEN_PLACES = [
  { name: 'Neuquén Capital (centro)', lat: -38.9516, lng: -68.0591 },
  { name: 'Plottier', lat: -38.9667, lng: -68.2333 },
  { name: 'Centenario', lat: -38.8297, lng: -68.1318 },
  { name: 'Cutral Có / Plaza Huincul', lat: -38.9303, lng: -69.2196 },
  { name: 'Zapala', lat: -38.8992, lng: -70.0544 },
  { name: 'Añelo (Vaca Muerta)', lat: -38.3544, lng: -68.7883 },
  { name: 'San Martín de los Andes', lat: -40.1572, lng: -71.3534 },
  { name: 'Villa La Angostura', lat: -40.7616, lng: -71.6464 },
];
