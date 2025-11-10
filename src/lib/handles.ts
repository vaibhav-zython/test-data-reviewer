const DB_NAME = "tdr-handle-store";
const STORE_NAME = "directory-handles";

type HandleKind = "input" | "output";

const supportsIndexedDb = typeof window !== "undefined" && "indexedDB" in window;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (!supportsIndexedDb) {
    return Promise.reject(new Error("IndexedDB not supported in this environment."));
  }

  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(DB_NAME, 1);
      request.onerror = () => {
        reject(request.error ?? new Error("Failed to open IndexedDB"));
      };
      request.onsuccess = () => {
        resolve(request.result);
      };
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
    });
  }

  return dbPromise;
}

function runTransaction<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const request = operation(store);

        request.onsuccess = () => {
          resolve(request.result as T);
        };
        request.onerror = () => {
          reject(request.error ?? new Error("IndexedDB request failed"));
        };
        tx.onabort = () => {
          reject(tx.error ?? new Error("IndexedDB transaction aborted"));
        };
      })
  );
}

export async function saveDirectoryHandle(kind: HandleKind, handle: FileSystemDirectoryHandle): Promise<void> {
  if (!supportsIndexedDb) return;
  await runTransaction("readwrite", (store) => store.put(handle, kind));
}

export async function getStoredDirectoryHandle(kind: HandleKind): Promise<FileSystemDirectoryHandle | null> {
  if (!supportsIndexedDb) return null;
  try {
    const result = await runTransaction("readonly", (store) => store.get(kind));
    return (result as FileSystemDirectoryHandle | undefined) ?? null;
  } catch (error) {
    console.warn("Failed to retrieve stored directory handle", error);
    return null;
  }
}

export async function removeStoredDirectoryHandle(kind: HandleKind): Promise<void> {
  if (!supportsIndexedDb) return;
  try {
    await runTransaction("readwrite", (store) => store.delete(kind));
  } catch (error) {
    console.warn("Failed to remove stored directory handle", error);
  }
}

export async function clearStoredDirectoryHandles(): Promise<void> {
  if (!supportsIndexedDb) return;
  try {
    await runTransaction("readwrite", (store) => store.clear());
  } catch (error) {
    console.warn("Failed to clear stored directory handles", error);
  }
}
