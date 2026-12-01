import AsyncStorage from "@react-native-async-storage/async-storage";
import { isStoredOfflineEnvelope } from "./envelope";
import type { OfflineInboxStorage, StoredOfflineEnvelope } from "./types";

const pendingUpdates = new Map<string, Promise<void>>();

export function offlineInboxStorage(
  negocioId: string,
  painelId: string,
): OfflineInboxStorage {
  const key = `totemos.kds.offline-inbox.v1.${negocioId}.${painelId}`;

  async function load(): Promise<StoredOfflineEnvelope[]> {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isStoredOfflineEnvelope)) {
      throw new Error("Caixa offline inválida.");
    }
    if (parsed.some((item) => item.negocioId !== negocioId)) {
      throw new Error("Caixa offline pertence a outro tenant.");
    }
    return parsed;
  }

  return {
    load,
    update(apply) {
      const update = (pendingUpdates.get(key) ?? Promise.resolve()).then(
        async () => {
          const { next, result } = apply(await load());
          if (next !== undefined) {
            await AsyncStorage.setItem(key, JSON.stringify(next));
          }
          return result;
        },
      );
      const tail = update.then(
        () => undefined,
        () => undefined,
      );
      pendingUpdates.set(key, tail);
      void tail.then(() => {
        if (pendingUpdates.get(key) === tail) pendingUpdates.delete(key);
      });
      return update;
    },
  };
}
