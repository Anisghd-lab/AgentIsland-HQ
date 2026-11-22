import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ghdinteractivestudio.agentisland',
  appName: 'Agent Island HQ',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
