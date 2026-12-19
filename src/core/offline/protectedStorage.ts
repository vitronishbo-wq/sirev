// ============================================================================
// CONTROLLED PROTECTED CLINICAL CACHE (IndexedDB — Opt-in Only)
// Security rule: Never store clinical data in shared localStorage or public caches.
// Administrative mutations are strictly disabled offline.
// ============================================================================

const DB_NAME = 'sirev_protected_vault';
const STORE_NAME = 'authorized_clinical_cache';
const DB_VERSION = 1;

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveAuthorizedClinicalSnapshot(key: string, payload: unknown): Promise<void> {
  try {
    const db = await openVaultDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put({
      key,
      payload,
      cachedAt: new Date().toISOString(),
    });
  } catch {
    // Graceful no-op in restricted environments
  }
}

export async function readAuthorizedClinicalSnapshot<T>(key: string): Promise<T | null> {
  try {
    const db = await openVaultDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result?.payload ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function clearProtectedClinicalCache(): Promise<void> {
  try {
    const db = await openVaultDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
  } catch {
    // Graceful no-op
  }
}
