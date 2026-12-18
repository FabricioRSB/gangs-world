import { create } from 'zustand';
import type { CampaignState } from '../engine/types';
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
};

export const useCampaignStore = create<CampaignStore>((set, get) => ({
  campaign: createInitialCampaign(),
  hydrated: false,
  hydrate: async () => {
    const stored = await loadCampaign(CAMPAIGN_ID);
    if (stored) set({ campaign: stored, hydrated: true });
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