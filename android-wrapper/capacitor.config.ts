import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.banafsha.learning',
  appName: 'BANAFSHA',
  webDir: 'www',
  server: {
    // The Android app loads the existing production app. Auth, content,
    // student progress, and Supabase persistence remain on the current backend.
    url: 'https://banafsha-learning-adventure.vercel.app',
    cleartext: false,
    allowNavigation: ['banafsha-learning-adventure.vercel.app'],
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
