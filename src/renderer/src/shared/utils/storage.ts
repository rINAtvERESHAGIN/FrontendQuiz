const APP_PREFIX = 'muiJsonTester';

export type RegistryEntry = {
  id: string;
  version: string | number;
  hash: string;
  name: string;
};

export function keyBase(
  datasetId: string,
  version: string | number,
  hash: string
) {
  return `${APP_PREFIX}:${datasetId}:${version}:${hash}`;
}

export function kAnswers(base: string) {
  return `${base}:answers`;
}
export function kAttempt(base: string) {
  return `${base}:attempt`;
}
export function kHistory(base: string) {
  return `${base}:history`;
}
export function kDataset(base: string) {
  return `${base}:dataset`;
} // ← сам датасет
export const K_REGISTRY = `${APP_PREFIX}:registry`; // ← список вкладок
export const K_ACTIVE_INDEX = `${APP_PREFIX}:activeIndex`; // ← какая вкладка была активной

export type AttemptHistoryItem = {
  timestamp: number;
  success: boolean;
  wrongCount: number;
  total: number;
};

export type AttemptState = {
  started: boolean;
  finished: boolean;
  success: boolean | null;
  attemptsCount: number;
  lastFinishedAt?: number;
};

export function readJSON<T>(k: string): T | null {
  try {
    const raw = localStorage.getItem(k);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
export function writeJSON<T>(k: string, v: T) {
  localStorage.setItem(k, JSON.stringify(v));
}
export function remove(k: string) {
  localStorage.removeItem(k);
}

// Реестр
export function readRegistry(): RegistryEntry[] {
  return readJSON<RegistryEntry[]>(K_REGISTRY) ?? [];
}
export function writeRegistry(list: RegistryEntry[]) {
  writeJSON(K_REGISTRY, list);
}
