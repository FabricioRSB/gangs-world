import { useEffect, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl, Popup } from 'maplibre-gl';
import type { Feature, FeatureCollection, Point, Polygon } from 'geojson';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { CityBuilding } from '../engine/types';
import { useCampaignStore } from '../stores/campaign';
import { BUILDING_CATALOG, DEMOLITION_REFUND_RATE, MAX_BUILDING_LEVEL } from '../engine/buildings';

const CENTER: [number, number] = [-52.09861, -32.035];

type Zone = { id: string; name: string; description: string; color: string; status: string };
type Place = { id: string; name: string; category: string; description: string };
type Neighborhood = { id: string; name: string; sector: string; profile: string; description: string; color: string };
type Lot = { id: string; name: string; neighborhood: string; sector: string; profile: string; status: string; description: string };
type Selection = { kind: string; name: string; category: string; description: string; lotId?: string; neighborhood?: string; coordinates?: [number, number]; buildingId?: string };

const ZONES: FeatureCollection<Polygon, Zone> = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { id: 'sw', name: 'Setor Sul-Oeste', description: 'Setor demonstrativo fictício.', color: '#c99b60', status: 'Setor de planejamento' }, geometry: { type: 'Polygon', coordinates: [[[-52.1066,-32.0412],[-52.0986,-32.0412],[-52.0986,-32.035],[-52.1066,-32.035],[-52.1066,-32.0412]]] } },
    { type: 'Feature', properties: { id: 'se', name: 'Setor Sul-Leste', description: 'Setor demonstrativo fictício.', color: '#78a99a', status: 'Setor de planejamento' }, geometry: { type: 'Polygon', coordinates: [[[-52.0986,-32.0412],[-52.0906,-32.0412],[-52.0906,-32.035],[-52.0986,-32.035],[-52.0986,-32.0412]]] } },
    { type: 'Feature', properties: { id: 'nw', name: 'Setor Norte-Oeste', description: 'Setor demonstrativo fictício.', color: '#8e9ac4', status: 'Setor de planejamento' }, geometry: { type: 'Polygon', coordinates: [[[-52.1066,-32.035],[-52.0986,-32.035],[-52.0986,-32.0288],[-52.1066,-32.0288],[-52.1066,-32.035]]] } },
    { type: 'Feature', properties: { id: 'ne', name: 'Setor Norte-Leste', description: 'Setor demonstrativo fictício.', color: '#b18db8', status: 'Setor de planejamento' }, geometry: { type: 'Polygon', coordinates: [[[-52.0986,-32.035],[-52.0906,-32.035],[-52.0906,-32.0288],[-52.0986,-32.0288],[-52.0986,-32.035]]] } },
  ],
};

const NEIGHBORHOOD_DATA = [
  { id: 'estuario', name: 'Estuário', sector: 'Setor Sul-Oeste', profile: 'Residencial', description: 'Área residencial fictícia com terrenos destinados a moradias.', color: '#c99b60', bounds: [-52.1066,-32.0412,-52.0986,-32.0381] },
  { id: 'docas', name: 'Vila das Docas', sector: 'Setor Sul-Oeste', profile: 'Comercial', description: 'Área fictícia de comércio local e serviços comunitários.', color: '#c99b60', bounds: [-52.1066,-32.0381,-52.0986,-32.035] },
  { id: 'marinheiros', name: 'Jardim dos Marinheiros', sector: 'Setor Sul-Leste', profile: 'Residencial', description: 'Área residencial fictícia com espaços para expansão.', color: '#78a99a', bounds: [-52.0986,-32.0412,-52.0906,-32.0381] },
  { id: 'farol', name: 'Alto do Farol', sector: 'Setor Sul-Leste', profile: 'Misto', description: 'Área fictícia de uso misto, com moradias e serviços.', color: '#78a99a', bounds: [-52.0986,-32.0381,-52.0906,-32.035] },
  { id: 'horizonte', name: 'Parque Horizonte', sector: 'Setor Norte-Oeste', profile: 'Verde e residencial', description: 'Área fictícia com praças, arborização e moradias.', color: '#8e9ac4', bounds: [-52.1066,-32.035,-52.0986,-32.0319] },
  { id: 'estacao', name: 'Vila da Estação', sector: 'Setor Norte-Oeste', profile: 'Serviços', description: 'Área fictícia com equipamentos comunitários e serviços.', color: '#8e9ac4', bounds: [-52.1066,-32.0319,-52.0986,-32.0288] },
  { id: 'aguas', name: 'Jardins das Águas', sector: 'Setor Norte-Leste', profile: 'Verde e residencial', description: 'Área fictícia com áreas verdes e terrenos residenciais.', color: '#b18db8', bounds: [-52.0986,-32.035,-52.0906,-32.0319] },
  { id: 'porto', name: 'Novo Porto', sector: 'Setor Norte-Leste', profile: 'Misto', description: 'Área fictícia de uso misto para futuras atividades civis.', color: '#b18db8', bounds: [-52.0986,-32.0319,-52.0906,-32.0288] },
] as const;

