import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEYS = {
  LANGUAGE: 'saarthi.language',
  ONBOARDING_DONE: 'saarthi.onboarding_done',
  CONSENT_STATE: 'saarthi_consent_state',
  REQUESTS: 'saarthi.requests',
  DRAFTS: 'saarthi.offline_drafts',
  SYNC_QUEUE: 'saarthi.sync_queue',
  SCHEMES_CACHE: 'saarthi.schemes_cache',
  VAANI_MESSAGES: 'saarthi.vaani_messages',
  AUDIT_EVENTS: 'saarthi.audit_events',
  NOTIFICATION_PREFS: 'saarthi.notification_prefs',
} as const;

async function setSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

export const storage = {
  KEYS,

  async getJson<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },

  async setJson<T>(key: string, value: T): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },

  async getSecureJson<T>(key: string): Promise<T | null> {
    try {
      const raw = await getSecureItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },

  async setSecureJson<T>(key: string, value: T): Promise<void> {
    await setSecureItem(key, JSON.stringify(value));
  },
};
