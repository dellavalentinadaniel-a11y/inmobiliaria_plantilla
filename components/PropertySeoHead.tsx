// Etiquetas <head> de cada página: título, meta descripción, dirección canónica,
// robots, miniatura para Google y redes, y datos estructurados (schema.org).
// Google lee estas etiquetas al procesar la página con JavaScript.
import { useEffect } from 'react';
import { Property } from '../types';
import { BRAND } from '../config/brand';
import { effectiveMetaDescription, effectiveMetaTitle, propertyJsonLd, propertyUrl } from '../utils/propertySeo';
import { LegalPage, PageView, pageSeo, siteOrigin } from '../utils/siteSeo';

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

/** Una sola etiqueta canónica por página: se reutiliza si ya existe. */
const setCanonical = (href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const created = !el;
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  const prev = el.getAttribute('href');
  el.href = href;
  return () => {
    if (created) el!.remove();
    else if (prev !== null) el!.setAttribute('href', prev);
  };
};

const absolute = (url: string) => (/^(https?:|data:)/.test(url) ? url : `${window.location.origin}${url}`);

interface HeadData {
  title: string;
  description: string;
  url: string;
  robots: string;
  image?: string;
  imageAlt?: string;
  jsonLd?: object;
}

// Quién escribió las etiquetas por última vez. Al salir de una página solo se
// restauran si nadie las cambió después (al pasar de una ficha a una sección, React
// puede aplicar la sección nueva antes de limpiar la ficha anterior).
let headOwner = 0;

const applyHead = (d: HeadData) => {
  const owner = ++headOwner;
  const prevTitle = document.title;
  document.title = d.title;
  const restore = [
    setMeta('name', 'description', d.description),
    setMeta('property', 'og:type', 'website'),
    setMeta('property', 'og:site_name', BRAND.name),
    setMeta('property', 'og:locale', 'es_AR'),
    setMeta('property', 'og:title', d.title),
    setMeta('property', 'og:description', d.description),
    setMeta('property', 'og:url', d.url),
    setMeta('name', 'twitter:card', d.image ? 'summary_large_image' : 'summary'),
    setMeta('name', 'twitter:title', d.title),
    setMeta('name', 'twitter:description', d.description),
    setCanonical(d.url),
  ];
  // Con SEO_NOINDEX el build marca todo el sitio como no indexable: eso no se pisa.
  if (!document.head.querySelector('meta[name="robots"][data-seo="noindex"]')) {
    restore.push(setMeta('name', 'robots', d.robots));
  }
  if (d.image) {
    restore.push(
      setMeta('property', 'og:image', d.image),
      setMeta('property', 'og:image:alt', d.imageAlt || d.title),
      setMeta('name', 'twitter:image', d.image),
      setMeta('name', 'thumbnail', d.image),
    );
  }
  let ld: HTMLScriptElement | undefined;
  if (d.jsonLd) {
    ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.dataset.seo = 'pagina';
    ld.text = JSON.stringify(d.jsonLd);
    document.head.appendChild(ld);
  }
  return () => {
    ld?.remove();
    if (owner !== headOwner) return;
    document.title = prevTitle;
    restore.reverse().forEach((r) => r());
  };
};

const INDEX = 'index, follow, max-image-preview:large';
const NOINDEX = 'noindex, nofollow';

export const usePropertySeoHead = (property: Property) => {
  useEffect(() => {
    const origin = siteOrigin();
    return applyHead({
      title: effectiveMetaTitle(property),
      description: effectiveMetaDescription(property),
      url: propertyUrl(property),
      robots: property.published === false ? NOINDEX : INDEX,
      image: absolute(property.seo?.thumbnail || property.imageUrl),
      imageAlt: property.seo?.imageAlt || property.title,
      jsonLd: propertyJsonLd(property, origin),
    });
  }, [property]);
};

/** Etiquetas de las secciones fijas (inicio, comprar, alquilar, contacto…). */
export const usePageSeoHead = (view: PageView | 'property', legal: LegalPage, enabled = true) => {
  useEffect(() => {
    if (!enabled || view === 'property') return;
    const seo = pageSeo(view, legal);
    return applyHead({
      title: seo.title,
      description: seo.description,
      url: `${siteOrigin()}${seo.path}`,
      robots: seo.index ? INDEX : NOINDEX,
      image: absolute('/brand/og-image.png'),
      imageAlt: BRAND.siteTitle,
    });
  }, [view, legal, enabled]);
};
