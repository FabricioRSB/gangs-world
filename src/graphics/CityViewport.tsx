import { useEffect, useRef, useState } from 'react';
import maplibregl, { type Map as MapLibreMap } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const RIO_GRANDE_CENTER: [number, number] = [-52.09861, -32.035];

export default function CityViewport() {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    if (!hostRef.current) return;

    const map = new maplibregl.Map({
      container: hostRef.current,
      style: {
        version: 8,
        sources: {
          openstreetmap: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            maxzoom: 19,
            attribution: '© OpenStreetMap contributors',
          },
        },
        layers: [
          {
            id: 'openstreetmap-raster',
            type: 'raster',
            source: 'openstreetmap',
            paint: { 'raster-saturation': -0.35, 'raster-contrast': 0.08 },
          },
        ],
      },
      center: RIO_GRANDE_CENTER,
      zoom: 13,
      minZoom: 9,
      maxZoom: 19,
      pitch: 35,
      bearing: -12,
      maxPitch: 60,
      renderWorldCopies: false,
      attributionControl: { compact: false },
      cooperativeGestures: true,
    });

    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: true, visualizePitch: true }), 'top-right');

    map.once('load', () => {
      setStatus('ready');
      new maplibregl.Marker({ color: '#d4a968' })
        .setLngLat(RIO_GRANDE_CENTER)
        .setPopup(
          new maplibregl.Popup({ offset: 26 }).setText(
            'Rio Grande, RS — centro urbano de referência da campanha.',
          ),
        )
        .addTo(map);
    });

    map.on('error', () => {
      setStatus(current => current === 'ready' ? current : 'error');
    });

    return () => {
      mapRef.current = null;
      map.remove();
    };
  }, []);

  return (
    <div className="city-map-frame">
      <div className="city-viewport" ref={hostRef} aria-label="Mapa interativo de Rio Grande, Rio Grande do Sul" />
      {status !== 'ready' && (
        <div className={status === 'error' ? 'map-status map-status-error' : 'map-status'}>
          {status === 'error' ? 'Não foi possível carregar o mapa. Verifique sua conexão e tente novamente.' : 'Carregando mapa de Rio Grande…'}
        </div>
      )}
      <div className="map-coordinate-chip">32°02′06″ S · 52°05′55″ O</div>
    </div>
  );
}
