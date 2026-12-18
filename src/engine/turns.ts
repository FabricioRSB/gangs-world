import type { CampaignEvent, CampaignState } from './types';

export function processDailyTurn(campaign: CampaignState): CampaignState {
  const nextDay = campaign.day + 1;
  const event: CampaignEvent = {
    id: `event-${campaign.id}-${nextDay}`,
    day: nextDay,
    title: 'Novo dia na cidade',
    description: 'A simulação avançou um dia. Novos acontecimentos serão adicionados nas próximas etapas.',
    category: 'system',
  };

  return {
    ...campaign,
    day: nextDay,
    events: [event, ...campaign.events].slice(0, 50),
    updatedAt: Date.now(),
  };
}