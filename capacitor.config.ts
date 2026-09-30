
import type { CapacitorConfig } from '@capacitor/cli';

/**
 * @fileOverview Jefis Capacitor Configuration Node.
 * Synchronized with the high-fidelity static export pulse.
 */
const config: CapacitorConfig = {
  appId: 'com.jefis.app',
  appName: 'Jefis',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  },
  // High-Fidelity Sync: Maintain layout stability on mobile hardware
  ios: {
    contentInset: 'always'
  }
};

export default config;
