import { Property, Development, Agent, Office, BlogPost } from '../types';
import { BRAND } from '../config/brand';

export const MOCK_PROPERTIES: Property[] = [
  {
    id: '1',
    title: 'Moderno Apartamento en Palermo Hollywood',
    price: 250000,
    currency: 'USD',
    type: 'Apartment',
    operation: 'Sale',
    location: 'Palermo, Buenos Aires',
    coordinates: { lat: -34.586200, lng: -58.432600 },
    beds: 2,
    baths: 2,
    sqft: 85,
    imageUrl: 'https://picsum.photos/800/600?random=1',
    images: [
      'https://picsum.photos/800/600?random=1',
      'https://picsum.photos/800/600?random=101',
      'https://picsum.photos/800/600?random=102',
      'https://picsum.photos/800/600?random=103',
      'https://picsum.photos/800/600?random=104'
    ],
    description: 'Espectacular unidad con vista abierta, amenities de lujo y ubicación privilegiada cerca de los mejores restaurantes.',
    features: ['Piscina', 'Gimnasio', 'Seguridad 24hs', 'Balcón Aterrazado'],
    agent: {
      name: 'Camila Rodriguez',
      photo: 'https://picsum.photos/100/100?random=10',
      phone: '+54 11 1234 5678'
    },
    status: 'available'
  },
  {
    id: '2',
    title: 'Casa Minimalista en Barrio Cerrado',
    price: 450000,
    currency: 'USD',
    type: 'House',
    operation: 'Sale',
    location: 'Nordelta, Tigre',
    coordinates: { lat: -34.422300, lng: -58.628800 },
    beds: 4,
    baths: 3,
    sqft: 280,
    imageUrl: 'https://picsum.photos/800/600?random=2',
    images: [
      'https://picsum.photos/800/600?random=2',
      'https://picsum.photos/800/600?random=201',
      'https://picsum.photos/800/600?random=202',
      'https://picsum.photos/800/600?random=203'
    ],
    description: 'Diseño de autor, amplios ventanales, jardín parquizado con riego automático y piscina climatizada.',
    features: ['Jardín', 'Piscina', 'Cochera Doble', 'Parrilla'],
    agent: {
      name: 'Martin Perez',
      photo: 'https://picsum.photos/100/100?random=11',
      phone: '+54 11 8765 4321'
    },
    status: 'available'
  },
  {
    id: '3',
    title: 'Oficina Luminosa Centro',
    price: 1200,
    currency: 'USD',
    type: 'Condo',
    operation: 'Rent',
    location: 'Microcentro, Buenos Aires',
    coordinates: { lat: -34.603700, lng: -58.381600 },
    beds: 0,
    baths: 1,
    sqft: 45,
    imageUrl: 'https://picsum.photos/800/600?random=3',
    images: [
      'https://picsum.photos/800/600?random=3',
      'https://picsum.photos/800/600?random=301',
      'https://picsum.photos/800/600?random=302'
    ],
    description: 'Oficina lista para entrar, aire acondicionado central, piso técnico y excelente acceso a transporte. Ideal para consultorio o estudio profesional.',
    features: ['Seguridad', 'Aire Acondicionado', 'Ascensor', 'Cerca de subte', 'Recepción'],
    agent: {
      name: 'Sofia Martinez',
      photo: 'https://picsum.photos/100/100?random=12',
      phone: '+54 11 2222 3333'
    },
    status: 'available'
  },
  {
    id: '4',
    title: 'Duplex Renovado en Belgrano',
    price: 320000,
    currency: 'USD',
    type: 'Apartment',
    operation: 'Sale',
    location: 'Belgrano, Buenos Aires',
    coordinates: { lat: -34.561200, lng: -58.459000 },
    beds: 3,
    baths: 2,
    sqft: 120,
    imageUrl: 'https://picsum.photos/800/600?random=4',
    images: [
      'https://picsum.photos/800/600?random=4',
      'https://picsum.photos/800/600?random=401',
      'https://picsum.photos/800/600?random=402',
      'https://picsum.photos/800/600?random=403'
    ],
    description: 'Excelente duplex con terraza propia, muy luminoso y silencioso. Cocina integrada y lavadero independiente.',
    features: ['Terraza', 'Lavadero', 'Luminoso', 'Cerca de Subte'],
    agent: {
      name: 'Lucas Gomez',
      photo: 'https://picsum.photos/100/100?random=13',
      phone: '+54 11 4444 5555'
    },
    status: 'available'
  },
  {
    id: '5',
    title: 'Casona Antigua Reciclada',
    price: 550000,
    currency: 'USD',
    type: 'House',
    operation: 'Sale',
    location: 'San Telmo, Buenos Aires',
    coordinates: { lat: -34.621500, lng: -58.374000 },
    beds: 5,
    baths: 4,
    sqft: 350,
    imageUrl: 'https://picsum.photos/800/600?random=5',
    images: [
      'https://picsum.photos/800/600?random=5',
      'https://picsum.photos/800/600?random=501',
      'https://picsum.photos/800/600?random=502',
      'https://picsum.photos/800/600?random=503',
      'https://picsum.photos/800/600?random=504'
    ],
    description: 'Joya arquitectónica en el corazón de San Telmo. Pisos de pinotea, techos altos y patio central.',
    features: ['Patio', 'Histórico', 'Techos Altos', 'Sótano'],
    agent: {
      name: 'Elena Quintero',
      photo: 'https://picsum.photos/100/100?random=14',
      phone: '+54 11 6666 7777'
    },
    status: 'available'
  },
  {
    id: '6',
    title: 'Monoambiente Moderno',
    price: 500,
    currency: 'USD',
    type: 'Apartment',
    operation: 'Rent',
    location: 'Villa Crespo, Buenos Aires',
    coordinates: { lat: -34.599000, lng: -58.442000 },
    beds: 1,
    baths: 1,
    sqft: 35,
    imageUrl: 'https://picsum.photos/800/600?random=6',
    images: [
      'https://picsum.photos/800/600?random=6',
      'https://picsum.photos/800/600?random=601'
    ],
    description: 'Ideal para estudiantes o primera vivienda. Edificio con laundry, SUM, seguridad y excelente ubicación en Villa Crespo.',
    features: ['SUM', 'Laundry', 'Balcón', 'Bajas Expensas', 'Seguridad 24hs'],
    agent: {
      name: 'Javier Lopez',
      photo: 'https://picsum.photos/100/100?random=15',
      phone: '+54 11 8888 9999'
    },
    status: 'available'
  },
  {
    id: '7',
    title: 'Piso Señorial en Recoleta',
    price: 600000,
    currency: 'USD',
    type: 'Apartment',
    operation: 'Sale',
    location: 'Recoleta, Buenos Aires',
    coordinates: { lat: -34.588800, lng: -58.390000 },
    beds: 4,
    baths: 3,
    sqft: 200,
    imageUrl: 'https://picsum.photos/800/600?random=7',
    images: [
      'https://picsum.photos/800/600?random=7',
      'https://picsum.photos/800/600?random=701',
      'https://picsum.photos/800/600?random=702'
    ],
    description: 'Departamento de categoría con gran recepción, pisos de roble y detalles de época.',
    features: ['Cochera', 'Seguridad 24hs', 'Dependencia', 'Balcón'],
    agent: {
      name: 'Elena Quintero',
      photo: 'https://picsum.photos/100/100?random=14',
      phone: '+54 11 6666 7777'
    },
    status: 'available'
  },
  {
    id: '8',
    title: 'Chalet Clásico en Olivos',
    price: 380000,
    currency: 'USD',
    type: 'House',
    operation: 'Sale',
    location: 'Olivos, GBA Norte',
    coordinates: { lat: -34.502000, lng: -58.485000 },
    beds: 3,
    baths: 2,
    sqft: 180,
    imageUrl: 'https://picsum.photos/800/600?random=8',
    images: [
      'https://picsum.photos/800/600?random=8',
      'https://picsum.photos/800/600?random=801'
    ],
    description: 'Casa con jardín arbolado y mucha luz. Excelente ubicación residencial.',
    features: ['Jardín', 'Parrilla', 'Cochera'],
    agent: {
      name: 'Martin Perez',
      photo: 'https://picsum.photos/100/100?random=11',
      phone: '+54 11 8765 4321'
    },
    status: 'available'
  },
  {
    id: '9',
    title: 'Departamento ideal pareja',
    price: 700,
    currency: 'USD',
    type: 'Apartment',
    operation: 'Rent',
    location: 'Caballito, Buenos Aires',
    coordinates: { lat: -34.618600, lng: -58.441000 },
    beds: 2,
    baths: 1,
    sqft: 55,
    imageUrl: 'https://picsum.photos/800/600?random=9',
    images: [
      'https://picsum.photos/800/600?random=9',
      'https://picsum.photos/800/600?random=901'
    ],
    description: 'Muy cómodo, cerca de subte Línea A y parque Rivadavia. Edificio con terraza y parrilla de uso común.',
    features: ['Balcón', 'Cocina equipada', 'Luminoso', 'Terraza', 'Parrilla'],
    agent: {
      name: 'Lucas Gomez',
      photo: 'https://picsum.photos/100/100?random=13',
      phone: '+54 11 4444 5555'
    },
    status: 'available'
  },
  {
    id: 'duplex-roca-1300',
    title: 'Duplex en alquiler – Calle Roca 1300, Neuquén',
    price: 2200000,
    currency: 'ARS',
    type: 'House',
    operation: 'Rent',
    location: 'Centro Oeste, Neuquén',
    coordinates: { lat: -38.951600, lng: -68.064100 },
    beds: 2,
    baths: 2,
    sqft: 110,
    imageUrl: 'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-20-at-13.25.53.jpeg',
    images: [
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-20-at-13.25.53.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-20-at-13.25.52.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-20-at-13.25.51.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-20-at-13.25.50.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-20-at-13.25.49.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-20-at-13.25.48.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-20-at-13.25.47.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-20-at-13.25.46.jpeg'
    ],
    description: 'Excelente duplex en alquiler ubicado estratégicamente en calle Roca 1300, en el Área Centro Oeste de Neuquén Capital. Cuenta con dos amplios dormitorios y un espacio adicional de oficina que ofrece la posibilidad de acondicionarlo como un dormitorio pequeño. Dispone de un toilette de recepción y un baño completo en planta alta. Cocina independiente totalmente equipada, comedor diario, living luminoso, garage privado y un cómodo balcón al frente.',
    features: ['Dos Dormitorios', 'Oficina / Estudio', 'Toilette', 'Baño completo', 'Cocina', 'Comedor', 'Living', 'Garage', 'Balcón', 'Excelente Ubicación'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'dpto-tucuman-71',
    title: 'Departamento un dormitorio – Neuquen',
    price: 1100000,
    currency: 'ARS',
    type: 'Apartment',
    operation: 'Rent',
    location: 'Centro, Neuquén',
    coordinates: { lat: -38.951200, lng: -68.058500 },
    beds: 1,
    baths: 1,
    sqft: 50,
    imageUrl: 'https://roospropiedades.com.ar/wp-content/uploads/2024/10/WhatsApp-Image-2018-10-01-at-17.06.38-2.jpeg',
    images: [
      'https://roospropiedades.com.ar/wp-content/uploads/2024/10/WhatsApp-Image-2018-10-01-at-17.06.38-2.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2024/10/WhatsApp-Image-2018-10-01-at-17.06.39-1.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2024/10/WhatsApp-Image-2018-10-01-at-17.06.38-1.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2024/10/WhatsApp-Image-2018-10-01-at-17.06.39-2.jpeg'
    ],
    description: 'Departamento de un dormitorio en alquiler ubicado en Tucumán 71, en la Zona Centro de Neuquén Capital. Cuenta con un baño completo, living comedor luminoso, cocina integrada, balcón al contrafrente y calefacción por caldera individual. Sin cochera.',
    features: ['Un Dormitorio', 'Un Baño Completo', 'Balcón', 'Calefacción por Caldera', 'Contrafrente', 'Zona Centro'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'duplex-matheu-251',
    title: 'Duplex Dos Dormitorios',
    price: 1200000,
    currency: 'ARS',
    type: 'House',
    operation: 'Rent',
    location: 'Centro, Neuquén',
    coordinates: { lat: -38.948000, lng: -68.056000 },
    beds: 2,
    baths: 2,
    sqft: 85,
    imageUrl: 'https://roospropiedades.com.ar/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-06-at-14.10.38-2.jpeg',
    images: [
      'https://roospropiedades.com.ar/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-06-at-14.10.38-2.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-06-at-14.10.39-2.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-06-at-14.10.38-1.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-06-at-14.10.39-1.jpeg'
    ],
    description: 'Excelente duplex de dos dormitorios ubicado estratégicamente en calle Matheu Domingo N° 251, Neuquén Capital. En planta baja cuenta con cocina, living comedor, baño de servicio/toilette, patio pequeño y entrada para auto. El primer piso posee dos acogedores dormitorios y un baño completo. Ubicación inmejorable a solo una cuadra del hipermercado COTO y dos cuadras de la Avenida Argentina.',
    features: ['Dos Dormitorios', 'Baño de servicio', 'Patio Pequeño', 'Entrada para auto', 'Cerca de Hipermercado COTO', 'Dos cuadras de Av. Argentina'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'duplex-pilar-3921',
    title: 'Duplex – tres dormitorios',
    price: 1400000,
    currency: 'ARS',
    type: 'House',
    operation: 'Rent',
    location: 'Canal V, Neuquén',
    coordinates: { lat: -38.958000, lng: -68.125000 },
    beds: 3,
    baths: 2,
    sqft: 115,
    imageUrl: 'https://roospropiedades.com.ar/wp-content/uploads/2024/05/WhatsApp-Image-2024-05-27-at-15.19.08.jpeg',
    images: [
      'https://roospropiedades.com.ar/wp-content/uploads/2024/05/WhatsApp-Image-2024-05-27-at-15.19.08.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2024/05/WhatsApp-Image-2024-05-27-at-15.19.12.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2024/05/WhatsApp-Image-2024-05-27-at-15.19.09.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2024/05/WhatsApp-Image-2024-05-27-at-15.19.10.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2024/05/WhatsApp-Image-2024-05-27-at-15.19.11.jpeg'
    ],
    description: 'Hermoso y amplio duplex de tres dormitorios ubicado en la calle Pilar 3921, en el barrio Canal V, Neuquén Capital. Cuenta con dos baños completos, cocina equipada, living acogedor y cochera privada. Ideal para familias que busquen tranquilidad y comodidad en una zona residencial estupenda.',
    features: ['Tres Dormitorios', 'Dos Baños', 'Cochera', 'Canal V', 'Ubicación Residencial', 'Amplitud y Luminosidad'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'dpto-carlos-h-rodriguez',
    title: 'Dpto Carlos H Rodriguez',
    price: 1150000,
    currency: 'ARS',
    type: 'Apartment',
    operation: 'Rent',
    location: 'Centro, Neuquén',
    coordinates: { lat: -38.951500, lng: -68.062000 },
    beds: 1,
    baths: 1,
    sqft: 48,
    imageUrl: 'https://picsum.photos/800/600?random=88',
    images: [
      'https://picsum.photos/800/600?random=88',
      'https://picsum.photos/800/600?random=89',
      'https://picsum.photos/800/600?random=90'
    ],
    description: 'Departamento en alquiler ubicado sobre calle Carlos H Rodriguez 524, en el prestigioso microcentro de Neuquén Capital. Excelente unidad de un dormitorio con cocina comedor, baño de servicio completo y servicio de seguridad disponible. Ideal por su excelente conectividad a todos los centros comerciales y administrativos de la ciudad.',
    features: ['Un Dormitorio', 'Cocina Comedor', 'Un Baño', 'Seguridad', 'Zona Centro', 'Ideal Estudiantes/Profesionales'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'terreno-villa-maria',
    title: 'Terreno listo para construir – Neuquén',
    price: 80000,
    currency: 'USD',
    type: 'Land',
    operation: 'Sale',
    location: 'Villa María, Neuquén',
    coordinates: { lat: -38.9620, lng: -68.0515 },
    beds: 0,
    baths: 0,
    sqft: 271,
    imageUrl: 'https://picsum.photos/800/600?random=111',
    images: [
      'https://picsum.photos/800/600?random=111',
      'https://picsum.photos/800/600?random=112',
      'https://picsum.photos/800/600?random=113'
    ],
    description: 'Se vende excelente terreno de 271,3 m², ubicado en el Barrio Villa María, una zona estratégica que combina entorno residencial y comercial. Ubicación en San Pedro 1348 – Neuquén – Listo para construir. Cuenta con VEP vigente, permisos aprobados, escritura al día, movimiento de suelo y compactación ya realizado.',
    features: ['Listo para Construir', 'VEP Vigente', 'Permisos Aprobados', 'Escritura al día', 'Movimiento de Suelo Hecho', 'Compactación Realizada', 'Barrio Villa María'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'dpto-bouquet-roldan-537',
    title: 'Dpto dos dormitorios – Bouquet Roldan 537, Neuquén',
    price: 135000,
    currency: 'USD',
    type: 'Apartment',
    operation: 'Sale',
    location: 'Centro, Neuquén',
    coordinates: { lat: -38.9502, lng: -68.0691 },
    beds: 2,
    baths: 2,
    sqft: 78,
    imageUrl: 'https://picsum.photos/800/600?random=114',
    images: [
      'https://picsum.photos/800/600?random=114',
      'https://picsum.photos/800/600?random=115',
      'https://picsum.photos/800/600?random=116'
    ],
    description: 'Departamento ubicado en Bouquet Roldán 537, Neuquén. Cuenta con dos dormitorios, dos baños, cocina integrada, un cómodo living comedor muy luminoso, calefacción por losa radiante y un balcón al frente. Incluye cochera privada. El edificio cuenta con ascensor moderno, servicio de limpieza y seguridad en una excelente zona de la ciudad.',
    features: ['Dos Dormitorios', 'Dos Baños', 'Losa Radiante', 'Balcón al frente', 'Cochera privada', 'Ascensor', 'Cerca de Comercios'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'casa-alta-barda-657',
    title: 'Casa: Las Caléndulas 657, Alta Barda',
    price: 185000,
    currency: 'USD',
    type: 'House',
    operation: 'Sale',
    location: 'Alta Barda, Neuquén',
    coordinates: { lat: -38.9312, lng: -68.0652 },
    beds: 3,
    baths: 1,
    sqft: 150,
    imageUrl: 'https://picsum.photos/800/600?random=117',
    images: [
      'https://picsum.photos/800/600?random=117',
      'https://picsum.photos/800/600?random=118',
      'https://picsum.photos/800/600?random=119'
    ],
    description: 'Espectacular casa de tres dormitorios ubicada en calle Las Caléndulas 657, emblemático Barrio Alta Barda de Neuquén Capital. Cuenta con living comedor amplio, cocina integrada de calidad, un baño completo, lavadero independiente, hermoso patio parquizado y parrilla. Posee entrada apta para cuatro o más vehículos. Propiedad muy sólida en una zona súper tranquila y residencial, con un lote de 627 m² y 150 m² cubiertos. Se acepta propiedad de menor valor.',
    features: ['Tres Dormitorios', 'Baño Completo', 'Patio Amplio', 'Parrilla', 'Lote de 627 m2', 'Entrada p/ 4 Vehículos', 'Lavadero Independiente', 'Alta Barda'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'terreno-santa-cruz-345',
    title: 'Terreno en Centro de Neuquén',
    price: 210000,
    currency: 'USD',
    type: 'Land',
    operation: 'Sale',
    location: 'Centro, Neuquén',
    coordinates: { lat: -38.9556, lng: -68.0573 },
    beds: 0,
    baths: 0,
    sqft: 400,
    imageUrl: 'https://picsum.photos/800/600?random=120',
    images: [
      'https://picsum.photos/800/600?random=120',
      'https://picsum.photos/800/600?random=121'
    ],
    description: 'Excelente terreno a la venta en calle Santa Cruz N° 345, en el corazón del Centro Sur de Neuquén Capital. Zona altamente comercial e ideal para desarrolladoras inmobiliarias. Cuenta con unas excelentes medidas de 10x40 metros (400 m² totales) con factibilidad constructiva.',
    features: ['Terreno de 10x40', 'Zona Comercial', 'Ideal Desarrolladores', 'Centro Sur Neuquén', 'Servicios Completos', 'Lote Comercial'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'duplex-hilario-cuadros',
    title: 'Duplex: Hilario Cuadros 2121, Cumelén',
    price: 128000,
    currency: 'USD',
    type: 'House',
    operation: 'Sale',
    location: 'Cumelén, Neuquén',
    coordinates: { lat: -38.9482, lng: -68.0850 },
    beds: 2,
    baths: 2,
    sqft: 92,
    imageUrl: 'https://picsum.photos/800/600?random=122',
    images: [
      'https://picsum.photos/800/600?random=122',
      'https://picsum.photos/800/600?random=123',
      'https://picsum.photos/800/600?random=124'
    ],
    description: 'Dúplex de diseño y categoría en calle Hilario Cuadros 2121, Neuquén Capital. Ubicación estratégica en el tranquilo barrio de Cumelén, con excelente conectividad, rodeado de servicios y comercios, y frente a escuelas de primer nivel. Distribuido en dos plantas: cuenta con dos dormitorios muy cómodos en planta alta, uno de ellos con baño en suite, cocina equipada, living luminoso, patio privado y entrada para vehículo.',
    features: ['Dos Dormitorios', 'Baño en Suite', 'Barrio Cumelén', 'Frente a Escuelas', 'Acceso Rápido', 'Patio Privado', 'Cochera'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'predio-perticone-2000',
    title: 'Predio de 8000 m² – Excelente Ubicación',
    price: 2450000,
    currency: 'USD',
    type: 'Land',
    operation: 'Sale',
    location: 'Eugenio Perticone, Neuquén',
    coordinates: { lat: -38.9568, lng: -68.0380 },
    beds: 0,
    baths: 0,
    sqft: 8000,
    imageUrl: 'https://picsum.photos/800/600?random=125',
    images: [
      'https://picsum.photos/800/600?random=125',
      'https://picsum.photos/800/600?random=126',
      'https://picsum.photos/800/600?random=127'
    ],
    description: 'Oportunidad única para emprendedores, pymes o grandes empresas de la región. Venta de predio industrial/comercial ubicado sobre el principal corredor de Neuquén: calle Eugenio Perticone al 2000 (Ruta 22). Con una superficie total aproximada de 8.000 m², incluye amplios depósitos industriales, oficinas funcionales totalmente listas para operar y una generosa playa de maniobras para camiones de gran porte. Ubicación privilegiada de accesos ultrarrápidos.',
    features: ['Lote de 8000 m2', 'Eugenio Perticone', 'Ruta 22', 'Depósitos Cubiertos', 'Oficinas Listas', 'Playa de Maniobras', 'Acceso Industrial'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'dpto-mendoza-450',
    title: 'Departamento de Categoría – Mendoza 450',
    price: 1300000,
    currency: 'ARS',
    type: 'Apartment',
    operation: 'Rent',
    location: 'Santa Genoveva, Neuquén',
    coordinates: { lat: -38.951000, lng: -68.049000 },
    beds: 2,
    baths: 1,
    sqft: 70,
    imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Hermosa unidad en Alquiler en el selecto barrio Santa Genoveva de Neuquén Capital. Edificio de categoría sobre calle Mendoza, seguridad digital, cochera propia techada, amplio balcón al frente, calefacción por radiadores, dos dormitorios con placares empotrados completos, cocina comedor y un baño de diseño moderno.',
    features: ['Dos dormitorios', 'Santa Genoveva', 'Cochera techada', 'Seguridad digital', 'Balcón al frente', 'Calefacción central'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'local-av-argentina-800',
    title: 'Local Comercial Premium – Av. Argentina 800',
    price: 3500000,
    currency: 'ARS',
    type: 'Condo',
    operation: 'Rent',
    location: 'Centro, Neuquén',
    coordinates: { lat: -38.946500, lng: -68.058000 },
    beds: 0,
    baths: 2,
    sqft: 180,
    imageUrl: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Importante local comercial en alquiler ubicado sobre el eje comercial de Avenida Argentina. Gran vidriera de doble altura con excelente exposición de marca, recepción espaciosa, dos baños aptos para el público, kitchenette y oficinas de administración en entrepiso. Totalmente acondicionado para banca, showroom o franquicias gastronómicas.',
    features: ['Ubicación AAA', 'Vidriera doble altura', 'Kitchenette', 'Oficina en entrepiso', 'Apto Franquicias', 'Suministro trifásico'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'dpto-leloir-plaza-700',
    title: 'Semipiso Premium Leloir - Edificio Leloir Plaza',
    price: 1800000,
    currency: 'ARS',
    type: 'Apartment',
    operation: 'Rent',
    location: 'Área de Alta Gama, Neuquén',
    coordinates: { lat: -38.942200, lng: -68.053500 },
    beds: 1,
    baths: 1,
    sqft: 65,
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Exclusivo semipiso de 1 dormitorio en Alquiler ubicado en el Corredor Leloir (Edificio Leloir Plaza). Posee living con vista panorámica inigualable de la barda y río, pisos de porcelanato y madera pre-polished, cocina con amoblamientos de diseño marca Reno, vestidor completo, cochera subterránea, terraza con piscina, salón de usos múltiples y gimnasio con sauna.',
    features: ['Leloir Plaza', 'Piscina y Gym', 'Cochera subterránea', 'Vista Panorámica', 'SUM', 'Vigilancia 24hs'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'dpto-santiago-320',
    title: 'Depto un dormitorio - Santiago del Estero 320',
    price: 950000,
    currency: 'ARS',
    type: 'Apartment',
    operation: 'Rent',
    location: 'Centro, Neuquén',
    coordinates: { lat: -38.953100, lng: -68.067000 },
    beds: 1,
    baths: 1,
    sqft: 45,
    imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Moderno departamento de 1 dormitorio en el centro de la ciudad de Neuquén. Dispone de cocina semi-integrada con barra desayunadora, dormitorio con moderno placard corredizo, baño completo con bañera, y luminoso balcón con vista al contrafrente urbano. Bajos costos de expensas, ideal para profesionales independientes.',
    features: ['Un Dormitorio', 'Bajas Expensas', 'Cocina semi-integrada', 'Balcón', 'A metros de Sanatorio'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'casa-rincon-emilio',
    title: 'Fabulosa Casa de Categoría – Rincón de Emilio',
    price: 3200000,
    currency: 'ARS',
    type: 'House',
    operation: 'Rent',
    location: 'Rincón de Emilio, Neuquén',
    coordinates: { lat: -38.932000, lng: -68.042000 },
    beds: 3,
    baths: 3,
    sqft: 220,
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Importante propiedad de categoría en Alquiler en el residencial barrio Rincón de Emilio, Neuquén. Desarrollada en dos plantas, cuenta con 3 dormitorios súper amplios (principal master suite con enorme vestidor), gran living estar con hogar a leña, cocina de estilo gastronómico independiente con isla de mármol, inmenso jardín parquizado con riego automatizado, piscina climatizada con solarium y quincho cerrado con gran parrilla y asador.',
    features: ['Master Suite', 'Piscina Climatizada', 'Hogar a leña', 'Quincho cerrado', 'Gran jardín', 'Residencial y Seguro', 'Asador'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'dpto-alderete-800',
    title: 'Monoambiente Premium Amoblado – Calle Alderete',
    price: 850000,
    currency: 'ARS',
    type: 'Apartment',
    operation: 'Rent',
    location: 'Centro Este, Neuquén',
    coordinates: { lat: -38.952200, lng: -68.051000 },
    beds: 1,
    baths: 1,
    sqft: 38,
    imageUrl: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Amplio monoambiente divisible y completamente amoblado en Alquiler. Excelente ubicación sobre calle Alderete en el Centro Este. Se encuentra equipado de primer nivel con sommier de dos plazas, TV Smart de 50\'\', juego de comedor, heladera con freezer, aire acondicionado frío/calor, vajilla completa. Edificio con laundry común y terraza.',
    features: ['Totalmente amoblado', 'Smart TV', 'Aire Frío/Calor', 'Lavadero común', 'Apto Alquiler Temporal', 'Excelente Estado'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'local-olascoaga-1200',
    title: 'Local Comercial – Avenida Olascoaga al 1200',
    price: 2600000,
    currency: 'ARS',
    type: 'Condo',
    operation: 'Rent',
    location: 'Paseo de la Costa, Neuquén',
    coordinates: { lat: -38.968000, lng: -68.059000 },
    beds: 0,
    baths: 1,
    sqft: 90,
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Local sobre el principal corredor gastronómico de Av. Olascoaga, a pocas cuadras de las costaneras del Paseo de la Costa. Cuenta con planta libre con excelente iluminación, cielorraso suspendido, pisos de cemento micro-alisado, baño completo y kitchenette en la parte posterior. Aprobado para diversos ramos comerciales, incluidas cafetería y retail.',
    features: ['Olascoaga Sur', 'Zona Comercial/Deportiva', 'Kitchenette', 'Micro-alisado', 'Paseo Costero'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'oficina-belgrano-350',
    title: 'Oficina Corporativa en Planta Alta – Belgrano 350',
    price: 1500000,
    currency: 'ARS',
    type: 'Condo',
    operation: 'Rent',
    location: 'Centro, Neuquén',
    coordinates: { lat: -38.950700, lng: -68.061000 },
    beds: 0,
    baths: 2,
    sqft: 110,
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Oficina corporativa en alquiler ubicada en el centro de Neuquén Capital sobre calle Belgrano. Se compone de un gran salón central que permite divisiones modulares para 8 a 10 puestos de trabajo, despacho principal privado de gerencia con baño privado, sala de reuniones vidriada, segundo baño común, y kichenette equipada para Break. Aire acondicionado central frío/calor.',
    features: ['Centro de Neuquén', 'Sala de reuniones', 'Despacho Privado', 'Climatización Central', 'Kitchenette Break', 'Estudios/Consultoras'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'dpto-rioja-600',
    title: 'Duplex Luminoso Centro – Calle Rioja 600',
    price: 1450000,
    currency: 'ARS',
    type: 'Apartment',
    operation: 'Rent',
    location: 'Centro, Neuquén',
    coordinates: { lat: -38.949500, lng: -68.063500 },
    beds: 2,
    baths: 2,
    sqft: 85,
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Unidad tipo duplex en los últimos pisos del edificio céntrico sobre calle Rioja. En planta baja, amplio living luminoso con gran vista, baño de servicio, cocina semi-integrada y balcón cubierto. En planta alta se encuentran dos hermosos dormitorios con pisos de madera flotante e iluminación Velux cenital y baño principal con hidromasaje. Cochera opcional.',
    features: ['Dos niveles', 'Hidromasaje', 'Iluminación cenital', 'Vistas al Centro', 'Losa Radiante', 'Ascensores modernos'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'casa-bocas-limay',
    title: 'Moderna Propiedad – Barrio Rincón del Limay',
    price: 2900000,
    currency: 'ARS',
    type: 'House',
    operation: 'Rent',
    location: 'Rincón del Limay, Neuquén',
    coordinates: { lat: -38.975000, lng: -68.058000 },
    beds: 3,
    baths: 3,
    sqft: 195,
    imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1602941525421-8f8b81d3edbb?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Elegante y moderna propiedad residencial en Alquiler en el barrio cerrado Bocas del Limay. Cuenta con tres confortables dormitorios (uno en suite en planta baja), cocina totalmente equipada ultra moderna comunicada con el living por una barra minimalista, amplia galería techada con deck y parrilla empotrada, piscina climatizada con vista al bosque perimetral, calefacción central e internet por fibra óptica.',
    features: ['Barrio Cerrado', 'Piscina Climatizada', 'Parrilla en Galería', 'Suite en Planta Baja', 'Deck de madera', 'Calefacción Central'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  },
  {
    id: 'dpto-entre-rios-935',
    title: 'Departamento dos dormitorios – Entre Ríos 935, Neuquén',
    price: 1700000,
    currency: 'ARS',
    type: 'Apartment',
    operation: 'Rent',
    location: 'Centro, Neuquén',
    coordinates: { lat: -38.940872, lng: -68.050624 },
    beds: 2,
    baths: 1,
    sqft: 75,
    imageUrl: 'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.13.jpeg',
    images: [
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.13.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.13-1.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.14.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.14-1.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.14-2.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.15.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.15-1.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.15-2.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.15-3.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.16.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.16-1.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.16-2.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.17.jpeg',
      'https://roospropiedades.com.ar/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-27-at-14.38.17-1.jpeg'
    ],
    description: 'Excelente departamento de dos dormitorios en alquiler ubicado sobre calle Entre Ríos 935, en Planta Baja, Neuquén Capital. Esta unidad ofrece un diseño cómodo y funcional que incluye dos amplios dormitorios con placares empotrados, un baño completo con grifería de calidad, cocina moderna equipada, living comedor espacioso y muy luminoso, cochera cubierta privada y un hermoso patio propio. Ubicación inmejorable en la zona centro, a pocos metros de comercios de cercanía, centros de salud y avenidas principales.',
    features: ['Dos Dormitorios', 'Planta Baja', 'Cocina equipada', 'Living comedor', 'Baño completo', 'Cochera cubierta', 'Patio propio', 'Zona Centro', 'Excelente Ubicación'],
    agent: {
      name: BRAND.name,
      photo: 'https://picsum.photos/100/100?random=99',
      phone: BRAND.phone.display
    },
    status: 'available'
  }
];


export const MOCK_DEVELOPMENTS: Development[] = [
  {
    id: 'dev-1',
    title: 'Torre Madero Harbor',
    priceFrom: 350000,
    currency: 'USD',
    location: 'Puerto Madero, Buenos Aires',
    coordinates: { lat: -34.6145, lng: -58.3620 },
    status: 'In Construction',
    deliveryDate: 'Diciembre 2025',
    unitsAvailable: 15,
    imageUrl: 'https://picsum.photos/800/600?random=20',
    images: ['https://picsum.photos/800/600?random=20'],
    description: 'La torre más exclusiva del dique 1.',
    features: ['Spa', 'Helipuerto', 'Cava de Vinos', 'Concierge']
  },
  {
    id: 'dev-2',
    title: 'Barrio Náutico El Encuentro',
    priceFrom: 180000,
    currency: 'USD',
    location: 'Tigre, Buenos Aires',
    coordinates: { lat: -34.4089, lng: -58.6498 },
    status: 'Pre-sale',
    deliveryDate: 'Marzo 2026',
    unitsAvailable: 40,
    imageUrl: 'https://picsum.photos/800/600?random=30',
    images: ['https://picsum.photos/800/600?random=30'],
    description: 'Lotes con salida al río en preventa exclusiva.',
    features: ['Laguna', 'Seguridad Triple', 'Club House', 'Tenis']
  },
  {
    id: 'dev-3',
    title: 'Edificio Link Nuñez',
    priceFrom: 120000,
    currency: 'USD',
    location: 'Nuñez, Buenos Aires',
    coordinates: { lat: -34.5458, lng: -58.4639 },
    status: 'Ready',
    deliveryDate: 'Entrega Inmediata',
    unitsAvailable: 5,
    imageUrl: 'https://picsum.photos/800/600?random=40',
    images: ['https://picsum.photos/800/600?random=40'],
    description: 'Unidades apto profesional a metros de Av. Libertador.',
    features: ['Rooftop', 'Coworking', 'Bike Parking', 'Smart Building']
  }
];

export const MOCK_AGENTS: Agent[] = [
  {
    id: 'a1',
    name: 'Camila Rodriguez',
    role: 'Agente Senior',
    email: 'crodriguez@seogrowthers.com',
    phone: '+54 11 1234 5678',
    whatsapp: '5491112345678',
    photo: 'https://picsum.photos/200/200?random=10',
    location: 'Palermo, CABA',
    listingsCount: 12,
    description: 'Especialista en propiedades de lujo con más de 10 años de experiencia en el mercado de Palermo.',
    office: 'SEO Growthers Palermo',
    position: 'Broker Senior',
    profession: 'Abogada',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  },
  {
    id: 'a2',
    name: 'Martin Perez',
    role: 'Líder de Equipo',
    email: 'mperez@seogrowthers.com',
    phone: '+54 11 8765 4321',
    whatsapp: '5491187654321',
    photo: 'https://picsum.photos/200/200?random=11',
    location: 'Tigre, Buenos Aires',
    listingsCount: 24,
    description: 'Liderando el equipo de zona norte con un enfoque en barrios cerrados y emprendimientos náuticos.',
    office: 'SEO Growthers Norte',
    position: 'Team Leader',
    profession: 'Arquitecto',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  },
  {
    id: 'a3',
    name: 'Sofia Martinez',
    role: 'Agente Inmobiliario',
    email: 'smartinez@seogrowthers.com',
    phone: '+54 11 2222 3333',
    whatsapp: '5491122223333',
    photo: 'https://picsum.photos/200/200?random=12',
    location: 'Centro, CABA',
    listingsCount: 8,
    description: 'Experta en el área comercial y oficinas corporativas en el centro de la ciudad.',
    office: 'SEO Growthers Puerto Madero',
    position: 'Consultora Comercial',
    profession: 'Contadora',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  },
  {
    id: 'a4',
    name: 'Lucas Gomez',
    role: 'Especialista Residencial',
    email: 'lgomez@seogrowthers.com',
    phone: '+54 11 4444 5555',
    whatsapp: '5491144445555',
    photo: 'https://picsum.photos/200/200?random=13',
    location: 'Belgrano, CABA',
    listingsCount: 15,
    description: 'Dedicado a encontrar el hogar ideal para familias en las mejores zones residenciales.',
    office: 'SEO Growthers Palermo',
    position: 'Asesor Residencial',
    profession: 'Martillero Público',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  },
  {
    id: 'a5',
    name: 'Elena Quintero',
    role: 'Agente de Lujo',
    email: 'equintero@seogrowthers.com',
    phone: '+54 11 6666 7777',
    whatsapp: '5491166667777',
    photo: 'https://picsum.photos/200/200?random=14',
    location: 'San Isidro, Buenos Aires',
    listingsCount: 18,
    description: 'Representando las propiedades más exclusivas de la zona norte con discreción y profesionalismo.',
    office: 'SEO Growthers Norte',
    position: 'Luxury Specialist',
    profession: 'Lic. en Relaciones Públicas',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  },
  {
    id: 'a6',
    name: 'Javier Lopez',
    role: 'Agente Inmobiliario',
    email: 'jlopez@seogrowthers.com',
    phone: '+54 11 8888 9999',
    photo: 'https://picsum.photos/200/200?random=15',
    location: 'Villa Crespo, CABA',
    listingsCount: 6,
    description: 'Joven profesional con gran dinamismo y conocimiento en tasaciones urbanas.',
    office: 'SEO Growthers Palermo',
    position: 'Asesor Junior',
    profession: 'Estudiante de Arquitectura',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  }
];

export const MOCK_OFFICES: Office[] = [
  {
    id: 'off-1',
    name: 'SEO Growthers Palermo',
    address: 'Av. Santa Fe 3400, Palermo',
    phone: '+54 11 4000 1000',
    email: 'palermo@seogrowthers.com',
    imageUrl: 'https://picsum.photos/600/400?random=50',
    location: 'Palermo, CABA'
  },
  {
    id: 'off-2',
    name: 'SEO Growthers Norte',
    address: 'Av. Libertador 14500, San Isidro',
    phone: '+54 11 4000 2000',
    email: 'norte@seogrowthers.com',
    imageUrl: 'https://picsum.photos/600/400?random=51',
    location: 'San Isidro, GBA Norte'
  },
  {
    id: 'off-3',
    name: 'SEO Growthers Puerto Madero',
    address: 'Juana Manso 1200, Puerto Madero',
    phone: '+54 11 4000 3000',
    email: 'madero@seogrowthers.com',
    imageUrl: 'https://picsum.photos/600/400?random=52',
    location: 'Puerto Madero, CABA'
  },
  {
    id: 'off-4',
    name: 'SEO Growthers Nordelta',
    address: 'Av. De los Lagos 200, Tigre',
    phone: '+54 11 4000 4000',
    email: 'nordelta@seogrowthers.com',
    imageUrl: 'https://picsum.photos/600/400?random=53',
    location: 'Nordelta, Tigre'
  }
];

export const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Tendencias del Mercado Inmobiliario 2024',
    excerpt: 'Analizamos cómo evolucionarán los precios y la demanda en los principales barrios de Buenos Aires durante este año.',
    content: 'Lorem ipsum...',
    author: 'Martina Silva',
    date: '15 Oct, 2024',
    imageUrl: 'https://picsum.photos/800/400?random=60',
    category: 'Mercado'
  },
  {
    id: 'blog-2',
    title: 'Guía para Comprar tu Primera Casa',
    excerpt: 'Todo lo que necesitás saber antes de dar el gran paso: trámites, gastos ocultos y consejos para negociar.',
    content: 'Lorem ipsum...',
    author: 'Juan Perez',
    date: '10 Oct, 2024',
    imageUrl: 'https://picsum.photos/800/400?random=61',
    category: 'Consejos'
  },
  {
    id: 'blog-3',
    title: 'Decoración Minimalista: Menos es Más',
    excerpt: 'Descubrí cómo transformar tus espacios utilizando la filosofía minimalista para ganar amplitud y luminosidad.',
    content: 'Lorem ipsum...',
    author: 'Lucia Mendez',
    date: '05 Oct, 2024',
    imageUrl: 'https://picsum.photos/800/400?random=62',
    category: 'Decoración'
  },
  {
    id: 'blog-4',
    title: 'Inversiones en Pozo: ¿Conviene?',
    excerpt: 'Evaluamos los riesgos y beneficios de invertir en proyectos en construcción en el contexto económico actual.',
    content: 'Lorem ipsum...',
    author: 'Carlos Ruiz',
    date: '28 Sep, 2024',
    imageUrl: 'https://picsum.photos/800/400?random=63',
    category: 'Inversión'
  }
];

// Dynamically convert all USD prices to ARS in-place (at a 1 USD = 1000 ARS exchange rate)
// Replace ?random= with /seed/ to make them stable
const stableUrl = (url: string) => {
  // Converts https://picsum.photos/800/600?random=1 to https://picsum.photos/seed/1/800/600
  return url.replace(/https:\/\/picsum\.photos\/(\d+)\/(\d+)\?random=(\d+)/, "https://picsum.photos/seed/$3/$1/$2");
};

MOCK_PROPERTIES.forEach(p => {
  if (p.currency === 'USD') {
    p.price = p.price * 1000;
    p.currency = 'ARS';
  }
  
  if (p.imageUrl) p.imageUrl = stableUrl(p.imageUrl);
  if (p.images) p.images = p.images.map(img => stableUrl(img));
  if (p.agent && p.agent.photo) p.agent.photo = stableUrl(p.agent.photo);
});

MOCK_DEVELOPMENTS.forEach(d => {
  if (d.currency === 'USD') {
    d.priceFrom = d.priceFrom * 1000;
    d.currency = 'ARS';
  }
  
  if (d.imageUrl) d.imageUrl = stableUrl(d.imageUrl);
  if (d.images) d.images = d.images.map(img => stableUrl(img));
});

MOCK_AGENTS.forEach(a => {
  if (a.photo) a.photo = stableUrl(a.photo);
});

MOCK_OFFICES.forEach(o => {
  if (o.imageUrl) o.imageUrl = stableUrl(o.imageUrl);
});

MOCK_BLOG_POSTS.forEach(b => {
  if (b.imageUrl) b.imageUrl = stableUrl(b.imageUrl);
});