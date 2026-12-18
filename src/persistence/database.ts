import { openDB } from 'idb';
import type { CampaignState } from '../engine/types';

const DATABASE_NAME = 'gangs-world';
const STORE_NAME = 'campaigns';

const databasePromise = openDB(DATABASE_NAME, 1, {
  upgrade(database) {
    if (!database.objectStoreNames.contains(STORE_NAME)) {
      database.createObjectStore(STORE_NAME, { keyPath: 'id' });
    }
  },
});

export async function saveCampaign(campaign: CampaignState): Promise<void> {
  const database = await databasePromise;
  await database.put(STORE_NAME, campaign);
}

export async function loadCampaign(id: string): Promise<CampaignState | undefined> {
  const database = await databasePromise;
  return database.get(STORE_NAME, id);
}