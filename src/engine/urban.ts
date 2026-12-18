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
  residentialBuildings: number;
  commercialBuildings: number;
  totalBuildings: number;
  development: number;
};

export function getBuildingHousingCapacity(building: CityBuilding): number {
  if (building.type === 'house') return 4 + Math.max(0, building.level - 1) * 2;
  if (building.type === 'apartment') return 16 + Math.max(0, building.level - 1) * 8;
  return 0;
}

export function deriveNeighborhoodMetrics(buildings: CityBuilding[]): NeighborhoodMetrics[] {
  return URBAN_NEIGHBORHOODS.map(name => {
    const localBuildings = buildings.filter(building => building.neighborhood === name);
    const residential = localBuildings.filter(building => building.type === 'house' || building.type === 'apartment');
    const commercial = localBuildings.filter(building => building.type === 'shop');
    const housingCapacity = residential.reduce((total, building) => total + getBuildingHousingCapacity(building), 0);
    const population = Math.floor(housingCapacity * 0.75);
    const development = Math.min(100, Math.round(population * 1.2 + residential.length * 5 + commercial.length * 8 + localBuildings.reduce((total, building) => total + Math.max(0, building.level - 1) * 3, 0)));
    return {
      name,
      population,
      housingCapacity,
      residentialBuildings: residential.length,
      commercialBuildings: commercial.length,
      totalBuildings: localBuildings.length,
      development,
    };
  });
}
