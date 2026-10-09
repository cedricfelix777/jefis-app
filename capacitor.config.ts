import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.jefis.app',
  appName: 'Jefis',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  },
  ios: {
    contentInset: 'always'
  },
  plugins: {
    CapacitorUpdater: {
      appId: 'com.jefis.app',
      version: '0.0.0',
      defaultChannel: 'dev',
      autoUpdate: 'atBackground',
      publicKey: '-----BEGIN RSA PUBLIC KEY-----\nMIIBCgKCAQEA3CpEJNnd33rW1BsJ/BCm3+Y/aUOd+CYOSbYeOBrzib+nEwYZNAOL\n3p3OSOw4ET3fyLNF3YC+feb6FKW/O93G39EMhuLH3IGoQyZ+Cy5ugQdl+gKELjsH\nrwYOr4Gy/l3H4D5Z+7nrw1Rt1paRg5l3P83d+s/iU6ETJu+PReenKTaLAVzLI0ol\nICZ2LC/yuqpmgQRspMq3OnTprUBi1pvimGJd46a9UxJ1qAfpIwJ+TcPiKeWhZesr\nv9A+Jo2ajQSQ+WJiZuVoKzGcLMMnRvm/OVlCUeF0rHKmxtpt54YmX2jUjI6Ye3QB\nNV8tN2n6zsEKPIb2liZwJZuaLFENmASt5QIDAQAB\n-----END RSA PUBLIC KEY-----\n'
    }
  }
};

export default config;
