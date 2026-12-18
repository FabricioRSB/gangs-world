import type { CampaignEvent, CampaignState } from './types';
import { simulateDailyPopulation } from './urban';

export function processDailyTurn(campaign: CampaignState): CampaignState {
  const nextDay = campaign.day + 1;
  const simulation = simulateDailyPopulation(campaign.buildings, campaign.populationByNeighborhood);
  const event: CampaignEvent = {
    id: `event-${campaign.id}-${nextDay}`,
    day: nextDay,
    title: simulation.totalGrowth > 0 ? 'A cidade recebeu novos moradores' : 'População estável',
    description: simulation.totalGrowth > 0
      ? `${simulation.totalGrowth} novo(s) morador(es) chegaram à cidade, ocupando vagas residenciais disponíveis.`
      : 'A população permaneceu estável porque não há vagas residenciais disponíveis.',
    category: 'city',
  };

  return {
    ...campaign,
    day: nextDay,
    populationByNeighborhood: simulation.population,
    events: [event, ...campaign.events].slice(0, 50),
    updatedAt: Date.now(),
  };
}