function polygon<T>(properties: T, west: number, south: number, east: number, north: number): Feature<Polygon, T> {
  return { type: 'Feature', properties, geometry: { type: 'Polygon', coordinates: [[[west,south],[east,south],[east,north],[west,north],[west,south]]] } };
}

const NEIGHBORHOODS: FeatureCollection<Polygon, Neighborhood> = {
  type: 'FeatureCollection',
  features: NEIGHBORHOOD_DATA.map(n => polygon({
    id: n.id, name: n.name, sector: n.sector, profile: n.profile, description: n.description, color: n.color,
  }, n.bounds[0], n.bounds[1], n.bounds[2], n.bounds[3])),
};


function createLots(buildings: CityBuilding[]): FeatureCollection<Polygon, Lot> {
  const occupiedLots = new Set(buildings.map(building => building.lotId));
  return {
  type: 'FeatureCollection',
  features: NEIGHBORHOOD_DATA.flatMap(n => {
    const [w,s,e,north] = n.bounds;
    const mx = (w+e)/2, my = (s+north)/2;
    const cells = [
      { suffix: 'A', w, s: my, e: mx, n: north },
      { suffix: 'B', w: mx, s: my, e, n: north },
      { suffix: 'C', w, s, e: mx, n: my },
      { suffix: 'D', w: mx, s, e, n: my },
    ];
    return cells.map(cell => polygon({
      id: n.id + '-' + cell.suffix.toLowerCase(),
      name: n.name + ' · Lote ' + cell.suffix,
      neighborhood: n.name,
      sector: n.sector,
      profile: n.profile,
      status: occupiedLots.has(n.id + '-' + cell.suffix.toLowerCase()) ? 'Edifício demonstrativo' : 'Disponível para planejamento',
      description: occupiedLots.has(n.id + '-' + cell.suffix.toLowerCase()) ? 'Terreno com edifício civil demonstrativo. A construção é apenas visual e não altera o caixa ou a economia.' : 'Terreno fictício disponível para planejamento. Ainda não possui construção e não altera o caixa ou a economia da campanha.',
    }, cell.w, cell.s, cell.e, cell.n));
  }),
  };
}

const PLACES: FeatureCollection<Point, Place> = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { id: 'square', name: 'Praça da Estação', category: 'Lazer', description: 'Ponto de lazer fictício para encontros e eventos comunitários.' }, geometry: { type: 'Point', coordinates: [-52.1022,-32.0382] } },
    { type: 'Feature', properties: { id: 'clinic', name: 'Clínica do Porto', category: 'Saúde', description: 'Equipamento de saúde fictício para futuras mecânicas urbanas.' }, geometry: { type: 'Point', coordinates: [-52.0947,-32.0384] } },
    { type: 'Feature', properties: { id: 'school', name: 'Escola Horizonte', category: 'Educação', description: 'Equipamento educacional fictício.' }, geometry: { type: 'Point', coordinates: [-52.102,-32.0317] } },
    { type: 'Feature', properties: { id: 'park', name: 'Parque das Águas', category: 'Natureza', description: 'Área verde fictícia reservada para lazer e qualidade de vida.' }, geometry: { type: 'Point', coordinates: [-52.0948,-32.0316] } },
  ],
};

