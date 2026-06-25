/**
 * @fileOverview Jefis Version Reporting Utility.
 * Extracts version metadata from the project configuration.
 */

export function getFirebaseVersion(): string {
  try {
    // Get version from package.json
    const packageJson = require('../../package.json');
    return packageJson.dependencies['firebase'] || 'unknown';
  } catch (e) {
    return 'unknown';
  }
}

export function logFirebaseInfo() {
  if (typeof window !== 'undefined') {
    console.log('🌿 Jefis Ecosystem Signal');
    console.log('📦 Firebase version:', getFirebaseVersion());
    console.log('⚡ Performance Node: Dynamic Imports Active');
    console.log('🛡️ Security Node: Persistent Cache Engaged');
    console.log('🌐 Environment:', process.env.NODE_ENV);
  }
}
