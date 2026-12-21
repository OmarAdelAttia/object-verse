/** The part of the Web Storage API this app relies on. Tests and other backends implement it. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * JSON on top of a key-value store that never throws. Storage can be disabled, full or edited by
 * hand. In all of those cases the lesson keeps working and only forgets.
 */
export class JsonStorage {
  readonly #store: KeyValueStore | null;

  constructor(store: KeyValueStore | null) {
    this.#store = store;
  }

  static forBrowser(): JsonStorage {
    try {
      return new JsonStorage(globalThis.localStorage);
    } catch {
      return new JsonStorage(null);
    }
  }

  read(key: string): unknown {
    try {
      const text = this.#store?.getItem(key);
      return text ? (JSON.parse(text) as unknown) : null;
    } catch {
      return null;
    }
  }

  write(key: string, value: unknown): boolean {
    try {
      if (!this.#store) return false;
      this.#store.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Calls back when another tab may have changed a key. Browsers report such changes while they
 * happen, but not to a page that was frozen in the history or asleep in the background. Such a page
 * looks again when the visitor returns to it.
 */
export function onChangeElsewhere(key: string, callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === key) callback();
  };
  const onReturn = () => {
    if (document.visibilityState === 'visible') callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener('pageshow', onReturn);
  document.addEventListener('visibilitychange', onReturn);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('pageshow', onReturn);
    document.removeEventListener('visibilitychange', onReturn);
  };
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
