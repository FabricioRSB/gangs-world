import { useEffect, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl, Popup } from 'maplibre-gl';
import type { FeatureCollection, Point, Polygon } from 'geojson';
import 'maplibre-gl/dist/maplibre-gl.css';

const RIO_GRANDE_CENTER: [number, number] = [-52.09861, -32.035];

type GameZone = {
  id: string;
  name: string;
  description: string;
  color: string;
  status: string;
};

type GamePlace = {
  id: string;
  name: string;
  category: string;
  description: string;
};

type MapSelection = {
  name: string;
  category: string;
  description: string;
  kind: 'Setor fictício' | 'Ponto de interesse';
};

const GAME_ZONES: FeatureCollection<Polygon, GameZone> = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { id: 'sector-west', name: 'Setor Sul-Oeste', description: 'Área demonstrativa para futuras construções, serviços e atividades civis do jogo.', color: '#c99b60', status: 'Em desenvolvimento' }, geometry: { type: 'Polygon', coordinates: [[[-52.1066, -32.0412], [-52.0986, -32.0412], [-52.0986, -32.0350], [-52.1066, -32.0350], [-52.1066, -32.0412]]] } },
    { type: 'Feature', properties: { id: 'sector-east', name: 'Setor Sul-Leste', description: 'Área demonstrativa reservada para expansão urbana e serviços fictícios.', color: '#78a99a', status: 'Em desenvolvimento' }, geometry: { type: 'Polygon', coordinates: [[[-52.0986, -32.0412], [-52.0906, -32.0412], [-52.0906, -32.0350], [-52.0986, -32.0350], [-52.0986, -32.0412]]] } },
    { type: 'Feature', properties: { id: 'sector-north', name: 'Setor Norte-Oeste', description: 'Área demonstrativa para bairros, equipamentos públicos e pontos de interesse fictícios.', color: '#8e9ac4', status: 'Em desenvolvimento' }, geometry: { type: 'Polygon', coordinates: [[[-52.1066, -32.0350], [-52.0986, -32.0350], [-52.0986, -32.0288], [-52.1066, -32.0288], [-52.1066, -32.0350]]] } },
    { type: 'Feature', properties: { id: 'sector-south', name: 'Setor Norte-Leste', description: 'Área demonstrativa para moradias, lazer e infraestrutura urbana fictícia.', color: '#b18db8', status: 'Em desenvolvimento' }, geometry: { type: 'Polygon', coordinates: [[[-52.0986, -32.0350], [-52.0906, -32.0350], [-52.0906, -32.0288], [-52.0986, -32.0288], [-52.0986, -32.0350]]] } },
  ],
};

const GAME_PLACES: FeatureCollection<Point, GamePlace> = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { id: 'square', name: 'Praça da Estação', category: 'Lazer', description: 'Ponto de lazer fictício para encontros e eventos comunitários.' }, geometry: { type: 'Point', coordinates: [-52.1022, -32.0382] } },
    { type: 'Feature', properties: { id: 'clinic', name: 'Clínica do Porto', category: 'Saúde', description: 'Equipamento de saúde fictício que poderá atender moradores da cidade.' }, geometry: { type: 'Point', coordinates: [-52.0947, -32.0384] } },
    { type: 'Feature', properties: { id: 'school', name: 'Escola Horizonte', category: 'Educação', description: 'Equipamento educacional fictício para futuras mecânicas de desenvolvimento urbano.' }, geometry: { type: 'Point', coordinates: [-52.1020, -32.0317] } },
    { type: 'Feature', properties: { id: 'park', name: 'Parque das Águas', category: 'Natureza', description: 'Área verde fictícia reservada para lazer e qualidade de vida.' }, geometry: { type: 'Point', coordinates: [-52.0948, -32.0316] } },
  ],
};

