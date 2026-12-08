// Plugin de Vite que arma el SEO estático del sitio:
// - sitemap.xml con las secciones y todas las publicaciones visibles (con sus fotos),
// - robots.txt que deja afuera el panel y apunta al sitemap,
// - los datos estructurados de la inmobiliaria (RealEstateAgent + WebSite) dentro del index.html.
//
// La dirección del sitio sale de SITE_URL (por ejemplo https://demo.seogrowthers.com);
// si no está, de la dirección de producción de Vercel, y si no, de BRAND.domain.
// Con SEO_NOINDEX=1 el robots.txt bloquea todo (útil para un demo que no debe aparecer en Google).
import type { Plugin } from 'vite';
import { MOCK_PROPERTIES } from './services/mockData';
import { isPublished, propertyPath } from './utils/propertySeo';
import { indexablePages, organizationJsonLd, siteOrigin } from './utils/siteSeo';

const xml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const abs = (url: string, origin: string) => (/^https?:/.test(url) ? url : `${origin}${url.startsWith('/') ? '' : '/'}${url}`);

export const buildSitemap = (origin: string, today = new Date().toISOString().slice(0, 10)) => {
  const pages = indexablePages().map(
    (p) => `  <url>\n    <loc>${xml(origin + p.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority.toFixed(1)}</priority>\n  </url>`
  );
  const listings = MOCK_PROPERTIES.filter(isPublished).map((p) => {
    const images = [p.seo?.thumbnail || p.imageUrl, ...(p.images || [])]
      .filter((i, idx, all): i is string => !!i && !i.startsWith('data:') && all.indexOf(i) === idx)
      .slice(0, 10)
      .map((i) => `    <image:image>\n      <image:loc>${xml(abs(i, origin))}</image:loc>\n    </image:image>`);
    return [
      '  <url>',
      `    <loc>${xml(origin + propertyPath(p))}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      '    <changefreq>weekly</changefreq>',
      `    <priority>${p.status === 'available' ? '0.8' : '0.5'}</priority>`,
      ...images,
      '  </url>',
    ].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...pages,
    ...listings,
    '</urlset>',
    '',
  ].join('\n');
};

export const buildRobots = (origin: string, noindex = false) =>
  noindex
    ? ['# Sitio de demostración: no indexar.', 'User-agent: *', 'Disallow: /', ''].join('\n')
    : [
        'User-agent: *',
        'Allow: /',
        'Disallow: /panel',
        'Disallow: /ingresar',
        'Disallow: /api/',
        '',
        `Sitemap: ${origin}/sitemap.xml`,
        '',
      ].join('\n');

export const seoPlugin = (env: Record<string, string | undefined>): Plugin => {
  const origin = siteOrigin(env);
  const noindex = env.SEO_NOINDEX === '1' || env.SEO_NOINDEX === 'true';
  return {
    name: 'inmobiliaria-seo',
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          attrs: { type: 'application/ld+json', 'data-seo': 'inmobiliaria' },
          children: JSON.stringify(organizationJsonLd(origin)),
          injectTo: 'head',
        },
        ...(noindex ? [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow', 'data-seo': 'noindex' }, injectTo: 'head' as const }] : []),
      ];
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0];
        if (path === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.end(buildSitemap(origin));
        } else if (path === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(buildRobots(origin, noindex));
        } else next();
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap(origin) });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobots(origin, noindex) });
    },
  };
};
