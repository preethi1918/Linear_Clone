import type { TrinexDatabase } from '../types';
import { createSeedDatabase } from './seedData';

export const DB_STORAGE_KEY = 'trinex_db_v1';
export const SESSION_STORAGE_KEY = 'trinex_session_user_id';
export const ACTIVE_WS_STORAGE_KEY = 'trinex_active_workspace_id';
export const THEME_STORAGE_KEY = 'trinex_theme_pref';

export function loadDatabase(): TrinexDatabase {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as TrinexDatabase;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.workspaces)) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    return parsed;
  } catch {
    const seed = createSeedDatabase();
    return seed;
  }
}

export function saveDatabase(db: TrinexDatabase): void {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Failed to persist Linear Clone database to localStorage:', err);
  }
}

export function getStoredSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(SESSION_STORAGE_KEY, userId);
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function getStoredActiveWorkspaceId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_WS_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredActiveWorkspaceId(workspaceId: string | null): void {
  try {
    if (workspaceId) {
      localStorage.setItem(ACTIVE_WS_STORAGE_KEY, workspaceId);
    } else {
      localStorage.removeItem(ACTIVE_WS_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}
