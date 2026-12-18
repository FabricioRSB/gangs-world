import type { CampaignEvent, CampaignState } from './types';
import { URBAN_NEIGHBORHOODS, simulateDailyPopulation } from './urban';

const NEIGHBORHOOD_EVENT_TEMPLATES = [
  { title: 'Feira comunitária', description: 'Uma feira fictícia movimentou o bairro e atraiu novos moradores.', modifier: 1 },
  { title: 'Mutirão de serviços', description: 'Uma ação comunitária temporária melhorou a percepção local.', modifier: 1 },
  { title: 'Interrupção de atividades', description: 'Uma interrupção fictícia reduziu temporariamente a atratividade do bairro.', modifier: -1 },
  { title: 'Programa educacional', description: 'Uma iniciativa comunitária incentivou a chegada de novas famílias.', modifier: 1 },
];

function createScheduledNeighborhoodEvent(day: number): CampaignEvent | null {
  if (day % 3 !== 0) return null;
  const cycle = Math.floor(day / 3);
  const neighborhood = URBAN_NEIGHBORHOODS[(cycle - 1) % URBAN_NEIGHBORHOODS.length];
  const template = NEIGHBORHOOD_EVENT_TEMPLATES[(cycle - 1) % NEIGHBORHOOD_EVENT_TEMPLATES.length];
  return {
    id: 'neighborhood-event-' + day,
    day,
    title: template.title,
    description: template.description,
    category: 'city',
    neighborhood,
    expiresDay: day + 2,
    populationGrowthModifier: template.modifier,
  };
}

export function processDailyTurn(campaign: CampaignState): CampaignState {
  const nextDay = campaign.day + 1;
  const scheduledEvent = createScheduledNeighborhoodEvent(nextDay);
  const activeEvents = campaign.events.filter(event => !event.expiresDay || event.expiresDay >= nextDay);
  const eventsForSimulation = scheduledEvent ? [scheduledEvent, ...activeEvents] : activeEvents;
  const modifiers = eventsForSimulation.reduce<Record<string, number>>((result, event) => {
    if (event.neighborhood && event.populationGrowthModifier) {
      result[event.neighborhood] = (result[event.neighborhood] ?? 0) + event.populationGrowthModifier;
    }
    return result;
  }, {});
  const simulation = simulateDailyPopulation(campaign.buildings, campaign.populationByNeighborhood, modifiers);
  const dailyEvent: CampaignEvent = {
    id: 'event-' + campaign.id + '-' + nextDay,
    day: nextDay,
    title: simulation.totalGrowth > 0 ? 'A cidade recebeu novos moradores' : 'População estável',
    description: simulation.totalGrowth > 0
      ? simulation.totalGrowth + ' novo(s) morador(es) chegaram à cidade, considerando moradias, qualidade de vida e eventos ativos.'
      : 'A população permaneceu estável considerando capacidade habitacional, qualidade de vida e eventos ativos.',
    category: 'city',
  };
  const newEvents = scheduledEvent ? [dailyEvent, scheduledEvent, ...activeEvents] : [dailyEvent, ...activeEvents];
  return {
    ...campaign,
    day: nextDay,
    populationByNeighborhood: simulation.population,
    events: newEvents.slice(0, 50),
    updatedAt: Date.now(),
  };
}
