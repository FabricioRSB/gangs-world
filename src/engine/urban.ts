import type { CityBuilding } from './types';

export const URBAN_NEIGHBORHOODS = [
  'Estuário',
  'Vila das Docas',
  'Jardim dos Marinheiros',
  'Alto do Farol',
  'Parque Horizonte',
  'Vila da Estação',
  'Jardins das Águas',
  'Novo Porto',
] as const;

export type NeighborhoodMetrics = {
  name: string;
  population: number;
  housingCapacity: number;
  vacantHousing: number;
  residentialBuildings: number;
  commercialBuildings: number;
  totalBuildings: number;
  development: number;
  recommendedCommercials: number;
  commercialGap: number;
  commercialActivity: number;
  commercialActivityLabel: 'Sem comércio' | 'Baixa' | 'Moderada' | 'Alta';
  clinics: number;
  schools: number;
  healthCoverage: number;
  educationCoverage: number;
  qualityOfLife: number;
  serviceNeeds: string[];
};

export function getBuildingHousingCapacity(building: CityBuilding): number {
  if (building.type === 'house') return 4 + Math.max(0, building.level - 1) * 2;
  if (building.type === 'apartment') return 16 + Math.max(0, building.level - 1) * 8;
  return 0;
}

export function createInitialPopulation(buildings: CityBuilding[]): Record<string, number> {
  return Object.fromEntries(URBAN_NEIGHBORHOODS.map(name => {
    const capacity = buildings
      .filter(building => building.neighborhood === name)
      .reduce((total, building) => total + getBuildingHousingCapacity(building), 0);
    return [name, Math.floor(capacity * 0.75)];
  }));
}

/** Adds up to two residents per neighborhood per day, never exceeding housing capacity. */
export function simulateDailyPopulation(
  buildings: CityBuilding[],
  currentPopulation: Record<string, number>,
  neighborhoodModifiers: Record<string, number> = {},
): { population: Record<string, number>; totalGrowth: number } {
  let totalGrowth = 0;
  const qualityByNeighborhood = new Map(deriveNeighborhoodMetrics(buildings, currentPopulation).map(item => [item.name, item.qualityOfLife]));
  const population = Object.fromEntries(URBAN_NEIGHBORHOODS.map(name => {
    const capacity = buildings
      .filter(building => building.neighborhood === name)
      .reduce((total, building) => total + getBuildingHousingCapacity(building), 0);
    const current = Math.max(0, Math.min(capacity, Math.floor(currentPopulation[name] ?? 0)));
    const vacancy = capacity - current;
    const baseGrowth = vacancy > 0 ? Math.max(1, Math.floor(vacancy * 0.04)) : 0;
    const neighborhoodQuality = qualityByNeighborhood.get(name) ?? 0;
    const qualityModifier = neighborhoodQuality >= 80 ? 1 : neighborhoodQuality > 0 && neighborhoodQuality < 10 ? -1 : 0;
    const eventModifier = neighborhoodModifiers[name] ?? 0;
    const growth = vacancy > 0 ? Math.max(0, Math.min(2, vacancy, baseGrowth + qualityModifier + eventModifier)) : 0;
    totalGrowth += growth;
    return [name, current + growth];
  }));
  return { population, totalGrowth };
}

export function deriveNeighborhoodMetrics(
  buildings: CityBuilding[],
  populationByNeighborhood: Record<string, number> = createInitialPopulation(buildings),
): NeighborhoodMetrics[] {
  return URBAN_NEIGHBORHOODS.map(name => {
    const localBuildings = buildings.filter(building => building.neighborhood === name);
    const residential = localBuildings.filter(building => building.type === 'house' || building.type === 'apartment');
    const commercial = localBuildings.filter(building => building.type === 'shop');
    const clinics = localBuildings.filter(building => building.type === 'clinic');
    const schools = localBuildings.filter(building => building.type === 'school');
    const housingCapacity = residential.reduce((total, building) => total + getBuildingHousingCapacity(building), 0);
    const population = Math.min(housingCapacity, Math.max(0, populationByNeighborhood[name] ?? 0));
    const development = Math.min(100, Math.round(population * 1.2 + residential.length * 5 + commercial.length * 8 + localBuildings.reduce((total, building) => total + Math.max(0, building.level - 1) * 3, 0)));
    const recommendedCommercials = Math.ceil(population / 30);
    const commercialGap = Math.max(0, recommendedCommercials - commercial.length);
    const commercialActivity = commercial.length === 0 ? 0 : Math.min(100, Math.round((population / (commercial.length * 30)) * 100));
    const commercialActivityLabel = commercial.length === 0 ? 'Sem comércio' : commercialActivity < 40 ? 'Baixa' : commercialActivity < 80 ? 'Moderada' : 'Alta';
    const healthCapacity = clinics.reduce((total, building) => total + 80 + (building.level - 1) * 40, 0);
    const educationCapacity = schools.reduce((total, building) => total + 100 + (building.level - 1) * 50, 0);
    const healthCoverage = population === 0 ? 0 : Math.min(100, Math.round((healthCapacity / population) * 100));
    const educationCoverage = population === 0 ? 0 : Math.min(100, Math.round((educationCapacity / population) * 100));
    const qualityOfLife = population === 0 ? 0 : Math.round(healthCoverage * 0.4 + educationCoverage * 0.4 + (commercial.length > 0 ? commercialActivity : 0) * 0.2);
    const serviceNeeds = [healthCoverage < 100 ? 'Saúde' : '', educationCoverage < 100 ? 'Educação' : ''].filter(Boolean);
    return {
      name,
      population,
      housingCapacity,
      vacantHousing: housingCapacity - population,
      residentialBuildings: residential.length,
      commercialBuildings: commercial.length,
      totalBuildings: localBuildings.length,
      development,
      recommendedCommercials,
      commercialGap,
      commercialActivity,
      commercialActivityLabel,
      clinics: clinics.length,
      schools: schools.length,
      healthCoverage,
      educationCoverage,
      qualityOfLife,
      serviceNeeds,
    };
  });
}