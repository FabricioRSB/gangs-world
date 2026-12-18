import { useEffect, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl, Popup } from 'maplibre-gl';
import type { FeatureCollection, Polygon } from 'geojson';
import 'maplibre-gl/dist/maplibre-gl.css';

const RIO_GRANDE_CENTER: [number, number] = [-52.09861, -32.035];

type GameZone = {
  id: string;
  name: string;
  description: string;
  color: string;
  status: string;
};

const GAME_ZONES: FeatureCollection<Polygon, GameZone> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        id: 'sector-west',
        name: 'Setor Sul-Oeste',
        description: 'Área demonstrativa para futuras construções, serviços e atividades civis do jogo.',
        color: '#c99b60',
        status: 'Em desenvolvimento',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-52.1066, -32.0412], [-52.0986, -32.0412],
          [-52.0986, -32.0350], [-52.1066, -32.0350],
          [-52.1066, -32.0412],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'sector-east',
        name: 'Setor Sul-Leste',
        description: 'Área demonstrativa reservada para expansão urbana e serviços fictícios.',
        color: '#78a99a',
        status: 'Em desenvolvimento',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-52.0986, -32.0412], [-52.0906, -32.0412],
          [-52.0906, -32.0350], [-52.0986, -32.0350],
          [-52.0986, -32.0412],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'sector-north',
        name: 'Setor Norte-Oeste',
        description: 'Área demonstrativa para bairros, equipamentos públicos e pontos de interesse fictícios.',
        color: '#8e9ac4',
        status: 'Em desenvolvimento',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-52.1066, -32.0350], [-52.0986, -32.0350],
          [-52.0986, -32.0288], [-52.1066, -32.0288],
          [-52.1066, -32.0350],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'sector-south',
        name: 'Setor Norte-Leste',
        description: 'Área demonstrativa para moradias, lazer e infraestrutura urbana fictícia.',
        color: '#b18db8',
        status: 'Em desenvolvimento',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-52.0986, -32.0350], [-52.0906, -32.0350],
          [-52.0906, -32.0288], [-52.0986, -32.0288],
          [-52.0986, -32.0350],
        ]],
      },
    },
  ],
};

export default function CityViewport() {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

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
      map.addSource('game-zones', {
        type: 'geojson',
        data: GAME_ZONES,
      });

      map.addLayer({
        id: 'game-zones-fill',
        type: 'fill',
        source: 'game-zones',
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': 0.19,
        },
      });

      map.addLayer({
        id: 'game-zones-outline',
        type: 'line',
        source: 'game-zones',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 2,
          'line-opacity': 0.9,
          'line-dasharray': [2, 1.5],
        },
      });

      map.on('click', 'game-zones-fill', event => {
        const feature = event.features?.[0];
        const properties = feature?.properties as GameZone | undefined;
        if (!properties) return;

        new Popup({ closeButton: true, closeOnClick: true, offset: 10 })
          .setLngLat(event.lngLat)
          .setHTML(
            '<div class="game-zone-popup">' +
              '<strong>' + properties.name + '</strong>' +
              '<p>' + properties.description + '</p>' +
              '<span>' + properties.status + ' · setor fictício</span>' +
            '</div>',
          )
          .addTo(map);
      });

      map.on('mouseenter', 'game-zones-fill', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'game-zones-fill', () => {
        map.getCanvas().style.cursor = '';
      });

      setStatus('ready');
      new Marker({ color: '#e3c18a' })
        .setLngLat(RIO_GRANDE_CENTER)
        .setPopup(
          new Popup({ offset: 26 }).setText(
            'Rio Grande, RS — referência geográfica inicial da campanha.',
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
      <div
        className="city-viewport"
        ref={hostRef}
        aria-label="Mapa interativo de Rio Grande com setores demonstrativos fictícios"
      />
      {status !== 'ready' && (
        <div className={status === 'error' ? 'map-status map-status-error' : 'map-status'}>
          {status === 'error'
            ? 'Não foi possível carregar o mapa. Verifique sua conexão e tente novamente.'
            : 'Carregando mapa e setores da cidade…'}
        </div>
      )}
      <div className="map-coordinate-chip">SETORES DE JOGO · FICTÍCIOS</div>
      <div className="map-legend" aria-label="Legenda dos setores">
        <span><i className="legend-west" /> Sul-Oeste</span>
        <span><i className="legend-east" /> Sul-Leste</span>
        <span><i className="legend-north" /> Norte-Oeste</span>
        <span><i className="legend-south" /> Norte-Leste</span>
      </div>
    </div>
  );
}