export default function CityViewport() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading'|'ready'|'error'>('loading');
  const [selection, setSelection] = useState<Selection|null>(null);
  const buildings = useCampaignStore(state => state.campaign.buildings);
  const buildOnLot = useCampaignStore(state => state.buildOnLot);
  const upgradeBuilding = useCampaignStore(state => state.upgradeBuilding);
  const demolishBuilding = useCampaignStore(state => state.demolishBuilding);
  const cash = useCampaignStore(state => state.campaign.cash);
  const [previewType, setPreviewType] = useState<CityBuilding['type'] | null>(null);
  const [buildMessage, setBuildMessage] = useState('');
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);

  useEffect(() => {
    if (!hostRef.current) return;
    const map = new MapLibreMap({
      container: hostRef.current,
      style: { version: 8, sources: { osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19, attribution: '© OpenStreetMap contributors' } }, layers: [{ id: 'osm-raster', type: 'raster', source: 'osm', paint: { 'raster-saturation': -0.35, 'raster-contrast': 0.08 } }] },
      center: CENTER, zoom: 13, minZoom: 9, maxZoom: 19, pitch: 35, bearing: -12, maxPitch: 60,
      renderWorldCopies: false, attributionControl: { compact: false }, cooperativeGestures: true,
    });
    map.addControl(new NavigationControl({ showCompass: true, visualizePitch: true }), 'top-right');

    map.once('load', () => {
      map.addSource('game-zones', { type: 'geojson', data: ZONES });
      map.addLayer({ id: 'game-zones-fill', type: 'fill', source: 'game-zones', paint: { 'fill-color': ['get','color'], 'fill-opacity': 0.08 } });
      map.addLayer({ id: 'game-zones-outline', type: 'line', source: 'game-zones', paint: { 'line-color': ['get','color'], 'line-width': 2, 'line-dasharray': [2,1.5] } });

      map.addSource('game-neighborhoods', { type: 'geojson', data: NEIGHBORHOODS });
      map.addLayer({ id: 'neighborhood-fill', type: 'fill', source: 'game-neighborhoods', paint: { 'fill-color': ['get','color'], 'fill-opacity': 0.14 } });
      map.addLayer({ id: 'neighborhood-outline', type: 'line', source: 'game-neighborhoods', paint: { 'line-color': ['get','color'], 'line-width': 2.2 } });
      map.addLayer({ id: 'neighborhood-label', type: 'symbol', source: 'game-neighborhoods', layout: { 'text-field': ['get','name'], 'text-font': ['Open Sans Semibold'], 'text-size': 11, 'text-max-width': 9 }, paint: { 'text-color': '#f4e6cf', 'text-halo-color': '#17212a', 'text-halo-width': 1.6 } });

      map.addSource('game-lots', { type: 'geojson', data: createLots(useCampaignStore.getState().campaign.buildings) });
      map.addLayer({ id: 'lot-fill', type: 'fill', source: 'game-lots', paint: { 'fill-color': '#e7d2ad', 'fill-opacity': 0.055 } });
      map.addLayer({ id: 'lot-outline', type: 'line', source: 'game-lots', paint: { 'line-color': '#e7d2ad', 'line-width': 1.2, 'line-opacity': 0.8, 'line-dasharray': [1,1] } });

      map.addSource('game-places', { type: 'geojson', data: PLACES });
      map.addLayer({ id: 'places-halo', type: 'circle', source: 'game-places', paint: { 'circle-radius': 9, 'circle-color': '#17212a', 'circle-stroke-color': '#f0d3a0', 'circle-stroke-width': 2 } });
      map.addLayer({ id: 'places-dot', type: 'circle', source: 'game-places', paint: { 'circle-radius': 4, 'circle-color': '#d8ad70' } });
      map.addLayer({ id: 'places-label', type: 'symbol', source: 'game-places', layout: { 'text-field': ['get','name'], 'text-font': ['Open Sans Semibold'], 'text-size': 10, 'text-offset': [0,1.7], 'text-anchor': 'top' }, paint: { 'text-color': '#f3e7d2', 'text-halo-color': '#18212a', 'text-halo-width': 1.5 } });

      map.on('click', 'lot-fill', event => {
        const p = event.features?.[0]?.properties as Lot|undefined;
        if (!p) return;
        const existing = useCampaignStore.getState().campaign.buildings.find(building => building.lotId === p.id);
        setPreviewType(null);
        setBuildMessage('');
        setSelection({ kind: existing ? 'Terreno ocupado' : 'Terreno disponível', name: p.name, category: p.neighborhood + ' · ' + p.profile + (existing ? ' · Ocupado por ' + existing.name : ' · Livre'), description: existing ? 'Este terreno já possui ' + existing.name + '.' : 'Terreno fictício disponível para construção. Setor: ' + p.sector + '.', lotId: existing ? undefined : p.id, neighborhood: p.neighborhood, coordinates: [((event.features?.[0]?.geometry as Polygon)?.coordinates[0].reduce((sum, point) => sum + point[0], 0) ?? event.lngLat.lng) / (((event.features?.[0]?.geometry as Polygon)?.coordinates[0].length) || 1), ((event.features?.[0]?.geometry as Polygon)?.coordinates[0].reduce((sum, point) => sum + point[1], 0) ?? event.lngLat.lat) / (((event.features?.[0]?.geometry as Polygon)?.coordinates[0].length) || 1)] });
      });
      map.on('click', 'neighborhood-fill', event => {
        const p = event.features?.[0]?.properties as Neighborhood|undefined;
        if (!p) return;
        setSelection({ kind: 'Bairro fictício', name: p.name, category: p.profile + ' · ' + p.sector, description: p.description + ' Os terrenos podem ser selecionados individualmente.' });
      });
      map.on('click', 'game-zones-fill', event => {
        const p = event.features?.[0]?.properties as Zone|undefined;
        if (!p) return;
        setSelection({ kind: 'Setor fictício', name: p.name, category: p.status, description: p.description + ' Contém bairros e terrenos demonstrativos.' });
      });
      map.on('click', 'places-dot', event => {
        const p = event.features?.[0]?.properties as Place|undefined;
        if (!p) return;
        setSelection({ kind: 'Ponto de interesse', name: p.name, category: p.category, description: p.description });
        new Popup({ closeButton: true, closeOnClick: true, offset: 12 }).setLngLat(event.lngLat)
          .setHTML('<div class="game-zone-popup"><strong>' + p.name + '</strong><p>' + p.description + '</p><span>' + p.category + ' · local fictício</span></div>').addTo(map);
      });

      for (const layer of ['lot-fill','neighborhood-fill','game-zones-fill','places-dot']) {
        map.on('mouseenter', layer, () => { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = ''; });
      }



      mapRef.current = map;
      setStatus('ready');
      new Marker({ color: '#e3c18a' }).setLngLat(CENTER).setPopup(new Popup({ offset: 26 }).setText('Rio Grande, RS — referência geográfica inicial da campanha.')).addTo(map);
    });
    map.on('error', () => setStatus(current => current === 'ready' ? current : 'error'));
    return () => { markersRef.current.forEach(marker => marker.remove()); markersRef.current = []; mapRef.current = null; map.remove(); };
  }, []);


  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const lotsSource = map.getSource('game-lots') as import('maplibre-gl').GeoJSONSource | undefined;
    lotsSource?.setData(createLots(buildings));
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = buildings.map((building: CityBuilding) => {
      const element = document.createElement('button');
      element.type = 'button';
      element.className = 'city-building-marker building-' + building.type + ' building-level-' + building.level;
      element.setAttribute('aria-label', building.name + ', ' + building.label);
      element.innerHTML = '<span class="building-shadow"></span><span class="building-art"><i></i><b></b><em></em></span><span class="building-caption">' + building.label + '</span>';
      element.addEventListener('click', event => {
        event.stopPropagation();
        setPreviewType(null); setBuildMessage(''); setSelection({ kind: 'Edifício civil', name: building.name, category: building.label + ' · ' + building.neighborhood + ' · Nível ' + building.level, description: building.description, buildingId: building.id });
      });
      return new Marker({ element, anchor: 'bottom' }).setLngLat(building.coordinates).addTo(map);
    });
  }, [buildings, status]);

  const selectedBuilding = selection?.buildingId ? buildings.find(building => building.id === selection.buildingId) : undefined;
  const upgradeCost = selectedBuilding ? BUILDING_CATALOG[selectedBuilding.type].upgradeBaseCost * selectedBuilding.level : 0;
  const demolitionRefund = selectedBuilding ? Math.floor((BUILDING_CATALOG[selectedBuilding.type].cost + BUILDING_CATALOG[selectedBuilding.type].upgradeBaseCost * Math.max(0, selectedBuilding.level - 1)) * DEMOLITION_REFUND_RATE) : 0;

  const handleUpgrade = async () => {
    if (!selectedBuilding) return;
    const result = await upgradeBuilding(selectedBuilding.id);
    if (!result.ok) setBuildMessage(result.reason ?? 'Não foi possível melhorar o edifício.');
    else { setSelection(null); setBuildMessage('Melhoria concluída.'); }
  };
  const handleDemolish = async () => {
    if (!selectedBuilding || !window.confirm('Demolir ' + selectedBuilding.name + '? O terreno ficará disponível novamente.')) return;
    const result = await demolishBuilding(selectedBuilding.id);
    if (result.ok) { setSelection(null); setBuildMessage('Edifício demolido. Reembolso: ' + (result.refund ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })); }
    else setBuildMessage(result.reason ?? 'Não foi possível demolir o edifício.');
  };

  const handleBuild = async () => {
    if (!previewType || !selection?.lotId || !selection.neighborhood || !selection.coordinates) return;
    const result = await buildOnLot(selection.lotId, selection.neighborhood, previewType, selection.coordinates);
    if (result.ok) { setSelection(null); setPreviewType(null); setBuildMessage('Construção concluída.'); }
    else setBuildMessage(result.reason ?? 'Não foi possível construir neste terreno.');
  };

  return <div className="city-map-frame">
    <div className="city-viewport" ref={hostRef} aria-label="Mapa de Rio Grande com setores, bairros e terrenos fictícios" />
    {status !== 'ready' && <div className={status === 'error' ? 'map-status map-status-error' : 'map-status'}>{status === 'error' ? 'Não foi possível carregar o mapa. Verifique sua conexão.' : 'Carregando mapa, bairros e terrenos…'}</div>}
    <div className="map-coordinate-chip">8 BAIRROS · 32 TERRENOS · {buildings.length} EDIFÍCIOS</div>
    {selection && <section className="map-selection-card" aria-live="polite">
      <div className="map-selection-top"><span>{selection.kind}</span><button onClick={() => setSelection(null)} aria-label="Fechar detalhes">×</button></div>
      <strong>{selection.name}</strong><p>{selection.description}</p><span className="map-selection-category">{selection.category}</span>
      {selectedBuilding && <div className="building-management"><strong>Administração do edifício</strong><span>Nível {selectedBuilding.level} de {MAX_BUILDING_LEVEL}</span>{selectedBuilding.level < MAX_BUILDING_LEVEL ? <><span>Melhoria: {upgradeCost.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})}</span><button disabled={cash < upgradeCost} onClick={() => void handleUpgrade()}>Melhorar edifício</button>{cash < upgradeCost && <small>Saldo insuficiente para melhorar.</small>}</> : <small>Nível máximo alcançado.</small>}<span>Reembolso estimado na demolição: {demolitionRefund.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})}</span><button className="demolish-button" onClick={() => void handleDemolish()}>Demolir edifício</button></div>}
      {selection.lotId && <div className="build-actions"><strong>Escolha uma construção</strong>{(['house','apartment','shop','clinic','school'] as const).map(type => <button key={type} onClick={() => { setPreviewType(type); setBuildMessage(''); }}>{BUILDING_CATALOG[type].label}<small>{BUILDING_CATALOG[type].cost.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})}</small></button>)}</div>}
      {previewType && selection.lotId && <div className="build-preview"><strong>Prévia: {BUILDING_CATALOG[previewType].label}</strong><p>{BUILDING_CATALOG[previewType].description}</p><span>Custo: {BUILDING_CATALOG[previewType].cost.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})} · Caixa: {cash.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})}</span><button disabled={cash < BUILDING_CATALOG[previewType].cost} onClick={() => void handleBuild()}>Confirmar construção</button><button className="build-cancel" onClick={() => setPreviewType(null)}>Cancelar</button>{cash < BUILDING_CATALOG[previewType].cost && <small>Dinheiro insuficiente.</small>}</div>}
      {buildMessage && <p className="build-message">{buildMessage}</p>}
    </section>}
    <div className="map-legend" aria-label="Legenda dos setores"><span><i className="legend-west"/> Sul-Oeste</span><span><i className="legend-east"/> Sul-Leste</span><span><i className="legend-north"/> Norte-Oeste</span><span><i className="legend-south"/> Norte-Leste</span></div>
    <div className="map-place-hint"><i/> Toque em bairros, terrenos e edifícios para selecionar</div>
  </div>;
}
