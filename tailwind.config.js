/** Estilos de Tailwind compilados en el build (antes se cargaban desde cdn.tailwindcss.com). */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './*.{ts,tsx}', './components/**/*.{ts,tsx}', './config/**/*.ts', './services/**/*.ts', './utils/**/*.ts'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Tonos intermedios que usan los componentes y que Tailwind no trae por defecto.
        // Sin estas definiciones esas clases no generan estilos (por ejemplo,
        // tarjetas que quedaban claras en modo oscuro con texto blanco encima).
        gray: {
          105: '#f1f2f4', 150: '#eceef1', 250: '#dcdfe4', 350: '#b8bec7', 405: '#99a1ad',
          450: '#848c99', 550: '#5b6473', 555: '#596271', 650: '#465061', 750: '#2c3645',
          805: '#1e2735', 850: '#18212f',
        },
        slate: { 150: '#e9eef4', 350: '#afbccc', 850: '#172033' },
        emerald: { 52: '#effdf6', 150: '#bbf5d9', 250: '#86ebc0', 405: '#30c98e', 750: '#05664b' },
        green: { 150: '#c8f5d6', 650: '#178a43' },
        amber: { 405: '#f9b52b' },
        red: { 52: '#fff0f0', 650: '#d42020' },
        blue: {
          50: '#ecfeff',
          52: '#f0fdff',
          100: '#cffafe',
          105: '#d9fbff',
          150: '#b9f6fd',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          650: '#0b88a8',
          450: '#16c4e1',
          700: '#0c7c99',
          705: '#0c7792',
          800: '#155e75', // tono más oscuro para hover
          900: '#0e7490', // color principal de la marca (cyan SEO Growthers)
          950: '#083344',
          955: '#062a38',
        },
        // Acento de la marca: el cyan brillante de la flecha del logo.
        // Los tonos 300-800 son fondos brillantes: llevan texto oscuro (blue-950).
        accent: {
          50: '#ecfeff',
          52: '#f0fdff',
          100: '#cffafe',
          105: '#d9fbff',
          150: '#b9f6fd',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#33ddf5',
          405: '#2bdaf3',
          500: '#00d8f2',
          600: '#00c8e3',
          650: '#00bcd6',
          700: '#00acc5',
          800: '#0095ab',
          900: '#0e5a6e',
          950: '#082f3a',
        }
      }
    }
  }
};
