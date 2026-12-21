import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.banafsha.learning',
  appName: 'BANAFSHA',
  webDir: 'www',
  server: {
    // Preserve the production web app selected by the owner.
    url: 'https://banafsha-online.vercel.app',
    cleartext: false,
    allowNavigation: ['banafsha-online.vercel.app'],
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
