// ============================================================
// In-Memory Cache — prevents re-fetching/re-parsing
// TTL: 30 minutes. No persistence — clears on server restart.
// ============================================================

import { ChatData } from '@/types';
import crypto from 'crypto';

interface CacheEntry {
  data: ChatData;
  expiresAt: number;
}

// Module-level map acts as a simple LRU-like cache
const cache = new Map<string, CacheEntry>();

const TTL_MS = 30 * 60 * 1000; // 30 minutes
const MAX_ENTRIES = 100;

/**
 * Generate a stable cache key from a URL.
 */
export function getCacheKey(url: string): string {
  return crypto.createHash('sha256').update(url.trim().toLowerCase()).digest('hex').slice(0, 16);
}

/**
 * Store a parsed ChatData object in the cache.
 */
export function setCached(key: string, data: ChatData): void {
  // Evict oldest entry if at capacity
  if (cache.size >= MAX_ENTRIES) {
    const firstKey = cache.keys().next().value;
    if (firstKey) cache.delete(firstKey);
  }

  cache.set(key, {
    data,
    expiresAt: Date.now() + TTL_MS,
  });
}

/**
 * Retrieve a cached ChatData object if it exists and hasn't expired.
 * Returns null on miss or expiry.
 */
export function getCached(key: string): ChatData | null {
  const entry = cache.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }

  return entry.data;
}

/**
 * Explicitly remove an entry from the cache.
 */
export function invalidateCache(key: string): void {
  cache.delete(key);
}

/**
 * Clear all entries — useful for testing.
 */
export function clearCache(): void {
  cache.clear();
}

/**
 * Return current cache stats (for debugging/monitoring).
 */
export function getCacheStats() {
  return {
    size: cache.size,
    maxSize: MAX_ENTRIES,
    ttlMinutes: TTL_MS / 60_000,
  };
}
