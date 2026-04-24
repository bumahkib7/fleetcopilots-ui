// ============================================================================
// POD Offline Queue - IndexedDB-based persistence
// ============================================================================

import type { PodSubmitRequest, QueuedPod, PodQueueStats } from "@/types/pod";

const DB_NAME = "fleetcopilots-pod-queue";
const DB_VERSION = 1;
const STORE_NAME = "pending-pods";
const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY_MS = 5000; // 5 seconds

// ----------------------------------------------------------------------------
// IndexedDB Utilities
// ----------------------------------------------------------------------------

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("deliveryId", "data.deliveryId", { unique: false });
        store.createIndex("createdAt", "createdAt", { unique: false });
        store.createIndex("attempts", "attempts", { unique: false });
      }
    };
  });
}

function generateId(): string {
  return `pod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ----------------------------------------------------------------------------
// Queue Operations
// ----------------------------------------------------------------------------

export async function enqueuePod(data: PodSubmitRequest): Promise<string> {
  const db = await openDatabase();

  const queuedPod: QueuedPod = {
    id: generateId(),
    data,
    attempts: 0,
    createdAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.add(queuedPod);

    request.onsuccess = () => resolve(queuedPod.id);
    request.onerror = () => reject(request.error);
  });
}

export async function getPendingPods(): Promise<QueuedPod[]> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const pods = request.result as QueuedPod[];
      // Filter out pods that exceeded max attempts
      resolve(pods.filter((pod) => pod.attempts < MAX_RETRY_ATTEMPTS));
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getPodById(id: string): Promise<QueuedPod | null> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(request.error);
  });
}

export async function removePod(id: string): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function updatePodAttempt(
  id: string,
  error?: string
): Promise<void> {
  const db = await openDatabase();
  const pod = await getPodById(id);

  if (!pod) {
    throw new Error(`POD with id ${id} not found`);
  }

  const updatedPod: QueuedPod = {
    ...pod,
    attempts: pod.attempts + 1,
    lastAttempt: new Date().toISOString(),
    error,
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(updatedPod);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clearAllPods(): Promise<void> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getQueueStats(): Promise<PodQueueStats> {
  const pods = await getPendingPods();

  return {
    pending: pods.filter((p) => p.attempts === 0).length,
    processing: pods.filter((p) => p.attempts > 0 && p.attempts < MAX_RETRY_ATTEMPTS).length,
    failed: pods.filter((p) => p.attempts >= MAX_RETRY_ATTEMPTS).length,
    lastSync: pods.length > 0 ? pods[0]?.lastAttempt : undefined,
  };
}

// ----------------------------------------------------------------------------
// Retry Logic
// ----------------------------------------------------------------------------

export async function shouldRetry(id: string): Promise<boolean> {
  const pod = await getPodById(id);
  if (!pod) return false;

  // Check if we haven't exceeded max attempts
  if (pod.attempts >= MAX_RETRY_ATTEMPTS) {
    return false;
  }

  // If this is the first attempt, retry immediately
  if (!pod.lastAttempt) {
    return true;
  }

  // Check if enough time has passed since last attempt (exponential backoff)
  const lastAttemptTime = new Date(pod.lastAttempt).getTime();
  const now = Date.now();
  const backoffDelay = RETRY_DELAY_MS * Math.pow(2, pod.attempts - 1);

  return now - lastAttemptTime >= backoffDelay;
}

// ----------------------------------------------------------------------------
// Online/Offline Detection
// ----------------------------------------------------------------------------

export function isOnline(): boolean {
  return typeof window !== "undefined" ? navigator.onLine : true;
}

export function addOnlineListener(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("online", callback);
  return () => window.removeEventListener("online", callback);
}

export function addOfflineListener(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("offline", callback);
  return () => window.removeEventListener("offline", callback);
}
