import { create } from 'zustand';
import type { CampaignState, CityBuilding } from '../engine/types';
import { processDailyTurn } from '../engine/turns';
import { loadCampaign, saveCampaign } from '../persistence/database';
import { BUILDING_CATALOG, DEMOLITION_REFUND_RATE, MAX_BUILDING_LEVEL } from '../engine/buildings';
import { createInitialPopulation } from '../engine/urban';

const CAMPAIGN_ID = 'local-campaign-01';

function createInitialCampaign(): CampaignState {
  return {
    id: CAMPAIGN_ID,
    name: 'Minha primeira campanha',
    city: 'Rio Grande',
    state: 'RS',
    day: 1,
    cash: 2500,
    reputation: 0,
    organizations: [],
    buildings: [
      { id: 'house-estuario', name: 'Casa do Estuário', type: 'house', label: 'Residência', neighborhood: 'Estuário', lotId: 'estuario-a', coordinates: [-52.1046,-32.0404], description: 'Edifício residencial demonstrativo de pequeno porte.', level: 1 },
      { id: 'shop-docas', name: 'Mercado das Docas', type: 'shop', label: 'Comércio', neighborhood: 'Vila das Docas', lotId: 'docas-b', coordinates: [-52.1006,-32.0369], description: 'Comércio fictício de bairro.', level: 1 },
      { id: 'apartment-marinheiros', name: 'Residencial Brisa', type: 'apartment', label: 'Residencial', neighborhood: 'Jardim dos Marinheiros', lotId: 'marinheiros-a', coordinates: [-52.0966,-32.0404], description: 'Edifício residencial demonstrativo.', level: 1 },
      { id: 'shop-farol', name: 'Galeria Farol', type: 'shop', label: 'Comércio', neighborhood: 'Alto do Farol', lotId: 'farol-b', coordinates: [-52.0926,-32.0369], description: 'Pequena galeria comercial fictícia.', level: 1 },
      { id: 'house-horizonte', name: 'Casa Horizonte', type: 'house', label: 'Residência', neighborhood: 'Parque Horizonte', lotId: 'horizonte-a', coordinates: [-52.1046,-32.0342], description: 'Residência fictícia em área de perfil verde.', level: 1 },
      { id: 'community-estacao', name: 'Centro Comunitário', type: 'shop', label: 'Comunitário', neighborhood: 'Vila da Estação', lotId: 'estacao-b', coordinates: [-52.1006,-32.0303], description: 'Equipamento comunitário fictício.', level: 1 },
      { id: 'apartment-aguas', name: 'Edifício das Águas', type: 'apartment', label: 'Residencial', neighborhood: 'Jardins das Águas', lotId: 'aguas-a', coordinates: [-52.0966,-32.0342], description: 'Edifício residencial demonstrativo.', level: 1 },
      { id: 'shop-porto', name: 'Mercado Novo Porto', type: 'shop', label: 'Comércio', neighborhood: 'Novo Porto', lotId: 'porto-b', coordinates: [-52.0926,-32.0303], description: 'Comércio fictício de pequeno porte.', level: 1 },
    ],
    populationByNeighborhood: {
      'Estuário': 3, 'Vila das Docas': 0, 'Jardim dos Marinheiros': 12, 'Alto do Farol': 0,
      'Parque Horizonte': 3, 'Vila da Estação': 0, 'Jardins das Águas': 12, 'Novo Porto': 0,
    },
    events: [{
      id: 'welcome-01',
      day: 1,
      title: 'Uma nova história começa',
      description: 'Sua campanha começa em Rio Grande. Crie uma identidade para sua organização fictícia.',
      category: 'system',
    }],
    updatedAt: Date.now(),
  };
}

type CampaignStore = {
  campaign: CampaignState;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  advanceDay: () => Promise<void>;
  createOrganization: (name: string, acronym: string, primaryColor: string, secondaryColor: string) => Promise<void>;
  buildOnLot: (lotId: string, neighborhood: string, type: CityBuilding['type'], coordinates: [number, number]) => Promise<{ ok: boolean; reason?: string }>;
  upgradeBuilding: (buildingId: string) => Promise<{ ok: boolean; reason?: string }>;
  demolishBuilding: (buildingId: string) => Promise<{ ok: boolean; refund?: number; reason?: string }>;
};