export default function CityViewport() {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [selection, setSelection] = useState<MapSelection | null>(null);

  useEffect(() => {
    if (!hostRef.current) return;

    const map = new MapLibreMap({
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
    map.addControl(new NavigationControl({ showCompass: true, visualizePitch: true }), 'top-right');

    map.once('load', () => {
      map.addSource('game-zones', { type: 'geojson', data: GAME_ZONES });
      map.addLayer({
        id: 'game-zones-fill',
        type: 'fill',
        source: 'game-zones',
        paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.19 },
      });
      map.addLayer({
        id: 'game-zones-outline',
        type: 'line',
        source: 'game-zones',
        paint: { 'line-color': ['get', 'color'], 'line-width': 2, 'line-opacity': 0.9, 'line-dasharray': [2, 1.5] },
      });

      map.addSource('game-places', { type: 'geojson', data: GAME_PLACES });
      map.addLayer({
        id: 'game-places-halo',
        type: 'circle',
        source: 'game-places',
        paint: { 'circle-radius': 9, 'circle-color': '#17212a', 'circle-stroke-color': '#f0d3a0', 'circle-stroke-width': 2 },
      });
      map.addLayer({
        id: 'game-places-dot',
        type: 'circle',
        source: 'game-places',
        paint: { 'circle-radius': 4, 'circle-color': '#d8ad70' },
      });
      map.addLayer({
        id: 'game-places-label',
        type: 'symbol',
        source: 'game-places',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Open Sans Semibold'],
          'text-size': 10,
          'text-offset': [0, 1.7],
          'text-anchor': 'top',
          'text-allow-overlap': false,
        },
        paint: { 'text-color': '#f3e7d2', 'text-halo-color': '#18212a', 'text-halo-width': 1.5 },
      });

      map.on('click', 'game-places-dot', event => {
        const properties = event.features?.[0]?.properties as GamePlace | undefined;
        if (!properties) return;
        setSelection({ name: properties.name, category: properties.category, description: properties.description, kind: 'Ponto de interesse' });
        new Popup({ closeButton: true, closeOnClick: true, offset: 12 })
          .setLngLat(event.lngLat)
          .setHTML('<div class="game-zone-popup"><strong>' + properties.name + '</strong><p>' + properties.description + '</p><span>' + properties.category + ' · local fictício</span></div>')
          .addTo(map);
      });

      map.on('click', 'game-zones-fill', event => {
        const properties = event.features?.[0]?.properties as GameZone | undefined;
        if (!properties) return;
        setSelection({ name: properties.name, category: properties.status, description: properties.description, kind: 'Setor fictício' });
        new Popup({ closeButton: true, closeOnClick: true, offset: 10 })
          .setLngLat(event.lngLat)
          .setHTML('<div class="game-zone-popup"><strong>' + properties.name + '</strong><p>' + properties.description + '</p><span>' + properties.status + ' · setor fictício</span></div>')
          .addTo(map);
      });

      for (const layer of ['game-zones-fill', 'game-places-dot']) {
        map.on('mouseenter', layer, () => { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = ''; });
      }

      setStatus('ready');
      new Marker({ color: '#e3c18a' })
        .setLngLat(RIO_GRANDE_CENTER)
        .setPopup(new Popup({ offset: 26 }).setText('Rio Grande, RS — referência geográfica inicial da campanha.'))
        .addTo(map);
    });

    map.on('error', () => setStatus(current => current === 'ready' ? current : 'error'));
    return () => {
      mapRef.current = null;
      map.remove();
    };
  }, []);

  return (
    <div className="city-map-frame">
      <div className="city-viewport" ref={hostRef} aria-label="Mapa interativo de Rio Grande com setores e pontos de interesse fictícios" />
      {status !== 'ready' && (
        <div className={status === 'error' ? 'map-status map-status-error' : 'map-status'}>
          {status === 'error' ? 'Não foi possível carregar o mapa. Verifique sua conexão e tente novamente.' : 'Carregando mapa e pontos de interesse…'}
        </div>
      )}
      <div className="map-coordinate-chip">SETORES E LOCAIS · FICTÍCIOS</div>
      {selection && (
        <section style={{ position: 'absolute', left: 12, top: 48, zIndex: 3, width: 'min(270px, calc(100% - 24px))', padding: '11px 13px', background: '#111820ed', border: '1px solid #8b7555', boxShadow: '0 5px 18px #0008', pointerEvents: 'auto' }} aria-live="polite">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ color: '#d8ad70', fontSize: 8, letterSpacing: 1.1, textTransform: 'uppercase' }}>{selection.kind}</span>
            <button onClick={() => setSelection(null)} aria-label="Fechar detalhes" style={{ color: '#cbd0d8', background: 'transparent', border: 0, fontSize: 17, lineHeight: 1, padding: 0 }}>×</button>
          </div>
          <strong style={{ display: 'block', color: '#f0e4ce', font: '700 17px Barlow Condensed', marginTop: 5 }}>{selection.name}</strong>
          <p style={{ color: '#b9c0ca', fontSize: 10, lineHeight: 1.5, margin: '5px 0 7px' }}>{selection.description}</p>
          <span style={{ color: '#d8ad70', fontSize: 8, letterSpacing: .7, textTransform: 'uppercase' }}>{selection.category}</span>
        </section>
      )}
      <div className="map-legend" aria-label="Legenda dos setores">
        <span><i className="legend-west" /> Sul-Oeste</span>
        <span><i className="legend-east" /> Sul-Leste</span>
        <span><i className="legend-north" /> Norte-Oeste</span>
        <span><i className="legend-south" /> Norte-Leste</span>
      </div>
      <div className="map-place-hint"><i /> Toque nos setores ou pontos para selecionar</div>
    </div>
  );
}
