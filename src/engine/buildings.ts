import type { CityBuilding } from './types';

export const BUILDING_CATALOG: Record<CityBuilding['type'], { label: string; cost: number; description: string }> = {
  house: { label: 'Casa', cost: 500, description: 'Residência compacta para o bairro.' },
  apartment: { label: 'Prédio residencial', cost: 1200, description: 'Edifício residencial de vários pavimentos.' },
  shop: { label: 'Comércio', cost: 800, description: 'Estabelecimento comercial de pequeno porte.' },
};
