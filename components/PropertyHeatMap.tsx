import React, { useState, useEffect, useRef } from 'react';
import { formatPrice } from '../utils/format';
import { Property } from '../types';
import { 
  Flame, MapPin, Sliders, Layers, TrendingUp, BarChart3, 
  ChevronRight, Eye, Settings, HelpCircle, Activity, Compass, Info, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { loadLeaflet } from '../utils/loadLeaflet';

interface PropertyHeatMapProps {
  properties: Property[];
  onPropertyClick: (property: Property) => void;
  operationType?: 'Sale' | 'Rent';
}

interface ZoneActivity {
  name: string;
  count: number;
  avgPrice: number;
  center: { lat: number; lng: number };
  densityScore: number; // 1-100
}

export const PropertyHeatMap: React.FC<PropertyHeatMapProps> = ({ 
  properties, 
  onPropertyClick,
  operationType
}) => {
  const [mapMode, setMapMode] = useState<'markers' | 'heatmap'>('heatmap');
  const [heatRadius, setHeatRadius] = useState<number>(600); // meters
  const [heatIntensity, setHeatIntensity] = useState<number>(0.45); // opacity
  const [showStatsPanel, setShowStatsPanel] = useState<boolean>(true);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [leafletReady, setLeafletReady] = useState<boolean>(false);
  const [leafletError, setLeafletError] = useState<boolean>(false);

  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const layersGroupRef = useRef<any>(null);

  // Parse location text to extract neighborhood
  const getNeighborhoodName = (location: string): string => {
    if (!location) return 'Otros';
    const parts = location.split(',');
    return parts[0].trim();
  };

  // Group properties by neighborhood to calculate activities
  const [zoneActivities, setZoneActivities] = useState<ZoneActivity[]>([]);

  useEffect(() => {
    if (properties.length === 0) {
      setZoneActivities([]);
      return;
    }

    const zonesMap: Record<string, {
      count: number;
      sumPrice: number;
      sumLat: number;
      sumLng: number;
      props: Property[];
    }> = {};

    properties.forEach((prop) => {
      const zoneName = getNeighborhoodName(prop.location);
      if (!zonesMap[zoneName]) {
        zonesMap[zoneName] = {
          count: 0,
          sumPrice: 0,
          sumLat: 0,
          sumLng: 0,
          props: []
        };
      }
      zonesMap[zoneName].count += 1;
      zonesMap[zoneName].sumPrice += prop.price;
      zonesMap[zoneName].sumLat += prop.coordinates.lat;
      zonesMap[zoneName].sumLng += prop.coordinates.lng;
      zonesMap[zoneName].props.push(prop);
    });

    const maxCount = Math.max(...Object.values(zonesMap).map(z => z.count), 1);

    const calculatedZones: ZoneActivity[] = Object.entries(zonesMap).map(([name, data]) => {
      return {
        name,
        count: data.count,
        avgPrice: Math.round(data.sumPrice / data.count),
        center: {
          lat: data.sumLat / data.count,
          lng: data.sumLng / data.count
        },
        densityScore: Math.round((data.count / maxCount) * 100)
      };
    }).sort((a, b) => b.count - a.count);

    setZoneActivities(calculatedZones);
  }, [properties]);

  useEffect(() => {
    let cancelled = false;
    loadLeaflet()
      .then(() => {
        if (!cancelled) setLeafletReady(true);
      })
      .catch(() => {
        if (!cancelled) setLeafletError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Leaflet Map Initialization and Layer drawing
  useEffect(() => {
    if (!leafletReady) return;
    const L = (window as any).L;
    if (!L || !mapContainerRef.current) return;

    // 1. Initialize map if it doesn't exist
    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: false // Move zoom control to custom position later or handle cleanly
      }).setView([-34.6037, -58.3816], 12);
      
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(map);

      // Add elegant custom zoom control in bottom right
      L.control.zoom({
        position: 'bottomright'
      }).addTo(map);

      mapRef.current = map;
    }

    const map = mapRef.current;

    // 2. Clear previous layers
    if (layersGroupRef.current) {
      layersGroupRef.current.clearLayers();
    } else {
      layersGroupRef.current = L.featureGroup().addTo(map);
    }

    const layersGroup = layersGroupRef.current;

    // 3. Render either markers or heat maps
    if (mapMode === 'markers') {
      // STANDARD MARKERS VIEW
      properties.forEach((property) => {
        const opTag = property.operation === 'Sale' ? 'Venta' : 'Alquiler';
        const priceLabel = formatPrice(property.price, property.currency);
        
        const popupContent = `
          <div class="cursor-pointer font-sans" style="width: 240px;">
            <div style="position: relative; height: 110px; overflow: hidden; border-radius: 8px 8px 0 0;">
              <img src="${property.imageUrl}" style="width: 100%; height: 100%; object-cover: cover;" />
              <div style="position: absolute; top: 8px; left: 8px; background: #1e3a8a; color: white; font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 4px; text-transform: uppercase;">
                ${opTag}
              </div>
            </div>
            <div style="padding: 10px; background: white; border-radius: 0 0 8px 8px;">
              <h4 style="font-weight: 700; color: #1e293b; font-size: 13px; margin: 0 0 4px 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${property.title}
              </h4>
              <p style="font-weight: 800; color: #2563eb; font-size: 14px; margin: 0 0 6px 0;">
                ${priceLabel}
              </p>
              <div style="display: flex; gap: 8px; color: #64748b; font-size: 11px;">
                <span>🛏️ ${property.beds} Dorm.</span>
                <span>🛁 ${property.baths} Baños</span>
                <span>📐 ${property.sqft} m²</span>
              </div>
            </div>
          </div>
        `;

        // Modern flat blue dot or standard Leaflet icon
        const marker = L.marker([property.coordinates.lat, property.coordinates.lng])
          .bindPopup(popupContent, {
            maxWidth: 260,
            className: 'custom-leaflet-popup'
          });

        marker.on('click', () => {
          setSelectedZone(getNeighborhoodName(property.location));
        });

        marker.addTo(layersGroup);
      });
    } else {
      // SOPHISTICATED HEATMAP GRADIENTS VIEW
      // For each property, we project overlapping concentric circles with color scaling.
      // High density areas where properties cluster will visually combine opacities to produce brilliant hot spots.
      properties.forEach((property) => {
        const coords = [property.coordinates.lat, property.coordinates.lng];

        // 1. Outer Ring: Low Heat (Yellowish-gold with low opacity)
        const outerCircle = L.circle(coords, {
          radius: heatRadius,
          fillColor: '#eab308', // yellow-500
          fillOpacity: heatIntensity * 0.22,
          stroke: false,
          interactive: false
        });

        // 2. Middle Ring: Mid Heat (Orange with medium-low opacity)
        const midCircle = L.circle(coords, {
          radius: heatRadius * 0.55,
          fillColor: '#f97316', // orange-500
          fillOpacity: heatIntensity * 0.45,
          stroke: false,
          interactive: false
        });

        // 3. Inner core: High Heat (Red with higher opacity)
        const innerCircle = L.circle(coords, {
          radius: heatRadius * 0.22,
          fillColor: '#ef4444', // red-500
          fillOpacity: heatIntensity * 0.85,
          stroke: false,
          interactive: false
        });

        outerCircle.addTo(layersGroup);
        midCircle.addTo(layersGroup);
        innerCircle.addTo(layersGroup);
      });

      // Overlay a subtle hover trigger at the center of each zone cluster to show info
      zoneActivities.forEach((zone) => {
        const zoneCircle = L.circle([zone.center.lat, zone.center.lng], {
          radius: heatRadius * 0.7,
          color: '#2563eb',
          weight: 1.5,
          dashArray: '4, 4',
          fillColor: 'transparent',
          fillOpacity: 0,
          interactive: true
        }).bindTooltip(
          `<strong>Zona: ${zone.name}</strong><br/>Actividad: ${zone.count} publicaciones<br/>Puntaje Densidad: ${zone.densityScore}/100`,
          { permanent: false, direction: 'top', className: 'custom-map-tooltip' }
        );

        zoneCircle.on('click', () => {
          setSelectedZone(zone.name);
          map.flyTo([zone.center.lat, zone.center.lng], 14, { animate: true, duration: 1.5 });
        });

        zoneCircle.addTo(layersGroup);
      });
    }

    // 4. Fit bounds to contain all markers/heat nodes
    if (properties.length > 0) {
      map.fitBounds(layersGroup.getBounds(), { padding: [50, 50] });
    }

    // Connect standard window listener for popup clicks
    const handlePopupClick = (e: any) => {
      const propId = e.detail;
      const prop = properties.find(p => p.id === propId);
      if (prop) onPropertyClick(prop);
    };

    window.addEventListener('property-click', handlePopupClick);

    return () => {
      window.removeEventListener('property-click', handlePopupClick);
    };
  }, [leafletReady, properties, mapMode, heatRadius, heatIntensity, zoneActivities]);

  // Fly to neighborhood cluster
  const flyToZone = (zone: ZoneActivity) => {
    setSelectedZone(zone.name);
    if (mapRef.current) {
      mapRef.current.flyTo([zone.center.lat, zone.center.lng], 14, {
        animate: true,
        duration: 1.2
      });
    }
  };

  return (
    <div className="w-full bg-white rounded-xl overflow-hidden border border-gray-150 shadow-md flex flex-col lg:flex-row h-auto lg:h-[600px] font-sans dark:bg-gray-900 dark:border-gray-800">
      
      {/* Left Content Map Screen */}
      <div className="flex-grow relative h-[360px] sm:h-[420px] lg:h-full">
        
        {/* Leaflet Raw Container */}
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {!leafletReady && !leafletError && (
          <div className="absolute inset-0 z-30 bg-slate-50 flex flex-col items-center justify-center gap-2 text-slate-500 dark:bg-gray-950 dark:text-gray-400">
            <div className="w-8 h-8 border-2 border-blue-900 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-semibold">Cargando mapa interactivo...</span>
          </div>
        )}

        {leafletError && (
          <div className="absolute inset-0 z-30 bg-slate-50 flex flex-col items-center justify-center p-4 text-center text-slate-600 dark:bg-gray-950 dark:text-gray-300">
            <p className="text-sm font-bold">No pudimos cargar el mapa</p>
            <p className="text-xs mt-1">Verificá tu conexión e intentá nuevamente.</p>
          </div>
        )}

        {/* Dynamic Map HUD Overlays */}
        
        {/* Top-Left: Mode Toggle Switch Card */}
        <div className="absolute top-3 left-3 right-3 sm:right-auto z-20 bg-white/95 backdrop-blur-md p-2.5 sm:p-3 rounded-xl border border-gray-150 shadow-xl sm:max-w-[280px] dark:bg-gray-900/95 dark:border-gray-800">
          <div className="hidden sm:flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-lg bg-orange-100 text-orange-600">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-800 tracking-tight uppercase dark:text-gray-100">Visualización de Actividad</h3>
              <p className="text-[9px] text-slate-500 font-medium dark:text-gray-400">Zonas con mayor demanda inmobiliaria</p>
            </div>
          </div>

          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 dark:bg-gray-800">
            <button
              onClick={() => setMapMode('heatmap')}
              className={`flex-1 py-1.5 rounded-md text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                mapMode === 'heatmap'
                  ? 'bg-blue-700 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-gray-300'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Mapa de Calor
            </button>
            <button
              onClick={() => setMapMode('markers')}
              className={`flex-1 py-1.5 rounded-md text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                mapMode === 'markers'
                  ? 'bg-blue-700 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-gray-300'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              Ubicaciones
            </button>
          </div>
        </div>

        {/* Bottom-Left: Heatmap Sliders Controls panel (rendered only in heatmap mode) */}
        {mapMode === 'heatmap' && (
          <div className="absolute bottom-4 left-4 z-20 bg-white/95 backdrop-blur-md p-3.5 rounded-xl border border-gray-150 shadow-xl w-[260px] hidden sm:block dark:bg-gray-900/95 dark:border-gray-800">
            <h4 className="text-[10px] font-black text-slate-700 tracking-wider uppercase mb-2.5 flex items-center gap-1.5 dark:text-gray-200">
              <Sliders className="w-3.5 h-3.5 text-blue-600" />
              Parámetros de Calor
            </h4>

            <div className="space-y-2.5">
              {/* Radius slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-bold text-slate-500 dark:text-gray-400">
                  <span>Radio de Sensibilidad</span>
                  <span className="text-blue-600">{heatRadius}m</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="1500"
                  step="100"
                  value={heatRadius}
                  onChange={(e) => setHeatRadius(Number(e.target.value))}
                  className="w-full accent-blue-600 h-1 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              {/* Intensity slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-bold text-slate-500 dark:text-gray-400">
                  <span>Intensidad de Color</span>
                  <span className="text-blue-600">{Math.round(heatIntensity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.15"
                  max="0.9"
                  step="0.05"
                  value={heatIntensity}
                  onChange={(e) => setHeatIntensity(Number(e.target.value))}
                  className="w-full accent-blue-600 h-1 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Scale/Legend indicators */}
            <div className="mt-3.5 pt-2.5 border-t border-slate-150">
              <div className="flex items-center justify-between text-[8px] font-bold text-slate-400 mb-1">
                <span>Rango de Actividad</span>
                <span>Copias</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="h-1.5 flex-1 rounded bg-red-500" title="Alta Actividad" />
                <div className="h-1.5 flex-1 rounded bg-orange-500" title="Media Actividad" />
                <div className="h-1.5 flex-1 rounded bg-yellow-400" title="Baja Actividad" />
              </div>
              <div className="flex justify-between text-[8px] font-bold text-slate-500 mt-1 dark:text-gray-400">
                <span className="flex items-center gap-0.5"><span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" /> Alta</span>
                <span className="flex items-center gap-0.5"><span className="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block" /> Media</span>
                <span className="flex items-center gap-0.5"><span className="w-1.5 h-1.5 rounded-full bg-yellow-400 inline-block" /> Baja</span>
              </div>
            </div>
          </div>
        )}

        {/* Empty state alert inside map if no data found */}
        {properties.length === 0 && (
          <div className="absolute inset-0 z-20 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center">
            <div className="bg-white p-5 rounded-2xl shadow-2xl border border-slate-100 max-w-xs text-center dark:bg-gray-900">
              <HelpCircle className="w-12 h-12 text-slate-350 mx-auto mb-3" />
              <h4 className="font-bold text-slate-800 text-sm mb-1 dark:text-gray-100">Sin datos de actividad</h4>
              <p className="text-xs text-slate-500 leading-relaxed dark:text-gray-400">
                Ajustá o limpiá los filtros de búsqueda para poder mapear la actividad inmobiliaria.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Right side Neighborhood/Zone Activity analytical breakdown board */}
      <AnimatePresence>
        {showStatsPanel && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25 } }}
            exit={{ opacity: 0 }}
            className="w-full lg:w-[320px] shrink-0 bg-slate-950 text-white p-4 sm:p-5 flex flex-col border-t lg:border-t-0 lg:border-l border-slate-850 h-[260px] lg:h-full select-none overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-1.5 text-blue-400">
                <BarChart3 className="w-4 h-4" />
                <h3 className="text-xs font-black tracking-wider uppercase">Foco de Densidad</h3>
              </div>
              <span className="bg-blue-600/20 border border-blue-500/20 text-blue-400 text-[9px] font-black tracking-wider px-2 py-0.5 rounded-full uppercase">
                {operationType === 'Sale' ? 'Venta' : 'Alquiler'}
              </span>
            </div>

            {/* Quick stats board */}
            <div className="grid grid-cols-2 gap-3 mb-5 shrink-0">
              <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Total Zonas</span>
                <span className="text-lg font-black tracking-tight text-white flex items-center gap-1">
                  {zoneActivities.length}
                  <Activity className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
                </span>
              </div>
              <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-850">
                <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Propiedades</span>
                <span className="text-lg font-black tracking-tight text-white">{properties.length}</span>
              </div>
            </div>

            {/* Scrollable Zones List */}
            <div className="flex-grow overflow-y-auto space-y-2.5 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
              <h4 className="text-[10px] font-black text-slate-400 tracking-wider uppercase mb-2">
                Ranking de Actividad por Zona
              </h4>

              {zoneActivities.length > 0 ? (
                zoneActivities.map((zone, idx) => {
                  const isSelected = selectedZone === zone.name;
                  
                  // Get visual heat color based on density rank
                  const heatColorClass = 
                    idx === 0 ? 'bg-red-500' :
                    idx === 1 ? 'bg-orange-500' :
                    'bg-yellow-500';

                  return (
                    <button
                      key={zone.name}
                      onClick={() => flyToZone(zone)}
                      className={`w-full text-left p-3 rounded-xl border transition-all duration-200 group relative flex flex-col ${
                        isSelected 
                          ? 'bg-blue-600/20 border-blue-500 shadow-lg shadow-blue-900/10' 
                          : 'bg-slate-900/50 border-slate-850 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex justify-between items-center w-full mb-1">
                        <span className="font-bold text-xs truncate max-w-[160px] text-slate-200 group-hover:text-white transition-colors">
                          {zone.name}
                        </span>
                        
                        {/* Bullet badge */}
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${heatColorClass}`} />
                          <span className="text-[10px] font-extrabold text-white">
                            {zone.count} {zone.count === 1 ? 'prop' : 'props'}
                          </span>
                        </div>
                      </div>

                      {/* Micro Progress Bar indicating listing density scale */}
                      <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden mb-1.5 mt-1">
                        <div 
                          className={`h-full rounded-full ${
                            idx === 0 ? 'bg-gradient-to-r from-orange-500 to-red-500' :
                            idx === 1 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                            'bg-yellow-400'
                          }`}
                          style={{ width: `${zone.densityScore}%` }}
                        />
                      </div>

                      {/* Pricing metric */}
                      <div className="flex justify-between items-center w-full mt-0.5">
                        <span className="text-[9px] text-slate-400 font-medium">Promedio Precio</span>
                        <span className="text-[10px] font-black text-blue-400">
                          {operationType === 'Rent' ? 'ARS' : 'USD'} ${zone.avgPrice.toLocaleString('es-AR')}
                        </span>
                      </div>

                      {/* Click indicator helper inside selection */}
                      <ChevronRight className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-blue-400" />
                    </button>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-500 text-[11px] dark:text-gray-400">
                  Filtre propiedades para cargar estadísticas.
                </div>
              )}
            </div>

            {/* Quick alert details block */}
            <div className="bg-slate-900 rounded-xl p-3 mt-4 border border-slate-850 shrink-0">
              <p className="text-[9px] text-slate-400 leading-relaxed flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Análisis de Actividad en Tiempo Real</strong>. Los focos de calor se recalculan al instante según tus filtros aplicados de zona, precio y ambiente.
                </span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
