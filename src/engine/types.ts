export type CampaignEvent = {
  id: string;
  day: number;
  title: string;
  description: string;
  category: 'system' | 'city' | 'organization';
  neighborhood?: string;
  expiresDay?: number;
  populationGrowthModifier?: number;
};

export type Organization = {
  id: string;
  name: string;
  acronym: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  isPlayer: boolean;
};

export type CityBuilding = {
  id: string;
  name: string;
  type: 'house' | 'apartment' | 'shop' | 'clinic' | 'school';
  label: string;
  neighborhood: string;
  lotId: string;
  coordinates: [number, number];
  description: string;
  level: number;
};

export type CampaignState = {
  id: string;
  name: string;
  city: 'Rio Grande';
  state: 'RS';
  day: number;
  cash: number;
  reputation: number;
  organizations: Organization[];
  buildings: CityBuilding[];
  populationByNeighborhood: Record<string, number>;
  events: CampaignEvent[];
  updatedAt: number;
};

export type CampaignSnapshot = Pick<
  CampaignState,
  'id' | 'name' | 'city' | 'state' | 'day' | 'cash' | 'reputation'
>;