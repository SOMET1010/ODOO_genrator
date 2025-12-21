import { MobileAppSpec } from '../../../../types/mobile';

export function generateReactNativeAuthService(_spec: MobileAppSpec): string {
  return `import OdooClient, { OdooCredentials } from './OdooClient';

export class AuthService {
  async login(username: string, password: string): Promise<OdooCredentials> {
    return await OdooClient.authenticate(username, password);
  }

  async logout(): Promise<void> {
    await OdooClient.logout();
  }

  async isAuthenticated(): Promise<boolean> {
    const credentials = await OdooClient.loadCredentials();
    return credentials !== null;
  }

  async getCurrentUser(): Promise<OdooCredentials | null> {
    return await OdooClient.loadCredentials();
  }
}

export default new AuthService();`;
}
