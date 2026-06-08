import type { AppSettings } from '../types';
import { getDefaultSettings } from '../utils/languages';

const SETTINGS_KEY = 'gamelingo_settings';
const HISTORY_KEY = 'gamelingo_history';

export function loadSettings(): AppSettings {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      return { ...getDefaultSettings(), ...JSON.parse(saved) };
    }
  } catch {
    // ignore
  }
  return getDefaultSettings();
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadHistory(): string[] {
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveHistory(sessionIds: string[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(sessionIds));
  } catch {
    // ignore
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}