export const useCampaignStore = create<CampaignStore>((set, get) => ({
  campaign: createInitialCampaign(),
  hydrated: false,
  hydrate: async () => {
    const stored = await loadCampaign(CAMPAIGN_ID);
    if (stored) {
      const migratedBuildings = (stored.buildings ?? createInitialCampaign().buildings).map(building => ({ ...building, level: building.level ?? 1 }));
      const migrated = { ...stored, buildings: migratedBuildings, populationByNeighborhood: stored.populationByNeighborhood ?? createInitialPopulation(migratedBuildings) };
      set({ campaign: migrated, hydrated: true });
      if (!stored.buildings || stored.buildings.some(building => !building.level) || !stored.populationByNeighborhood) await saveCampaign(migrated);
    }
    else {
      const initial = get().campaign;
      await saveCampaign(initial);
      set({ hydrated: true });
    }
  },
  advanceDay: async () => {
    const next = processDailyTurn(get().campaign);
    set({ campaign: next });
    await saveCampaign(next);
  },
  buildOnLot: async (lotId, neighborhood, type, coordinates) => {
    const current = get().campaign;
    if (current.buildings.some(building => building.lotId === lotId)) return { ok: false, reason: 'Este terreno já está ocupado.' };
    const cost = BUILDING_CATALOG[type].cost;
    if (current.cash < cost) return { ok: false, reason: 'Dinheiro insuficiente para esta construção.' };
    const names = { house: 'Casa', apartment: 'Residencial', shop: 'Comércio', clinic: 'Posto de saúde', school: 'Escola' };
    const labels = { house: 'Residência', apartment: 'Residencial', shop: 'Comércio', clinic: 'Saúde', school: 'Educação' };
    const building: CityBuilding = {
      id: 'building-' + lotId + '-' + Date.now(),
      name: names[type] + ' de ' + neighborhood,
      type, label: labels[type], neighborhood, lotId, coordinates,
      description: 'Construção criada pelo jogador.', level: 1,
    };
    const next = { ...current, cash: current.cash - cost, buildings: [...current.buildings, building], updatedAt: Date.now(), events: [{ id: building.id, day: current.day, title: building.name + ' construído', description: building.name + ' foi construído por ' + cost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + ' em ' + neighborhood + '.', category: 'city' as const }, ...current.events] };
    set({ campaign: next });
    await saveCampaign(next);
    return { ok: true };
  },
  upgradeBuilding: async (buildingId) => {
    const current = get().campaign;
    const target = current.buildings.find(item => item.id === buildingId);
    if (!target) return { ok: false, reason: 'Edifício não encontrado.' };
    if (target.level >= MAX_BUILDING_LEVEL) return { ok: false, reason: 'Este edifício já está no nível máximo.' };
    const cost = BUILDING_CATALOG[target.type].upgradeBaseCost * target.level;
    if (current.cash < cost) return { ok: false, reason: 'Dinheiro insuficiente para esta melhoria.' };
    const upgraded = { ...target, level: target.level + 1, description: target.description.replace(/ Nível [0-9]+\./g, '') + ' Nível ' + (target.level + 1) + '.' };
    const next = { ...current, cash: current.cash - cost, buildings: current.buildings.map(item => item.id === buildingId ? upgraded : item), updatedAt: Date.now(), events: [{ id: 'upgrade-' + buildingId + '-' + Date.now(), day: current.day, title: upgraded.name + ' melhorado', description: 'O edifício chegou ao nível ' + upgraded.level + ' por ' + cost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + '.', category: 'city' as const }, ...current.events] };
    set({ campaign: next }); await saveCampaign(next); return { ok: true };
  },
  demolishBuilding: async (buildingId) => {
    const current = get().campaign;
    const target = current.buildings.find(item => item.id === buildingId);
    if (!target) return { ok: false, reason: 'Edifício não encontrado.' };
    const baseCost = BUILDING_CATALOG[target.type].cost;
    const invested = baseCost + BUILDING_CATALOG[target.type].upgradeBaseCost * Math.max(0, target.level - 1);
    const refund = Math.floor(invested * DEMOLITION_REFUND_RATE);
    const next = { ...current, cash: current.cash + refund, buildings: current.buildings.filter(item => item.id !== buildingId), updatedAt: Date.now(), events: [{ id: 'demolish-' + buildingId + '-' + Date.now(), day: current.day, title: target.name + ' demolido', description: 'Demolição concluída. Reembolso de ' + refund.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + '.', category: 'city' as const }, ...current.events] };
    set({ campaign: next }); await saveCampaign(next); return { ok: true, refund };
  },
  createOrganization: async (name, acronym, primaryColor, secondaryColor) => {
    const current = get().campaign;
    const organization = {
      id: 'player-organization',
      name: name.trim(),
      acronym: acronym.trim().toUpperCase(),
      description: 'Organização fictícia criada pelo jogador.',
      primaryColor,
      secondaryColor,
      isPlayer: true,
    };
    const next = {
      ...current,
      organizations: [organization, ...current.organizations.filter(item => item.id !== organization.id)],
      updatedAt: Date.now(),
    };
    set({ campaign: next });
    await saveCampaign(next);
  },
}));