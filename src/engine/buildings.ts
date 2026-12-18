import type { CityBuilding } from './types';

export const MAX_BUILDING_LEVEL = 3;
export const DEMOLITION_REFUND_RATE = 0.35;

export const BUILDING_CATALOG: Record<CityBuilding['type'], { label: string; cost: number; description: string; upgradeBaseCost: number }> = {
  house: { label: 'Casa', cost: 500, upgradeBaseCost: 350, description: 'Residência compacta para o bairro.' },
  apartment: { label: 'Prédio residencial', cost: 1200, upgradeBaseCost: 700, description: 'Edifício residencial de vários pavimentos.' },
  shop: { label: 'Comércio', cost: 800, upgradeBaseCost: 500, description: 'Estabelecimento comercial de pequeno porte.' },
};
