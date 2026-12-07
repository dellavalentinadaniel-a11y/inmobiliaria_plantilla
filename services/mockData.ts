import { generateSlug } from '../utils/propertySeo';
import { Property, Development, Agent, Office, BlogPost } from '../types';
import { BRAND } from '../config/brand';

// Catálogo de demostración: propiedades ficticias distribuidas en la provincia de Neuquén.
// Las direcciones, precios y descripciones son inventados; las fotos son de Unsplash.
export const MOCK_PROPERTIES: Property[] = [
  {
    "id": "casa-santa-genoveva-moderna",
    "title": "Casa moderna con pileta en Santa Genoveva",
    "price": 245000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Santa Genoveva, Neuquén Capital",
    "address": "Leguizamón 1450",
    "coordinates": {
      "lat": -38.945909,
      "lng": -68.081793
    },
    "beds": 3,
    "baths": 2,
    "sqft": 210,
    "imageUrl": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Casa de una planta con living-comedor integrado, cocina con isla, galería con parrilla y pileta en un lote de 450 m². A pocas cuadras de colegios y del Parque Central.",
    "features": [
      "Pileta",
      "Parrilla",
      "Cochera doble",
      "Jardín",
      "Calefacción por losa radiante"
    ],
    "agent": {
      "name": "Camila Rodríguez",
      "photo": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "casa-alta-barda-vista",
    "title": "Casa con vista a la barda en Alta Barda",
    "price": 320000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Alta Barda, Neuquén Capital",
    "address": "Los Paraísos 820",
    "coordinates": {
      "lat": -38.932293,
      "lng": -68.068921
    },
    "beds": 4,
    "baths": 3,
    "sqft": 280,
    "imageUrl": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Residencia de dos plantas con vista panorámica a la ciudad, suite principal con vestidor, quincho cerrado y jardín parquizado con riego automático.",
    "features": [
      "Vista panorámica",
      "Quincho",
      "Suite con vestidor",
      "Riego automático",
      "Alarma"
    ],
    "agent": {
      "name": "Martín Pérez",
      "photo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "dpto-centro-2amb",
    "title": "Departamento de 2 ambientes en pleno centro",
    "price": 78000,
    "currency": "USD",
    "type": "Apartment",
    "operation": "Sale",
    "location": "Centro, Neuquén Capital",
    "address": "Av. Argentina 245, 6° B",
    "coordinates": {
      "lat": -38.951313,
      "lng": -68.060174
    },
    "beds": 1,
    "baths": 1,
    "sqft": 48,
    "imageUrl": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Departamento luminoso a metros del Monumento a San Martín, con balcón al frente, cocina separada y bajas expensas. Ideal primera vivienda o inversión para renta.",
    "features": [
      "Balcón",
      "Ascensor",
      "Apto crédito",
      "Bajas expensas"
    ],
    "agent": {
      "name": "Sofía Martínez",
      "photo": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "dpto-paseo-costa-3amb",
    "title": "Departamento a estrenar en Paseo de la Costa",
    "price": 135000,
    "currency": "USD",
    "type": "Apartment",
    "operation": "Sale",
    "location": "Paseo de la Costa, Neuquén Capital",
    "address": "Av. Dr. Raúl Alfonsín 1100, 4° A",
    "coordinates": {
      "lat": -38.982036,
      "lng": -68.060941
    },
    "beds": 2,
    "baths": 2,
    "sqft": 82,
    "imageUrl": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Unidad a estrenar en edificio con amenities sobre la costanera del río Limay. Balcón terraza con parrilla, dos dormitorios en suite y cochera cubierta.",
    "features": [
      "Pileta en terraza",
      "Gimnasio",
      "SUM",
      "Cochera cubierta",
      "Balcón con parrilla"
    ],
    "agent": {
      "name": "Lucas Gómez",
      "photo": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "casa-rincon-emilio-rio",
    "title": "Casa en Rincón de Emilio a pasos del río",
    "price": 189000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Rincón de Emilio, Neuquén Capital",
    "address": "Los Álamos 340",
    "coordinates": {
      "lat": -38.9622,
      "lng": -68.126531
    },
    "beds": 3,
    "baths": 2,
    "sqft": 165,
    "imageUrl": "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Casa en barrio arbolado, a dos cuadras del balneario del río Limay. Living con hogar a leña, amplio parque y galería semicubierta.",
    "features": [
      "Hogar a leña",
      "Parque",
      "Galería",
      "Cochera"
    ],
    "agent": {
      "name": "Elena Quintero",
      "photo": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "casa-rincon-club-campo",
    "title": "Casa en Rincón Club de Campo con seguridad 24 h",
    "price": 410000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Rincón Club de Campo, Neuquén Capital",
    "address": "Lote 128, Rincón Club de Campo",
    "coordinates": {
      "lat": -38.950441,
      "lng": -68.168274
    },
    "beds": 4,
    "baths": 4,
    "sqft": 340,
    "imageUrl": "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Residencia premium en barrio privado con golf, laguna y seguridad 24 h. Doble altura en el living, pileta climatizada y cochera para tres autos.",
    "features": [
      "Barrio privado",
      "Pileta climatizada",
      "Seguridad 24 h",
      "Golf",
      "Cochera triple"
    ],
    "agent": {
      "name": "Camila Rodríguez",
      "photo": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "duplex-villa-farrell",
    "title": "Dúplex reciclado en Villa Farrell",
    "price": 118000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Villa Farrell, Neuquén Capital",
    "address": "Mitre 1350",
    "coordinates": {
      "lat": -38.943104,
      "lng": -68.040385
    },
    "beds": 3,
    "baths": 2,
    "sqft": 120,
    "imageUrl": "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1572120360610-d971b9d7767c?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Dúplex totalmente reciclado con aberturas de PVC, cocina nueva y patio con parrilla. Excelente ubicación cerca de la Universidad Nacional del Comahue.",
    "features": [
      "Patio con parrilla",
      "Reciclado a nuevo",
      "Cochera",
      "Cerca de la UNCo"
    ],
    "agent": {
      "name": "Martín Pérez",
      "photo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "terreno-bouquet-roldan",
    "title": "Lote en Bouquet Roldán con todos los servicios",
    "price": 62000,
    "currency": "USD",
    "type": "Land",
    "operation": "Sale",
    "location": "Bouquet Roldán, Neuquén Capital",
    "address": "Godoy 2100",
    "coordinates": {
      "lat": -38.93401,
      "lng": -68.089714
    },
    "beds": 0,
    "baths": 0,
    "sqft": 360,
    "imageUrl": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Lote de 12 x 30 m en zona residencial consolidada, con gas, agua, cloacas y luz. Apto vivienda unifamiliar o dúplex.",
    "features": [
      "Todos los servicios",
      "Escritura inmediata",
      "Zona residencial"
    ],
    "agent": {
      "name": "Sofía Martínez",
      "photo": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "oficina-area-centro-oeste",
    "title": "Oficina profesional en Área Centro Oeste",
    "price": 95000,
    "currency": "USD",
    "type": "Condo",
    "operation": "Sale",
    "location": "Área Centro Oeste, Neuquén Capital",
    "address": "Juan B. Justo 380, 2° piso",
    "coordinates": {
      "lat": -38.949481,
      "lng": -68.070918
    },
    "beds": 0,
    "baths": 1,
    "sqft": 64,
    "imageUrl": "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Oficina en edificio corporativo con recepción, dos privados y sala de reuniones. Fibra óptica, aire acondicionado central y cochera.",
    "features": [
      "Aire acondicionado central",
      "Fibra óptica",
      "Recepción",
      "Cochera"
    ],
    "agent": {
      "name": "Lucas Gómez",
      "photo": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "casa-plottier-familiar",
    "title": "Casa familiar con parque en Plottier",
    "price": 142000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Centro, Plottier",
    "address": "Ruta 22 y Los Tilos",
    "coordinates": {
      "lat": -38.966083,
      "lng": -68.234127
    },
    "beds": 3,
    "baths": 2,
    "sqft": 175,
    "imageUrl": "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Casa en barrio tranquilo de Plottier, con parque de 600 m², frutales, quincho y pileta. A 15 minutos del centro de Neuquén.",
    "features": [
      "Pileta",
      "Quincho",
      "Frutales",
      "Parque de 600 m²"
    ],
    "agent": {
      "name": "Elena Quintero",
      "photo": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "casa-centenario-a-estrenar",
    "title": "Casa a estrenar en Centenario",
    "price": 98000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Centro, Centenario",
    "address": "Calle 25 de Mayo 620",
    "coordinates": {
      "lat": -38.82589,
      "lng": -68.135427
    },
    "beds": 2,
    "baths": 1,
    "sqft": 105,
    "imageUrl": "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Casa nueva con terminaciones de primera, cocina integrada y patio. Apta crédito hipotecario.",
    "features": [
      "A estrenar",
      "Apto crédito",
      "Patio",
      "Cochera"
    ],
    "agent": {
      "name": "Camila Rodríguez",
      "photo": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "lote-vista-alegre-chacra",
    "title": "Chacra productiva en Vista Alegre",
    "price": 155000,
    "currency": "USD",
    "type": "Land",
    "operation": "Sale",
    "location": "Vista Alegre Norte, Vista Alegre",
    "address": "Ruta Provincial 7, km 12",
    "coordinates": {
      "lat": -38.727132,
      "lng": -68.161683
    },
    "beds": 0,
    "baths": 0,
    "sqft": 40000,
    "imageUrl": "https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Chacra de 4 hectáreas con derecho de riego, montes frutales en producción y galpón. Ideal emprendimiento productivo o turismo rural.",
    "features": [
      "Derecho de riego",
      "Frutales en producción",
      "Galpón",
      "4 hectáreas"
    ],
    "agent": {
      "name": "Martín Pérez",
      "photo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "casa-cutral-co",
    "title": "Casa de tres dormitorios en Cutral Có",
    "price": 72000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Centro, Cutral Có",
    "address": "Av. del Trabajo 950",
    "coordinates": {
      "lat": -38.937046,
      "lng": -69.233658
    },
    "beds": 3,
    "baths": 1,
    "sqft": 130,
    "imageUrl": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Casa en zona céntrica de Cutral Có, con patio, cochera y local al frente con potencial comercial.",
    "features": [
      "Local al frente",
      "Cochera",
      "Patio"
    ],
    "agent": {
      "name": "Sofía Martínez",
      "photo": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "dpto-zapala-centro",
    "title": "Departamento céntrico en Zapala",
    "price": 58000,
    "currency": "USD",
    "type": "Apartment",
    "operation": "Sale",
    "location": "Centro, Zapala",
    "address": "Av. San Martín 410, 1° A",
    "coordinates": {
      "lat": -38.900732,
      "lng": -70.051871
    },
    "beds": 2,
    "baths": 1,
    "sqft": 62,
    "imageUrl": "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Departamento de dos dormitorios en el centro de Zapala, cerca de comercios y servicios. Calefacción central.",
    "features": [
      "Calefacción central",
      "Céntrico",
      "Balcón"
    ],
    "agent": {
      "name": "Lucas Gómez",
      "photo": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "terreno-anelo-industrial",
    "title": "Lote industrial en Añelo, Vaca Muerta",
    "price": 230000,
    "currency": "USD",
    "type": "Land",
    "operation": "Sale",
    "location": "Añelo",
    "address": "Parque Industrial Añelo, Lote 14",
    "coordinates": {
      "lat": -38.356954,
      "lng": -68.787647
    },
    "beds": 0,
    "baths": 0,
    "sqft": 5000,
    "imageUrl": "https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Lote de 5.000 m² en el parque industrial, sobre ruta 7, ideal para base operativa o logística de empresas de servicios petroleros.",
    "features": [
      "Zona industrial",
      "Acceso por Ruta 7",
      "5.000 m²"
    ],
    "agent": {
      "name": "Elena Quintero",
      "photo": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "casa-rincon-sauces",
    "title": "Casa con local en Rincón de los Sauces",
    "price": 88000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Rincón de los Sauces",
    "address": "Av. Petroleros 300",
    "coordinates": {
      "lat": -37.388889,
      "lng": -68.931021
    },
    "beds": 3,
    "baths": 2,
    "sqft": 150,
    "imageUrl": "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Vivienda con salón comercial integrado, ideal para emprendimiento familiar en una de las ciudades de mayor crecimiento de la provincia.",
    "features": [
      "Salón comercial",
      "Cochera",
      "Patio"
    ],
    "agent": {
      "name": "Camila Rodríguez",
      "photo": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "cabana-san-martin-andes",
    "title": "Cabaña de montaña en San Martín de los Andes",
    "price": 295000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Centro, San Martín de los Andes",
    "address": "Perito Moreno 1250",
    "coordinates": {
      "lat": -40.156818,
      "lng": -71.356898
    },
    "beds": 3,
    "baths": 2,
    "sqft": 160,
    "imageUrl": "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Cabaña de madera y piedra con vista al lago Lácar, hogar a leña, deck y jardín con árboles nativos. Ideal vivienda o renta turística.",
    "features": [
      "Vista al lago",
      "Hogar a leña",
      "Deck",
      "Renta turística"
    ],
    "agent": {
      "name": "Martín Pérez",
      "photo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "casa-chapelco-golf",
    "title": "Casa en Chapelco Golf & Resort",
    "price": 520000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Loma Atravesada, San Martín de los Andes",
    "address": "Chapelco Golf & Resort, Lote 52",
    "coordinates": {
      "lat": -40.172523,
      "lng": -71.331352
    },
    "beds": 4,
    "baths": 4,
    "sqft": 310,
    "imageUrl": "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Casa de diseño en barrio cerrado con cancha de golf, a minutos del cerro Chapelco. Grandes ventanales, calefacción por losa y garage doble.",
    "features": [
      "Barrio cerrado",
      "Golf",
      "Losa radiante",
      "Vista a la montaña"
    ],
    "agent": {
      "name": "Sofía Martínez",
      "photo": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "terreno-villa-la-angostura",
    "title": "Lote con bosque en Villa La Angostura",
    "price": 125000,
    "currency": "USD",
    "type": "Land",
    "operation": "Sale",
    "location": "El Cruce, Villa La Angostura",
    "address": "Barrio Puerto Manzano",
    "coordinates": {
      "lat": -40.760157,
      "lng": -71.646979
    },
    "beds": 0,
    "baths": 0,
    "sqft": 1200,
    "imageUrl": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Lote de 1.200 m² con bosque nativo y vista parcial al lago Nahuel Huapi. Servicios de luz y agua en el frente.",
    "features": [
      "Bosque nativo",
      "Vista al lago",
      "Luz y agua"
    ],
    "agent": {
      "name": "Lucas Gómez",
      "photo": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "cabana-villa-pehuenia",
    "title": "Cabaña frente al lago en Villa Pehuenia",
    "price": 175000,
    "currency": "USD",
    "type": "House",
    "operation": "Sale",
    "location": "Villa Pehuenia",
    "address": "Península Los Coihues",
    "coordinates": {
      "lat": -38.885487,
      "lng": -71.171316
    },
    "beds": 2,
    "baths": 1,
    "sqft": 95,
    "imageUrl": "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Cabaña con acceso al lago Aluminé, rodeada de pehuenes. Excelente opción de inversión turística con alta demanda en temporada.",
    "features": [
      "Frente al lago",
      "Bosque de pehuenes",
      "Inversión turística"
    ],
    "agent": {
      "name": "Elena Quintero",
      "photo": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "alquiler-dpto-centro-1dorm",
    "title": "Departamento de 1 dormitorio en el centro",
    "price": 650000,
    "currency": "ARS",
    "type": "Apartment",
    "operation": "Rent",
    "location": "Centro, Neuquén Capital",
    "address": "Rivadavia 180, 3° C",
    "coordinates": {
      "lat": -38.951975,
      "lng": -68.060702
    },
    "beds": 1,
    "baths": 1,
    "sqft": 45,
    "imageUrl": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Departamento amoblado a una cuadra de la avenida Argentina, ideal para profesionales. Expensas incluidas.",
    "features": [
      "Amoblado",
      "Expensas incluidas",
      "Ascensor"
    ],
    "agent": {
      "name": "Camila Rodríguez",
      "photo": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "alquiler-dpto-santa-genoveva",
    "title": "Departamento de 2 dormitorios en Santa Genoveva",
    "price": 820000,
    "currency": "ARS",
    "type": "Apartment",
    "operation": "Rent",
    "location": "Santa Genoveva, Neuquén Capital",
    "address": "Perticone 950, 2° B",
    "coordinates": {
      "lat": -38.942145,
      "lng": -68.077408
    },
    "beds": 2,
    "baths": 1,
    "sqft": 68,
    "imageUrl": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Departamento luminoso con balcón, en zona residencial con fácil acceso al centro y a la Ruta 7.",
    "features": [
      "Balcón",
      "Cochera",
      "Lavadero"
    ],
    "agent": {
      "name": "Martín Pérez",
      "photo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "alquiler-casa-alta-barda",
    "title": "Casa de 3 dormitorios en Alta Barda",
    "price": 1450000,
    "currency": "ARS",
    "type": "House",
    "operation": "Rent",
    "location": "Alta Barda, Neuquén Capital",
    "address": "Los Cipreses 455",
    "coordinates": {
      "lat": -38.935547,
      "lng": -68.064905
    },
    "beds": 3,
    "baths": 2,
    "sqft": 190,
    "imageUrl": "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Casa con jardín, parrilla y cochera doble, en barrio tranquilo con vista a la ciudad.",
    "features": [
      "Jardín",
      "Parrilla",
      "Cochera doble",
      "Apto mascotas"
    ],
    "agent": {
      "name": "Sofía Martínez",
      "photo": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "alquiler-dpto-paseo-costa",
    "title": "Departamento con amenities en Paseo de la Costa",
    "price": 1100000,
    "currency": "ARS",
    "type": "Apartment",
    "operation": "Rent",
    "location": "Paseo de la Costa, Neuquén Capital",
    "address": "Av. Dr. Raúl Alfonsín 1350, 7° A",
    "coordinates": {
      "lat": -38.978298,
      "lng": -68.057999
    },
    "beds": 2,
    "baths": 2,
    "sqft": 80,
    "imageUrl": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Unidad con vista al río Limay en edificio con pileta, gimnasio y seguridad.",
    "features": [
      "Pileta",
      "Gimnasio",
      "Seguridad",
      "Vista al río"
    ],
    "agent": {
      "name": "Lucas Gómez",
      "photo": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "alquiler-local-avenida-argentina",
    "title": "Local comercial sobre avenida Argentina",
    "price": 1900000,
    "currency": "ARS",
    "type": "Condo",
    "operation": "Rent",
    "location": "Centro, Neuquén Capital",
    "address": "Av. Argentina 520",
    "coordinates": {
      "lat": -38.949764,
      "lng": -68.060796
    },
    "beds": 0,
    "baths": 1,
    "sqft": 90,
    "imageUrl": "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Local a la calle con vidriera de 8 m en el corredor comercial más transitado de la ciudad.",
    "features": [
      "Vidriera de 8 m",
      "Alto tránsito",
      "Depósito"
    ],
    "agent": {
      "name": "Elena Quintero",
      "photo": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "alquiler-oficina-confluencia",
    "title": "Oficina en Confluencia",
    "price": 780000,
    "currency": "ARS",
    "type": "Condo",
    "operation": "Rent",
    "location": "Confluencia, Neuquén Capital",
    "address": "Sarmiento 2400, 1° piso",
    "coordinates": {
      "lat": -38.970159,
      "lng": -68.033055
    },
    "beds": 0,
    "baths": 1,
    "sqft": 55,
    "imageUrl": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Oficina equipada con dos ambientes, kitchenette y estacionamiento para clientes.",
    "features": [
      "Equipada",
      "Estacionamiento",
      "Kitchenette"
    ],
    "agent": {
      "name": "Camila Rodríguez",
      "photo": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "alquiler-casa-plottier",
    "title": "Casa con pileta en Plottier",
    "price": 1200000,
    "currency": "ARS",
    "type": "House",
    "operation": "Rent",
    "location": "Centro, Plottier",
    "address": "Los Ceibos 210",
    "coordinates": {
      "lat": -38.967355,
      "lng": -68.231243
    },
    "beds": 3,
    "baths": 2,
    "sqft": 160,
    "imageUrl": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Casa con parque y pileta en barrio residencial de Plottier, ideal para familias.",
    "features": [
      "Pileta",
      "Parque",
      "Cochera"
    ],
    "agent": {
      "name": "Martín Pérez",
      "photo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "alquiler-dpto-anelo",
    "title": "Departamento para personal petrolero en Añelo",
    "price": 1350000,
    "currency": "ARS",
    "type": "Apartment",
    "operation": "Rent",
    "location": "Añelo",
    "address": "Calle Los Pozos 80",
    "coordinates": {
      "lat": -38.357184,
      "lng": -68.788388
    },
    "beds": 2,
    "baths": 1,
    "sqft": 60,
    "imageUrl": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Departamento amoblado y equipado, ideal para equipos de trabajo de Vaca Muerta. Contrato corporativo disponible.",
    "features": [
      "Amoblado",
      "Contrato corporativo",
      "Wifi"
    ],
    "agent": {
      "name": "Sofía Martínez",
      "photo": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "alquiler-cabana-san-martin",
    "title": "Cabaña anual en San Martín de los Andes",
    "price": 1250000,
    "currency": "ARS",
    "type": "House",
    "operation": "Rent",
    "location": "Centro, San Martín de los Andes",
    "address": "Barrio El Arenal",
    "coordinates": {
      "lat": -40.160886,
      "lng": -71.352054
    },
    "beds": 2,
    "baths": 1,
    "sqft": 85,
    "imageUrl": "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Cabaña de madera con calefacción a leña y deck con vista a la montaña, para alquiler anual.",
    "features": [
      "Vista a la montaña",
      "Hogar a leña",
      "Deck"
    ],
    "agent": {
      "name": "Lucas Gómez",
      "photo": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  },
  {
    "id": "alquiler-casa-junin",
    "title": "Casa en Junín de los Andes",
    "price": 850000,
    "currency": "ARS",
    "type": "House",
    "operation": "Rent",
    "location": "Junín de los Andes",
    "address": "Coronel Suárez 340",
    "coordinates": {
      "lat": -39.948283,
      "lng": -71.068816
    },
    "beds": 3,
    "baths": 1,
    "sqft": 110,
    "imageUrl": "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=75",
    "images": [
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=75",
      "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=75"
    ],
    "description": "Casa céntrica a pocas cuadras del río Chimehuín, con patio y cochera.",
    "features": [
      "Patio",
      "Cochera",
      "Cerca del río"
    ],
    "agent": {
      "name": "Elena Quintero",
      "photo": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=70",
      "phone": BRAND.phone.display
    },
    "status": "available"
  }
]
;

export const MOCK_DEVELOPMENTS: Development[] = [
  {
    id: 'dev-1',
    title: 'Torre Costa Limay',
    priceFrom: 98000,
    currency: 'USD',
    location: 'Paseo de la Costa, Neuquén Capital',
    coordinates: { lat: -38.9790, lng: -68.0640 },
    status: 'In Construction',
    deliveryDate: 'Diciembre 2027',
    unitsAvailable: 24,
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75',
    images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75'],
    description: 'Edificio de 14 pisos frente al río Limay, con unidades de 1 a 3 dormitorios.',
    features: ['Pileta en terraza', 'Gimnasio', 'Cocheras', 'Seguridad 24 h']
  },
  {
    id: 'dev-2',
    title: 'Barrio Los Pehuenes',
    priceFrom: 45000,
    currency: 'USD',
    location: 'Plottier',
    coordinates: { lat: -38.9600, lng: -68.2450 },
    status: 'Pre-sale',
    deliveryDate: 'Junio 2027',
    unitsAvailable: 60,
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=75',
    images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=75'],
    description: 'Lotes en preventa en barrio abierto con todos los servicios, a 15 minutos de Neuquén Capital.',
    features: ['Todos los servicios', 'Financiación en cuotas', 'Espacios verdes']
  },
  {
    id: 'dev-3',
    title: 'Lácar Lodge',
    priceFrom: 140000,
    currency: 'USD',
    location: 'San Martín de los Andes',
    coordinates: { lat: -40.1600, lng: -71.3480 },
    status: 'Ready',
    deliveryDate: 'Entrega inmediata',
    unitsAvailable: 6,
    imageUrl: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=75',
    images: ['https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=75'],
    description: 'Cabañas de montaña listas para habitar o para renta turística, a metros del lago Lácar.',
    features: ['Vista al lago', 'Renta turística', 'Hogar a leña']
  }
];

export const MOCK_AGENTS: Agent[] = [
  {
    id: 'a1',
    name: 'Camila Rodríguez',
    role: 'Agente Senior',
    email: 'crodriguez@seogrowthers.com',
    phone: BRAND.phone.display,
    whatsapp: BRAND.whatsapp,
    photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=70',
    location: 'Centro, Neuquén Capital',
    listingsCount: 12,
    description: 'Especialista en propiedades de lujo con más de 10 años de experiencia en el mercado de Neuquén Capital.',
    office: 'SEO Growthers Casa Central',
    position: 'Broker Senior',
    profession: 'Abogada',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  },
  {
    id: 'a2',
    name: 'Martín Pérez',
    role: 'Líder de Equipo',
    email: 'mperez@seogrowthers.com',
    phone: BRAND.phone.display,
    whatsapp: BRAND.whatsapp,
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=70',
    location: 'Plottier',
    listingsCount: 24,
    description: 'Lidera el equipo del oeste neuquino, con foco en barrios privados y chacras.',
    office: 'SEO Growthers Plottier',
    position: 'Team Leader',
    profession: 'Arquitecto',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  },
  {
    id: 'a3',
    name: 'Sofía Martínez',
    role: 'Agente Inmobiliario',
    email: 'smartinez@seogrowthers.com',
    phone: BRAND.phone.display,
    whatsapp: BRAND.whatsapp,
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=70',
    location: 'Área Centro Oeste, Neuquén Capital',
    listingsCount: 8,
    description: 'Experta en el área comercial y oficinas corporativas en el centro de Neuquén.',
    office: 'SEO Growthers Casa Central',
    position: 'Consultora Comercial',
    profession: 'Contadora',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  },
  {
    id: 'a4',
    name: 'Lucas Gómez',
    role: 'Especialista Residencial',
    email: 'lgomez@seogrowthers.com',
    phone: BRAND.phone.display,
    whatsapp: BRAND.whatsapp,
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=70',
    location: 'Santa Genoveva, Neuquén Capital',
    listingsCount: 15,
    description: 'Dedicado a encontrar el hogar ideal para familias en las mejores zonas residenciales.',
    office: 'SEO Growthers Casa Central',
    position: 'Asesor Residencial',
    profession: 'Martillero Público',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  },
  {
    id: 'a5',
    name: 'Elena Quintero',
    role: 'Agente de Lujo',
    email: 'equintero@seogrowthers.com',
    phone: BRAND.phone.display,
    whatsapp: BRAND.whatsapp,
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=70',
    location: 'San Martín de los Andes',
    listingsCount: 18,
    description: 'Representando las propiedades más exclusivas de la cordillera neuquina con discreción y profesionalismo.',
    office: 'SEO Growthers Plottier',
    position: 'Luxury Specialist',
    profession: 'Lic. en Relaciones Públicas',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  },
  {
    id: 'a6',
    name: 'Javier López',
    role: 'Agente Inmobiliario',
    email: 'jlopez@seogrowthers.com',
    phone: BRAND.phone.display,
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&h=200&q=70',
    location: 'Alta Barda, Neuquén Capital',
    listingsCount: 6,
    description: 'Joven profesional con gran dinamismo y conocimiento en tasaciones urbanas.',
    office: 'SEO Growthers Casa Central',
    position: 'Asesor Junior',
    profession: 'Estudiante de Arquitectura',
    visibilitySettings: { name: true, photo: true, position: true, profession: true, description: true, email: true, phone: true, whatsapp: true, website: true }
  }
];

export const MOCK_OFFICES: Office[] = [
  {
    id: 'off-1',
    name: 'SEO Growthers Casa Central',
    address: 'Av. Argentina 300, Neuquén Capital',
    phone: BRAND.phone.display,
    email: BRAND.emails.info,
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=75',
    location: 'Centro, Neuquén Capital'
  },
  {
    id: 'off-2',
    name: 'SEO Growthers Plottier',
    address: 'Av. San Martín 600, Plottier',
    phone: BRAND.phone.display,
    email: BRAND.emails.contact,
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=75',
    location: 'Plottier'
  },
  {
    id: 'off-3',
    name: 'SEO Growthers Cordillera',
    address: 'Gral. Roca 900, San Martín de los Andes',
    phone: BRAND.phone.display,
    email: BRAND.emails.contact,
    imageUrl: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=600&q=75',
    location: 'San Martín de los Andes'
  }
];

export const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Tendencias del Mercado Inmobiliario 2024',
    excerpt: 'Analizamos cómo evolucionarán los precios y la demanda en los principales barrios de Neuquén Capital durante este año.',
    content: 'Lorem ipsum...',
    author: 'Martina Silva',
    date: '15 Oct, 2024',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=75',
    category: 'Mercado'
  },
  {
    id: 'blog-2',
    title: 'Guía para Comprar tu Primera Casa',
    excerpt: 'Todo lo que necesitás saber antes de dar el gran paso: trámites, gastos ocultos y consejos para negociar.',
    content: 'Lorem ipsum...',
    author: 'Juan Perez',
    date: '10 Oct, 2024',
    imageUrl: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=75',
    category: 'Consejos'
  },
  {
    id: 'blog-3',
    title: 'Decoración Minimalista: Menos es Más',
    excerpt: 'Descubrí cómo transformar tus espacios utilizando la filosofía minimalista para ganar amplitud y luminosidad.',
    content: 'Lorem ipsum...',
    author: 'Lucia Mendez',
    date: '05 Oct, 2024',
    imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=75',
    category: 'Decoración'
  },
  {
    id: 'blog-4',
    title: 'Inversiones en Pozo: ¿Conviene?',
    excerpt: 'Evaluamos los riesgos y beneficios de invertir en proyectos en construcción en el contexto económico actual.',
    content: 'Lorem ipsum...',
    author: 'Carlos Ruiz',
    date: '28 Sep, 2024',
    imageUrl: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=75',
    category: 'Inversión'
  }
];

// Las ventas se publican en dólares y los alquileres en pesos, como en el mercado de Neuquén.
// Replace ?random= with /seed/ to make them stable
const stableUrl = (url: string) => {
  // Converts https://picsum.photos/800/600?random=1 to https://picsum.photos/seed/1/800/600
  return url.replace(/https:\/\/picsum\.photos\/(\d+)\/(\d+)\?random=(\d+)/, "https://picsum.photos/seed/$3/$1/$2");
};

MOCK_PROPERTIES.forEach(p => {
  if (p.imageUrl) p.imageUrl = stableUrl(p.imageUrl);
  if (p.images) p.images = p.images.map(img => stableUrl(img));
  if (p.agent && p.agent.photo) p.agent.photo = stableUrl(p.agent.photo);
});

MOCK_DEVELOPMENTS.forEach(d => {
  if (d.imageUrl) d.imageUrl = stableUrl(d.imageUrl);
  if (d.images) d.images = d.images.map(img => stableUrl(img));
});

MOCK_AGENTS.forEach(a => {
  if (a.photo) a.photo = stableUrl(a.photo);
  // Redes de ejemplo: las cuentas de la marca, cada agente las cambia desde "Mi perfil".
  a.social = a.social || { instagram: BRAND.social.instagram, facebook: BRAND.social.facebook };
});

MOCK_OFFICES.forEach(o => {
  if (o.imageUrl) o.imageUrl = stableUrl(o.imageUrl);
});

MOCK_BLOG_POSTS.forEach(b => {
  if (b.imageUrl) b.imageUrl = stableUrl(b.imageUrl);
});
// Datos de publicación de ejemplo: etiquetas, requisitos y dirección SEO (slug).
const TYPE_TAG: Record<Property['type'], string> = { House: 'Casa', Apartment: 'Departamento', Condo: 'Oficina', Land: 'Terreno' };
const usedSlugs: string[] = [];
MOCK_PROPERTIES.forEach(p => {
  if (!p.tags) {
    const tags = [TYPE_TAG[p.type]];
    if (p.type === 'Apartment' && p.beds <= 1 && p.sqft <= 40) tags.push('Monoambiente');
    if (p.type === 'Condo' && /local/i.test(p.title)) tags.splice(0, 1, 'Local comercial');
    p.tags = tags;
  }
  if (!p.requirements) {
    p.requirements = p.operation === 'Rent'
      ? [
          { name: 'Recibo de sueldo', detail: 'Últimos 3 recibos' },
          { name: 'Garante propietario', detail: 'Con inmueble en Neuquén' },
          { name: 'Anticipo', detail: '1 mes de alquiler' },
        ]
      : [{ name: 'Seña', detail: '10% del valor' }];
  }
  const slug = generateSlug(p, usedSlugs);
  usedSlugs.push(slug);
  p.seo = { slug, ...p.seo };
});
