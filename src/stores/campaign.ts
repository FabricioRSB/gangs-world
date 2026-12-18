import { create } from 'zustand';
import type { CampaignState, CityBuilding } from '../engine/types';
import { processDailyTurn } from '../engine/turns';
import { loadCampaign, saveCampaign } from '../persistence/database';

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
      { id: 'house-estuario', name: 'Casa do Estuário', type: 'house', label: 'Residência', neighborhood: 'Estuário', lotId: 'estuario-a', coordinates: [-52.1046,-32.0404], description: 'Edifício residencial demonstrativo de pequeno porte.' },
      { id: 'shop-docas', name: 'Mercado das Docas', type: 'shop', label: 'Comércio', neighborhood: 'Vila das Docas', lotId: 'docas-b', coordinates: [-52.1006,-32.0369], description: 'Comércio fictício de bairro.' },
      { id: 'apartment-marinheiros', name: 'Residencial Brisa', type: 'apartment', label: 'Residencial', neighborhood: 'Jardim dos Marinheiros', lotId: 'marinheiros-a', coordinates: [-52.0966,-32.0404], description: 'Edifício residencial demonstrativo.' },
      { id: 'shop-farol', name: 'Galeria Farol', type: 'shop', label: 'Comércio', neighborhood: 'Alto do Farol', lotId: 'farol-b', coordinates: [-52.0926,-32.0369], description: 'Pequena galeria comercial fictícia.' },
      { id: 'house-horizonte', name: 'Casa Horizonte', type: 'house', label: 'Residência', neighborhood: 'Parque Horizonte', lotId: 'horizonte-a', coordinates: [-52.1046,-32.0342], description: 'Residência fictícia em área de perfil verde.' },
      { id: 'community-estacao', name: 'Centro Comunitário', type: 'shop', label: 'Comunitário', neighborhood: 'Vila da Estação', lotId: 'estacao-b', coordinates: [-52.1006,-32.0303], description: 'Equipamento comunitário fictício.' },
      { id: 'apartment-aguas', name: 'Edifício das Águas', type: 'apartment', label: 'Residencial', neighborhood: 'Jardins das Águas', lotId: 'aguas-a', coordinates: [-52.0966,-32.0342], description: 'Edifício residencial demonstrativo.' },
      { id: 'shop-porto', name: 'Mercado Novo Porto', type: 'shop', label: 'Comércio', neighborhood: 'Novo Porto', lotId: 'porto-b', coordinates: [-52.0926,-32.0303], description: 'Comércio fictício de pequeno porte.' },
    ],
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
  buildOnLot: (lotId: string, neighborhood: string, type: CityBuilding['type'], coordinates: [number, number]) => Promise<boolean>;
};

export const useCampaignStore = create<CampaignStore>((set, get) => ({
  campaign: createInitialCampaign(),
  hydrated: false,
  hydrate: async () => {
    const stored = await loadCampaign(CAMPAIGN_ID);
    if (stored) {
      const migrated = { ...stored, buildings: stored.buildings ?? createInitialCampaign().buildings };
      set({ campaign: migrated, hydrated: true });
      if (!stored.buildings) await saveCampaign(migrated);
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
    if (current.buildings.some(building => building.lotId === lotId)) return false;
    const names = { house: 'Casa', apartment: 'Residencial', shop: 'Comércio' };
    const labels = { house: 'Residência', apartment: 'Residencial', shop: 'Comércio' };
    const building: CityBuilding = {
      id: 'building-' + lotId + '-' + Date.now(),
      name: names[type] + ' de ' + neighborhood,
      type, label: labels[type], neighborhood, lotId, coordinates,
      description: 'Construção criada pelo jogador. Nesta etapa não há custos nem efeitos econômicos.',
    };
    const next = { ...current, buildings: [...current.buildings, building], updatedAt: Date.now(), events: [{ id: building.id, day: current.day, title: building.name + ' construído', description: 'Uma nova construção foi registrada em ' + neighborhood + '.', category: 'city' as const }, ...current.events] };
    set({ campaign: next });
    await saveCampaign(next);
    return true;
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