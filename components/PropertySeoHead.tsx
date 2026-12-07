// Etiquetas <head> de cada ficha: título, meta descripción, dirección canónica,
// miniatura para Google y redes, y datos estructurados (schema.org).
// Google lee estas etiquetas al procesar la página con JavaScript.
import { useEffect } from 'react';
import { Property } from '../types';
import { BRAND } from '../config/brand';
import { effectiveMetaDescription, effectiveMetaTitle, propertyUrl } from '../utils/propertySeo';

const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  const created = !el;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  const prev = el.getAttribute('content');
  el.setAttribute('content', content);
  return () => {
    if (created) el!.remove();
    else if (prev !== null) el!.setAttribute('content', prev);
  };
};

const absolute = (url: string) => (url.startsWith('http') || url.startsWith('data:') ? url : `${window.location.origin}${url}`);

export const usePropertySeoHead = (property: Property) => {
  useEffect(() => {
    const title = effectiveMetaTitle(property);
    const description = effectiveMetaDescription(property);
    const url = propertyUrl(property);
    const image = absolute(property.seo?.thumbnail || property.imageUrl);

    const prevTitle = document.title;
    document.title = title;

    const restore = [
      setMeta('name', 'description', description),
      setMeta('property', 'og:type', 'website'),
      setMeta('property', 'og:site_name', BRAND.name),
      setMeta('property', 'og:title', title),
      setMeta('property', 'og:description', description),
      setMeta('property', 'og:url', url),
      setMeta('property', 'og:image', image),
      setMeta('property', 'og:image:alt', property.seo?.imageAlt || property.title),
      setMeta('name', 'twitter:card', 'summary_large_image'),
      setMeta('name', 'twitter:image', image),
      setMeta('name', 'thumbnail', image),
      setMeta('name', 'robots', property.published === false ? 'noindex' : 'index, follow, max-image-preview:large'),
    ];

    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = url;
    document.head.appendChild(canonical);

    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: property.title,
      description,
      url,
      image: [image, ...(property.images || []).filter((i) => !i.startsWith('data:'))].slice(0, 6),
      keywords: (property.tags || []).join(', ') || undefined,
      offers: {
        '@type': 'Offer',
        price: property.price,
        priceCurrency: property.currency,
        businessFunction: property.operation === 'Sale' ? 'http://purl.org/goodrelations/v1#Sell' : 'http://purl.org/goodrelations/v1#LeaseOut',
        availability: property.status === 'available' ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
        seller: { '@type': 'RealEstateAgent', name: BRAND.name, telephone: BRAND.phone.display },
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: property.address,
        addressLocality: property.location,
        addressRegion: 'Neuquén',
        addressCountry: 'AR',
      },
      geo: property.coordinates?.lat
        ? { '@type': 'GeoCoordinates', latitude: property.coordinates.lat, longitude: property.coordinates.lng }
        : undefined,
    });
    document.head.appendChild(ld);

    return () => {
      document.title = prevTitle;
      restore.forEach((r) => r());
      canonical.remove();
      ld.remove();
    };
  }, [property]);
};
