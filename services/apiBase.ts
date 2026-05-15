import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Returns the correct base URL depending on where the app runs:
// - Web / iOS simulator: localhost
// - Android emulator: 10.0.2.2 (host loopback alias)
// - Physical device via Expo Go: dev machine LAN IP from Expo's hostUri
function resolveApiBase(): string {
  const port = 8000;

  // Allow override via app.json extra.apiBase or env
  const fromConfig =
    (Constants.expoConfig as any)?.extra?.apiBase ||
    (Constants.manifest as any)?.extra?.apiBase;
  if (fromConfig) return fromConfig;

  // Web: same machine that serves the bundle
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location) {
      return `${window.location.protocol}//${window.location.hostname}:${port}`;
    }
    return `http://127.0.0.1:${port}`;
  }

  // Try Expo hostUri (works on physical devices via Expo Go)
  const hostUri: string | undefined =
    (Constants.expoConfig as any)?.hostUri ||
    (Constants as any)?.expoGoConfig?.hostUri ||
    (Constants.manifest as any)?.debuggerHost ||
    (Constants.manifest as any)?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== '127.0.0.1' && host !== 'localhost') {
      return `http://${host}:${port}`;
    }
  }

  // Android emulator can't reach host via 127.0.0.1 — use 10.0.2.2
  if (Platform.OS === 'android') return `http://10.0.2.2:${port}`;

  // iOS simulator / fallback
  return `http://127.0.0.1:${port}`;
}

export const API = resolveApiBase();
