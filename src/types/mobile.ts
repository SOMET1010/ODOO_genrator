import { OdooModuleSpec, OdooModel } from './odoo';

export type MobileFramework = 'react-native' | 'flutter';
export type MobileScreenType = 'list' | 'detail' | 'form' | 'dashboard';

export interface MobileAppSpec {
  name: string;
  packageName: string;
  framework: MobileFramework;
  odooUrl: string;
  odooDatabase: string;
  models: OdooModel[];
  screens: MobileScreen[];
  features: MobileFeature[];
  theme: MobileTheme;
}

export interface MobileScreen {
  id: string;
  name: string;
  type: MobileScreenType;
  model?: string;
  icon: string;
  route: string;
  showInMenu: boolean;
}

export interface MobileFeature {
  id: string;
  name: string;
  enabled: boolean;
  config?: Record<string, any>;
}

export interface MobileTheme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  cardColor: string;
}

export interface MobileFile {
  path: string;
  content: string;
  type: 'dart' | 'tsx' | 'json' | 'xml' | 'gradle' | 'yaml' | 'swift';
}

export const DEFAULT_MOBILE_FEATURES: MobileFeature[] = [
  { id: 'auth', name: 'Authentication', enabled: true },
  { id: 'offline', name: 'Offline Mode', enabled: true },
  { id: 'sync', name: 'Data Synchronization', enabled: true },
  { id: 'push', name: 'Push Notifications', enabled: false },
  { id: 'camera', name: 'Camera Integration', enabled: false },
  { id: 'location', name: 'GPS Location', enabled: false },
  { id: 'biometric', name: 'Biometric Auth', enabled: false },
  { id: 'qrcode', name: 'QR Code Scanner', enabled: false },
];

export const DEFAULT_MOBILE_THEME: MobileTheme = {
  primaryColor: '#2563eb',
  secondaryColor: '#1e40af',
  accentColor: '#f59e0b',
  backgroundColor: '#f3f4f6',
  textColor: '#1f2937',
  cardColor: '#ffffff',
};
