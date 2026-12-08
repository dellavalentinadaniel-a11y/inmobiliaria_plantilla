# Plantilla de sitio para inmobiliarias

Sitio web completo para una inmobiliaria: catálogo de propiedades con buscador y mapa, ficha de cada propiedad, páginas institucionales (nosotros, contacto, trabajá con nosotros, blog, legales) y un **panel de control** con CRM, agenda de visitas, editor de propiedades y perfiles de agentes.

Hoy el demo está armado con la marca **SEO Growthers** y 30 propiedades ficticias en Neuquén. Esta guía explica cómo pasarlo a otra inmobiliaria y cómo publicarlo.

- [Arrancar en tu compu](#arrancar-en-tu-compu)
- [1. Marca: `config/brand.ts`](#1-marca-configbrandts)
- [2. Colores](#2-colores)
- [3. Logo, favicon y textos del `<head>`](#3-logo-favicon-y-textos-del-head)
- [4. Propiedades](#4-propiedades)
- [5. Agentes, oficinas y blog](#5-agentes-oficinas-y-blog)
- [6. Testimonios y otros textos fijos](#6-testimonios-y-otros-textos-fijos)
- [7. Publicar en Vercel](#7-publicar-en-vercel)
- [Qué es solo demo y qué falta para producción](#qué-es-solo-demo-y-qué-falta-para-producción)
- [Checklist para una inmobiliaria nueva](#checklist-para-una-inmobiliaria-nueva)

---

## Arrancar en tu compu

Necesitás Node 20 o más nuevo.

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:3000
npm run build      # genera la versión final en dist/
npm run preview    # sirve dist/ para revisarla antes de publicar
```

El sitio está hecho con React 19 + Vite + TypeScript. Los estilos son de Tailwind, que se carga desde su CDN con la configuración que está dentro de `index.html`.

Para entrar al panel tocá **Ingresar** en el menú. En el demo **cualquier email y contraseña sirven**: el email elige qué agente queda logueado (si coincide con el email de un agente de `services/mockData.ts`, entrás con su perfil).

---

## 1. Marca: `config/brand.ts`

Casi todo lo que identifica a la inmobiliaria sale de este único archivo. Header, footer, contacto, botón de WhatsApp, mapas, legales, emails de formularios y el prefijo con el que se guardan los datos en el navegador lo leen de acá.

| Campo | Para qué sirve | Ejemplo |
|---|---|---|
| `name` | Nombre comercial que aparece en los textos | `'Inmobiliaria Patagonia'` |
| `wordmark` | Primera línea del logotipo (en mayúsculas) | `'PATAGONIA'` |
| `wordmarkTagline` | Segunda línea del logotipo, más chica | `'propiedades'` |
| `monogram` | Iniciales del isotipo dibujado (si no hay `logoUrl`) | `'IP'` |
| `logoUrl` | Ruta del logo dentro de `public/`. Vacío = se usa el isotipo dibujado | `'/brand/logo.png'` |
| `slug` | Prefijo de las claves de `localStorage` y de los IDs. **Cambialo por cada cliente** así los datos de un demo no se mezclan con otro en el mismo navegador | `'patagonia'` |
| `siteTitle` | Título de la pestaña del navegador | `'Inmobiliaria Patagonia - Neuquén'` |
| `domain` | Dominio del sitio | `'inmopatagonia.com.ar'` |
| `emails.info / contact / privacy / jobs` | Emails que se muestran en contacto, legales y "Trabajá con nosotros" | `'info@…'` |
| `phone.display` | Teléfono tal como se ve en pantalla | `'+54 299 123-4567'` |
| `phone.href` | El mismo teléfono para enlaces `tel:` (sin espacios ni guiones) | `'+542991234567'` |
| `whatsapp` | Número de WhatsApp solo con dígitos, formato internacional. En Argentina: `54` + `9` + característica + número | `'5492991234567'` |
| `address.street / city` | Dirección que se muestra en contacto y footer | |
| `address.mapQuery` | Texto que se busca en Google Maps para el mapa de contacto | `'Neuquén, Argentina'` |
| `social.facebook / instagram` | Enlaces a redes. **Dejá el valor vacío para ocultar el ícono** | |
| `botName` | Nombre del asistente virtual | `'PatagoniaBot'` |

> Ojo: el teléfono y el WhatsApp de `BRAND` también se usan como teléfono de los agentes y oficinas de ejemplo en `services/mockData.ts`. Si cargás los teléfonos reales de cada agente, reemplazalos ahí.

---

## 2. Colores

La paleta está en `index.html`, dentro del bloque `tailwind.config`. Hay dos escalas:

- **`blue`**: es el color principal de la marca (aunque se llame "blue", hoy es cyan). Se usa en títulos, enlaces, botones secundarios y fondos oscuros. El tono **`900`** es el color de marca principal y el `800` su versión hover.
- **`accent`**: el color de los botones de acción (CTA). Los tonos `300` a `800` son brillantes y llevan texto oscuro encima (`blue-950`).

Para cambiar los colores, reemplazá los valores hexadecimales de las dos escalas manteniendo el orden de claro (`50`) a oscuro (`950`). No hace falta tocar los componentes. Herramientas como [uicolors.app](https://uicolors.app) generan la escala completa a partir de un solo color.

El rojo queda reservado para errores, el corazón de favoritos y el mapa de calor, así que no hace falta cambiarlo.

Revisá siempre el resultado en **modo claro y en modo oscuro** (botón de luna en el header): un color muy claro puede quedar sin contraste sobre fondo blanco.

---

## 3. Logo, favicon y textos del `<head>`

Los archivos de marca están en `public/brand/`:

| Archivo | Uso |
|---|---|
| `logo.png` | Logo del header y footer (el que apunta `logoUrl`) |
| `favicon.png` | Ícono de la pestaña |
| `apple-touch-icon.png` | Ícono al guardar el sitio en el celular |
| `property-placeholder.svg` | Imagen de reemplazo cuando una propiedad no tiene foto |

Reemplazalos por los del cliente con el mismo nombre (o cambiá `logoUrl`). Para el logo conviene un PNG o SVG con fondo transparente, que se lea bien sobre fondo claro y oscuro.

En `index.html` también hay textos fijos que **no** salen de `brand.ts` y hay que editar a mano: `<title>`, `meta description` y las etiquetas `og:` (lo que se ve al compartir el link en WhatsApp o redes).

---

## 4. Propiedades

Las propiedades de ejemplo están en **`services/mockData.ts`**, en la lista `MOCK_PROPERTIES`. Cada propiedad tiene esta forma (el tipo completo está en `types.ts`):

```ts
{
  id: 'casa-santa-genoveva-moderna',   // único, sin espacios
  title: 'Casa moderna con pileta en Santa Genoveva',
  price: 245000,
  currency: 'USD',                     // 'USD' o 'ARS'
  type: 'House',                       // 'House' | 'Apartment' | 'Condo' | 'Land'
  operation: 'Sale',                   // 'Sale' (venta) o 'Rent' (alquiler)
  location: 'Santa Genoveva, Neuquén Capital',  // barrio, ciudad: lo usa el buscador
  address: 'Leguizamón 1450',
  coordinates: { lat: -38.945909, lng: -68.081793 },  // para el mapa
  beds: 3, baths: 2, sqft: 210,        // sqft = metros cuadrados
  imageUrl: 'https://…',               // foto principal
  images: ['https://…', '…'],          // galería
  description: '…',
  features: ['Pileta', 'Parrilla'],
  agent: { name: 'Camila Rodríguez', photo: '…', phone: BRAND.phone.display },
  status: 'available',
}
```

Cómo reemplazarlas:

1. Borrá las propiedades de ejemplo y cargá las del cliente con el mismo formato. Las 30 actuales son **ficticias** (direcciones y precios inventados, fotos de Unsplash).
2. Para las coordenadas: en Google Maps, clic derecho sobre el lugar y copiá los dos números (`lat`, `lng`).
3. Las fotos pueden ser enlaces externos o archivos dentro de `public/` (por ejemplo `public/propiedades/casa1.jpg` → `'/propiedades/casa1.jpg'`). Usá imágenes de unos 1200 px de ancho para que el sitio cargue rápido.
4. `agent.name` tiene que coincidir con el `name` de un agente de `MOCK_AGENTS` para que la ficha muestre su perfil completo.
5. Los campos opcionales de SEO (`seo.metaTitle`, `seo.metaDescription`, `seo.slug`, miniatura, texto alternativo de fotos), etiquetas, requisitos y visibilidad se pueden cargar acá o desde el editor del panel. Cada propiedad tiene su propia dirección en `/propiedades/<slug>`.

Las etiquetas y requisitos que ofrece el editor por defecto están en `services/propertyCatalog.ts` (`DEFAULT_TAGS` y `DEFAULT_REQUIREMENTS`). Los emprendimientos están en `MOCK_DEVELOPMENTS`, en el mismo archivo.

---

## 5. Agentes, oficinas y blog

Todo en `services/mockData.ts`:

- **`MOCK_AGENTS`**: el equipo. Nombre, puesto, email, teléfono, WhatsApp, foto, descripción, oficina, profesión y qué datos se muestran públicamente (`visibilitySettings`). El **email** es el que se usa para "loguearse" como ese agente en el demo. Los primeros 5 agentes son los que usa el CRM del panel (`services/crmStore.ts`).
- **`MOCK_OFFICES`**: sucursales con dirección, teléfono, email y foto.
- **`MOCK_BLOG_POSTS`**: notas del blog.

Cada agente también puede editar su perfil desde **Mi perfil** en el panel (se abre al iniciar sesión): foto, puesto, contacto y redes. Esos cambios se ven en las fichas de las propiedades, pero en el demo quedan guardados **solo en ese navegador** (ver abajo).

---

## 6. Testimonios y otros textos fijos

Algunos textos están escritos directamente en los componentes y hay que revisarlos a mano para cada cliente:

| Archivo | Qué tiene |
|---|---|
| `components/Testimonials.tsx` | Reseñas de clientes (son ficticias: reemplazalas por reseñas reales del cliente o sacá la sección) |
| `components/Hero.tsx` | Título y bajada de la portada |
| `components/AboutUs.tsx` | Historia, valores y números de la empresa |
| `components/Services.tsx` | Servicios que ofrece la inmobiliaria |
| `components/ContactPage.tsx`, `WorkWithUs.tsx` | Textos de contacto y búsqueda de personal |
| `components/LegalPages.tsx` | Términos y privacidad (revisar con el cliente: nombran la ciudad y la empresa) |
| `components/BuyPage.tsx`, `PropertyDetail.tsx`, `PropertySeoHead.tsx` | Menciones a Neuquén en textos de búsqueda y SEO |

Si el cliente no está en Neuquén, buscá "Neuquén" en todo el proyecto y reemplazalo por su ciudad o zona.

---

## 7. Publicar en Vercel

El repo ya incluye `vercel.json`, que hace que las direcciones `/propiedades/<slug>` funcionen al recargar la página.

1. Entrá a [vercel.com](https://vercel.com), **Add New → Project** e importá el repositorio de GitHub.
2. Vercel detecta Vite solo. Dejá:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Variables de entorno (**Settings → Environment Variables**): para el demo **no hace falta ninguna**. Solo cargalas si activás Firebase (ver abajo).
4. **Deploy.** Cada push a `main` publica una versión nueva, y cada pull request genera una vista previa con su propio link.
5. Dominio propio: **Settings → Domains**, agregás el dominio del cliente y cargás en su proveedor de DNS los registros que te indica Vercel.

Para mostrar la plantilla a varias inmobiliarias, lo más simple es un proyecto de Vercel por cliente (o una rama por cliente con su `brand.ts`), cada uno con su `slug` distinto.

---

## Qué es solo demo y qué falta para producción

Hoy el sitio funciona **sin base de datos ni backend**. Es ideal para mostrar, pero no para que una inmobiliaria lo use en serio.

### Qué guarda el demo y dónde

Todo lo que se cambia desde el panel se guarda en el **`localStorage` del navegador**, con claves que empiezan con el `slug` de la marca:

| Clave | Qué guarda |
|---|---|
| `<slug>-property-edits` | Altas, ediciones y bajas de propiedades hechas en el panel |
| `<slug>-property-catalog` | Etiquetas y requisitos personalizados |
| `<slug>-agent-profiles` | Cambios en "Mi perfil" de cada agente |
| `<slug>-session-agent` | Qué agente está logueado |
| `<slug>-crm-demo` | Clientes, consultas, visitas, operaciones y formularios del CRM |
| `<slug>-cookie-consent` | Si el visitante aceptó cookies |

Esto significa que:

- **Los cambios los ve solo quien los hizo, en ese navegador.** Otro agente u otro visitante sigue viendo los datos originales.
- Si se borran los datos del navegador (o se abre en modo incógnito), todo vuelve al estado inicial.
- El **login no valida nada**: cualquier email y contraseña entran al panel.
- Los **formularios del sitio** (contacto, tasación, publicá tu propiedad, newsletter) cargan la consulta en el CRM del demo, pero **no envían ningún email** ni le avisan a nadie.
- Las fotos que se suben desde el panel se guardan dentro del navegador, que tiene poco espacio: si no entran, se descartan.
- El **chat en vivo con Telegram** necesita el servidor de `server.ts` (WebSocket). En Vercel el sitio se publica como estático, así que ese chat no funciona ahí aunque se carguen las variables de Telegram.

Para volver el demo a cero: el CRM del panel tiene el botón **Reiniciar datos de la demo**; para el resto (propiedades y perfiles), borrá los datos del sitio desde el navegador.

### Qué haría falta para un cliente real

El código ya tiene la base para usar **Firebase** (Firestore para datos y Auth para usuarios), pero está apagado. Para un cliente en producción habría que:

1. **Crear un proyecto en Firebase** para el cliente, con Firestore y Authentication (email y contraseña) activados.
2. **Cargar las variables** de `.env.example` (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`) en un archivo `.env.local` y en las variables de entorno de Vercel.
3. **Activar Firestore** en `services/dataService.ts` cambiando `USE_FIRESTORE = false` a `true`. Con eso propiedades, emprendimientos, agentes y blog se leen de la base.
4. **Cargar los datos iniciales**: la pantalla de login tiene un botón que copia los datos de `mockData.ts` a Firestore (`services/seedService.ts`). Usarlo una sola vez, porque agrega sin borrar lo que ya hay.
5. **Login real**: conectar `components/Login.tsx` con Firebase Auth (hoy solo simula el ingreso) y proteger el panel para que solo entren usuarios dados de alta.
6. **Reglas de seguridad**: ajustar `firestore.rules` para que solo los agentes logueados puedan escribir (hoy la escritura está cerrada) y publicarlas con la consola o la CLI de Firebase.
7. **Pasar a la base lo que hoy está en el navegador**: el CRM (`services/crmStore.ts`), los perfiles de agentes (`services/agentProfiles.ts`) y el catálogo de etiquetas/requisitos (`services/propertyCatalog.ts`) siguen usando `localStorage` aunque se active Firestore; hay que migrarlos a colecciones.
8. **Fotos**: subirlas a Firebase Storage (u otro servicio de imágenes) en lugar de guardarlas en el navegador.
9. **Avisos de formularios**: que cada consulta llegue por email o WhatsApp al agente (por ejemplo con una Cloud Function o un servicio como Resend o Formspree).
10. **Chat en vivo** (opcional): publicar `server.ts` en un servicio que soporte un servidor Node con WebSocket (Render, Railway, Fly.io, etc.) y cargar las variables de Telegram.
11. **Textos legales** revisados por el cliente y **reseñas reales** en lugar de las de ejemplo.

---

## Checklist para una inmobiliaria nueva

- [ ] `config/brand.ts`: nombre, logotipo, `slug` nuevo, dominio, emails, teléfono, WhatsApp, dirección, redes, nombre del bot
- [ ] `index.html`: escalas de color `blue` y `accent`, `<title>`, descripción y etiquetas `og:`
- [ ] `public/brand/`: logo, favicon, ícono para celular
- [ ] `services/mockData.ts`: propiedades, emprendimientos, agentes, oficinas y blog
- [ ] `components/Testimonials.tsx`: reseñas reales o sacar la sección
- [ ] Textos de portada, nosotros, servicios y legales
- [ ] Buscar "Neuquén" si el cliente está en otra zona
- [ ] Revisar en celular y escritorio, en modo claro y oscuro
- [ ] Publicar en Vercel y conectar el dominio
- [ ] Si va a producción: Firebase, login real y avisos de formularios (ver sección anterior)
