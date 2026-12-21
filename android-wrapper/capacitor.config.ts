import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.banafsha.learning',
  appName: 'BANAFSHA',
  webDir: 'www',
  server: {
    // Use the active, verified Vercel production project; banafsha-online is retired.
    url: 'https://banafsha-learning-adventure.vercel.app',
    cleartext: false,
    allowNavigation: ['banafsha-learning-adventure.vercel.app'],
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
