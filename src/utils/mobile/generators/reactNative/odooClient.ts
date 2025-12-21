import { MobileAppSpec } from '../../../../types/mobile';

export function generateReactNativeOdooClient(spec: MobileAppSpec): string {
  return `import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ODOO_URL = '${spec.odooUrl}';
const ODOO_DB = '${spec.odooDatabase}';

export interface OdooCredentials {
  uid: number;
  sessionId: string;
  username: string;
}

class OdooClient {
  private credentials: OdooCredentials | null = null;

  async authenticate(username: string, password: string): Promise<OdooCredentials> {
    try {
      const response = await axios.post(\`\${ODOO_URL}/web/session/authenticate\`, {
        jsonrpc: '2.0',
        params: {
          db: ODOO_DB,
          login: username,
          password: password,
        },
      });

      if (response.data.error) {
        throw new Error(response.data.error.data.message);
      }

      const result = response.data.result;
      this.credentials = {
        uid: result.uid,
        sessionId: response.headers['set-cookie']?.[0] || '',
        username: result.username,
      };

      await AsyncStorage.setItem('odoo_credentials', JSON.stringify(this.credentials));
      return this.credentials;
    } catch (error) {
      throw new Error('Authentication failed');
    }
  }

  async loadCredentials(): Promise<OdooCredentials | null> {
    const stored = await AsyncStorage.getItem('odoo_credentials');
    if (stored) {
      this.credentials = JSON.parse(stored);
    }
    return this.credentials;
  }

  async logout(): Promise<void> {
    this.credentials = null;
    await AsyncStorage.removeItem('odoo_credentials');
  }

  async search(model: string, domain: any[] = []): Promise<any[]> {
    if (!this.credentials) throw new Error('Not authenticated');

    const response = await axios.post(\`\${ODOO_URL}/web/dataset/search_read\`, {
      jsonrpc: '2.0',
      params: {
        model: model,
        domain: domain,
        fields: [],
        limit: 80,
        sort: '',
      },
    });

    return response.data.result?.records || [];
  }

  async read(model: string, id: number): Promise<any> {
    if (!this.credentials) throw new Error('Not authenticated');

    const response = await axios.post(\`\${ODOO_URL}/web/dataset/call_kw\`, {
      jsonrpc: '2.0',
      params: {
        model: model,
        method: 'read',
        args: [[id]],
        kwargs: {},
      },
    });

    return response.data.result?.[0] || null;
  }

  async create(model: string, values: any): Promise<number> {
    if (!this.credentials) throw new Error('Not authenticated');

    const response = await axios.post(\`\${ODOO_URL}/web/dataset/call_kw\`, {
      jsonrpc: '2.0',
      params: {
        model: model,
        method: 'create',
        args: [values],
        kwargs: {},
      },
    });

    return response.data.result;
  }

  async update(model: string, id: number, values: any): Promise<boolean> {
    if (!this.credentials) throw new Error('Not authenticated');

    const response = await axios.post(\`\${ODOO_URL}/web/dataset/call_kw\`, {
      jsonrpc: '2.0',
      params: {
        model: model,
        method: 'write',
        args: [[id], values],
        kwargs: {},
      },
    });

    return response.data.result;
  }

  async delete(model: string, id: number): Promise<boolean> {
    if (!this.credentials) throw new Error('Not authenticated');

    const response = await axios.post(\`\${ODOO_URL}/web/dataset/call_kw\`, {
      jsonrpc: '2.0',
      params: {
        model: model,
        method: 'unlink',
        args: [[id]],
        kwargs: {},
      },
    });

    return response.data.result;
  }
}

export default new OdooClient();`;
}
