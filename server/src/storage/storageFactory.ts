/**
 * storageFactory
 *
 * Returns the correct StorageAdapter for a given user:
 * - If the user has a connected Google Drive account → GoogleDriveStorage
 * - Otherwise → MockStorage (in-memory fallback)
 *
 * This is the ONLY place in the codebase that decides which storage backend
 * to use. Services call getStorage(userId) instead of importing storage directly.
 */

import type { StorageAdapter } from '@dots/shared-types';
import { storage as mockStorage } from './mockStorage';
import { GoogleDriveStorage } from './googleDriveStorage';
import { googleDriveAuthService } from '../services/googleDriveAuthService';

const driveStorageCache = new Map<string, GoogleDriveStorage>();

export function getStorage(userId?: string): StorageAdapter {
  if (!userId) return mockStorage;

  const status = googleDriveAuthService.getStatus(userId);
  if (!status.connected) return mockStorage;

  // Return cached instance for this user (reuses the same Drive auth)
  if (!driveStorageCache.has(userId)) {
    const tokens = googleDriveAuthService.getTokens(userId);
    if (!tokens) return mockStorage;
    driveStorageCache.set(userId, new GoogleDriveStorage(tokens));
  }

  return driveStorageCache.get(userId)!;
}

/** Call this when a user disconnects Drive, so the cached instance is evicted */
export function evictStorageCache(userId: string): void {
  driveStorageCache.delete(userId);
}
