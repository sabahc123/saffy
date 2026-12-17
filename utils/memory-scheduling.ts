import AsyncStorage from '@react-native-async-storage/async-storage';
import { fsrs } from 'ts-fsrs';

// FSRS settings for the MVP (Decisions 061 and 088).
export const FSRS_REQUEST_RETENTION = 0.95;
export const FSRS_MAXIMUM_INTERVAL_DAYS = 180;

export const scheduler = fsrs({
  enable_short_term: false,
  request_retention: FSRS_REQUEST_RETENTION,
  maximum_interval: FSRS_MAXIMUM_INTERVAL_DAYS,
});

export function isMemoryDue(
  due: Date | string,
  now = new Date()
) {
  return new Date(due).getTime() <= now.getTime();
}

export function getDueMemories<T extends { fsrsCard: { due: Date | string } }>(
  memories: T[],
  now = new Date()
) {
  return memories.filter((memory) =>
    isMemoryDue(memory.fsrsCard.due, now)
  );
}

const DUE_DATE_CAP_MIGRATION_KEY = 'migration-088-due-date-cap';
const DAY_MS = 24 * 60 * 60 * 1000;

// One-off (Decision 088): bring any due date more than 180 days away forward
// to 180 days from now. Only `due` changes; every other FSRS field, and so the
// memory's learning history, is kept.
export async function capExistingDueDates(now = new Date()) {
  if (await AsyncStorage.getItem(DUE_DATE_CAP_MIGRATION_KEY)) {
    return;
  }

  const latestDue = new Date(
    now.getTime() + FSRS_MAXIMUM_INTERVAL_DAYS * DAY_MS
  );

  const keys = (await AsyncStorage.getAllKeys()).filter((key) =>
    key.startsWith('topic-items-')
  );

  for (const key of keys) {
    const saved = await AsyncStorage.getItem(key);

    if (!saved) {
      continue;
    }

    let changed = false;

    const prompts = JSON.parse(saved).map(
      (prompt: Record<string, { due?: string } | unknown>) => {
        const updated = { ...prompt };

        for (const field of ['fsrsCard', 'reverseFsrsCard']) {
          const card = updated[field] as { due?: string } | undefined;

          if (card?.due && new Date(card.due) > latestDue) {
            updated[field] = { ...card, due: latestDue.toISOString() };
            changed = true;
          }
        }

        return updated;
      }
    );

    if (changed) {
      await AsyncStorage.setItem(key, JSON.stringify(prompts));
    }
  }

  await AsyncStorage.setItem(DUE_DATE_CAP_MIGRATION_KEY, now.toISOString());
}
