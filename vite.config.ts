import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { seoPlugin } from './seo.plugin';

// Dirección pública del sitio para las etiquetas Open Graph (las redes piden URLs absolutas).
// En Vercel se toma sola del dominio de producción; en otro hosting, definí SITE_URL.
const siteUrl = (env: Record<string, string>) => {
  const raw = env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'localhost:3000';
  return (raw.startsWith('http') ? raw : `https://${raw}`).replace(/\/+$/, '');
};

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
        // sitemap.xml, robots.txt y datos estructurados de la inmobiliaria, con la misma dirección.
        seoPlugin({ ...process.env, ...env, SITE_URL: siteUrl(env) }),
        {
          name: 'site-url',
          transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl(env)),
        },
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        rollupOptions: {
          output: {
            manualChunks: {
              'vendor-react': ['react', 'react-dom'],
              'vendor-motion': ['motion'],
              'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
              'vendor-charts': ['recharts'],
              'vendor-icons': ['lucide-react'],
            }
          }
        }
      }
    };
});
