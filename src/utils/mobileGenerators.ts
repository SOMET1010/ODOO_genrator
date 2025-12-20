import { MobileAppSpec, MobileFile, MobileScreen } from '../types/mobile';
import { OdooModel, OdooField } from '../types/odoo';

export function generateMobileApp(spec: MobileAppSpec): MobileFile[] {
  if (spec.framework === 'react-native') {
    return generateReactNativeApp(spec);
  } else {
    return generateFlutterApp(spec);
  }
}

function generateReactNativeApp(spec: MobileAppSpec): MobileFile[] {
  const files: MobileFile[] = [];

  files.push({
    path: 'package.json',
    content: generateReactNativePackageJson(spec),
    type: 'json'
  });

  files.push({
    path: 'App.tsx',
    content: generateReactNativeApp_Main(spec),
    type: 'tsx'
  });

  files.push({
    path: 'src/services/OdooClient.ts',
    content: generateReactNativeOdooClient(spec),
    type: 'tsx'
  });

  files.push({
    path: 'src/services/AuthService.ts',
    content: generateReactNativeAuthService(spec),
    type: 'tsx'
  });

  files.push({
    path: 'src/contexts/AuthContext.tsx',
    content: generateReactNativeAuthContext(spec),
    type: 'tsx'
  });

  spec.models.forEach(model => {
    files.push({
      path: `src/screens/${model.name}ListScreen.tsx`,
      content: generateReactNativeListScreen(spec, model),
      type: 'tsx'
    });

    files.push({
      path: `src/screens/${model.name}DetailScreen.tsx`,
      content: generateReactNativeDetailScreen(spec, model),
      type: 'tsx'
    });

    files.push({
      path: `src/screens/${model.name}FormScreen.tsx`,
      content: generateReactNativeFormScreen(spec, model),
      type: 'tsx'
    });
  });

  files.push({
    path: 'src/navigation/AppNavigator.tsx',
    content: generateReactNativeNavigator(spec),
    type: 'tsx'
  });

  files.push({
    path: 'src/theme/colors.ts',
    content: generateReactNativeTheme(spec),
    type: 'tsx'
  });

  files.push({
    path: 'README.md',
    content: generateReactNativeReadme(spec),
    type: 'json'
  });

  return files;
}

function generateFlutterApp(spec: MobileAppSpec): MobileFile[] {
  const files: MobileFile[] = [];

  files.push({
    path: 'pubspec.yaml',
    content: generateFlutterPubspec(spec),
    type: 'yaml'
  });

  files.push({
    path: 'lib/main.dart',
    content: generateFlutterMain(spec),
    type: 'dart'
  });

  files.push({
    path: 'lib/services/odoo_client.dart',
    content: generateFlutterOdooClient(spec),
    type: 'dart'
  });

  files.push({
    path: 'lib/services/auth_service.dart',
    content: generateFlutterAuthService(spec),
    type: 'dart'
  });

  spec.models.forEach(model => {
    files.push({
      path: `lib/models/${model.name.toLowerCase()}_model.dart`,
      content: generateFlutterModel(model),
      type: 'dart'
    });

    files.push({
      path: `lib/screens/${model.name.toLowerCase()}_list_screen.dart`,
      content: generateFlutterListScreen(spec, model),
      type: 'dart'
    });

    files.push({
      path: `lib/screens/${model.name.toLowerCase()}_detail_screen.dart`,
      content: generateFlutterDetailScreen(spec, model),
      type: 'dart'
    });

    files.push({
      path: `lib/screens/${model.name.toLowerCase()}_form_screen.dart`,
      content: generateFlutterFormScreen(spec, model),
      type: 'dart'
    });
  });

  files.push({
    path: 'lib/widgets/app_drawer.dart',
    content: generateFlutterDrawer(spec),
    type: 'dart'
  });

  files.push({
    path: 'lib/theme/app_theme.dart',
    content: generateFlutterTheme(spec),
    type: 'dart'
  });

  files.push({
    path: 'README.md',
    content: generateFlutterReadme(spec),
    type: 'json'
  });

  return files;
}

function generateReactNativePackageJson(spec: MobileAppSpec): string {
  return `{
  "name": "${spec.packageName}",
  "version": "1.0.0",
  "main": "node_modules/expo/AppEntry.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "expo": "~50.0.0",
    "react": "18.2.0",
    "react-native": "0.73.0",
    "@react-navigation/native": "^6.1.9",
    "@react-navigation/stack": "^6.3.20",
    "react-native-screens": "~3.29.0",
    "react-native-safe-area-context": "4.8.2",
    "axios": "^1.6.0",
    "@react-native-async-storage/async-storage": "1.21.0",
    "react-native-gesture-handler": "~2.14.0"
  },
  "devDependencies": {
    "@babel/core": "^7.23.0",
    "@types/react": "~18.2.45",
    "typescript": "^5.3.0"
  }
}`;
}

function generateReactNativeApp_Main(spec: MobileAppSpec): string {
  return `import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}`;
}

function generateReactNativeOdooClient(spec: MobileAppSpec): string {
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

function generateReactNativeAuthService(spec: MobileAppSpec): string {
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

function generateReactNativeAuthContext(spec: MobileAppSpec): string {
  return `import React, { createContext, useState, useEffect, useContext } from 'react';
import AuthService from '../services/AuthService';
import { OdooCredentials } from '../services/OdooClient';

interface AuthContextData {
  user: OdooCredentials | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<OdooCredentials | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const currentUser = await AuthService.getCurrentUser();
      setUser(currentUser);
    } finally {
      setLoading(false);
    }
  }

  async function login(username: string, password: string) {
    const credentials = await AuthService.login(username, password);
    setUser(credentials);
  }

  async function logout() {
    await AuthService.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  return useContext(AuthContext);
}`;
}

function generateReactNativeListScreen(spec: MobileAppSpec, model: OdooModel): string {
  return `import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import OdooClient from '../services/OdooClient';
import { colors } from '../theme/colors';

export default function ${model.name}ListScreen({ navigation }: any) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const records = await OdooClient.search('${model.tableName}');
      setData(records);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function onRefresh() {
    setRefreshing(true);
    loadData();
  }

  function renderItem({ item }: any) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('${model.name}Detail', { id: item.id })}
      >
        <Text style={styles.title}>${model.fields.find(f => f.name === 'name')?.label || 'Name'}: {item.name || item.id}</Text>
        {item.description && (
          <Text style={styles.subtitle} numberOfLines={2}>{item.description}</Text>
        )}
      </TouchableOpacity>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.list}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('${model.name}Form', { mode: 'create' })}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: colors.card,
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
});`;
}

function generateReactNativeDetailScreen(spec: MobileAppSpec, model: OdooModel): string {
  const fieldRenderers = model.fields.map(field => {
    return `        <View style={styles.field}>
          <Text style={styles.label}>${field.label}</Text>
          <Text style={styles.value}>{record.${field.name} || 'N/A'}</Text>
        </View>`;
  }).join('\n');

  return `import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import OdooClient from '../services/OdooClient';
import { colors } from '../theme/colors';

export default function ${model.name}DetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecord();
  }, [id]);

  async function loadRecord() {
    try {
      const data = await OdooClient.read('${model.tableName}', id);
      setRecord(data);
    } catch (error) {
      console.error('Error loading record:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await OdooClient.delete('${model.tableName}', id);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete record');
            }
          },
        },
      ]
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!record) {
    return (
      <View style={styles.centered}>
        <Text>Record not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
${fieldRenderers}
      </ScrollView>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, styles.editButton]}
          onPress={() => navigation.navigate('${model.name}Form', { mode: 'edit', id })}
        >
          <Text style={styles.buttonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.deleteButton]}
          onPress={handleDelete}
        >
          <Text style={styles.buttonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  field: {
    marginBottom: 16,
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 8,
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 16,
    color: colors.text,
  },
  actions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: colors.primary,
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});`;
}

function generateReactNativeFormScreen(spec: MobileAppSpec, model: OdooModel): string {
  const inputs = model.fields
    .filter(f => !['id', 'create_date', 'write_date', 'create_uid', 'write_uid'].includes(f.name))
    .map(field => {
      return `        <View style={styles.field}>
          <Text style={styles.label}>${field.label}</Text>
          <TextInput
            style={styles.input}
            value={formData.${field.name}}
            onChangeText={(text) => setFormData({ ...formData, ${field.name}: text })}
            placeholder="Enter ${field.label.toLowerCase()}"
          />
        </View>`;
    }).join('\n');

  return `import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import OdooClient from '../services/OdooClient';
import { colors } from '../theme/colors';

export default function ${model.name}FormScreen({ route, navigation }: any) {
  const { mode, id } = route.params;
  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (mode === 'edit' && id) {
      loadRecord();
    }
  }, [mode, id]);

  async function loadRecord() {
    try {
      const data = await OdooClient.read('${model.tableName}', id);
      setFormData(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load record');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (mode === 'create') {
        await OdooClient.create('${model.tableName}', formData);
      } else {
        await OdooClient.update('${model.tableName}', id, formData);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save record');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
${inputs}
      </ScrollView>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Save</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  actions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#6b7280',
  },
  saveButton: {
    backgroundColor: colors.primary,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});`;
}

function generateReactNativeNavigator(spec: MobileAppSpec): string {
  const screens = spec.models.flatMap(model => [
    `      <Stack.Screen name="${model.name}List" component={${model.name}ListScreen} options={{ title: '${model.description}' }} />`,
    `      <Stack.Screen name="${model.name}Detail" component={${model.name}DetailScreen} options={{ title: 'Details' }} />`,
    `      <Stack.Screen name="${model.name}Form" component={${model.name}FormScreen} options={{ title: 'Form' }} />`,
  ]).join('\n');

  const imports = spec.models.flatMap(model => [
    `import ${model.name}ListScreen from '../screens/${model.name}ListScreen';`,
    `import ${model.name}DetailScreen from '../screens/${model.name}DetailScreen';`,
    `import ${model.name}FormScreen from '../screens/${model.name}FormScreen';`,
  ]).join('\n');

  return `import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../contexts/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
${imports}

const Stack = createStackNavigator();

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  return (
    <Stack.Navigator>
      {!user ? (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: '${spec.name}' }} />
${screens}
        </>
      )}
    </Stack.Navigator>
  );
}`;
}

function generateReactNativeTheme(spec: MobileAppSpec): string {
  return `export const colors = {
  primary: '${spec.theme.primaryColor}',
  secondary: '${spec.theme.secondaryColor}',
  accent: '${spec.theme.accentColor}',
  background: '${spec.theme.backgroundColor}',
  text: '${spec.theme.textColor}',
  card: '${spec.theme.cardColor}',
};`;
}

function generateReactNativeReadme(spec: MobileAppSpec): string {
  return `# ${spec.name} Mobile App

Application mobile React Native connectée à Odoo.

## Installation

\`\`\`bash
npm install
\`\`\`

## Configuration

Modifiez les paramètres de connexion dans \`src/services/OdooClient.ts\`:
- ODOO_URL: ${spec.odooUrl}
- ODOO_DB: ${spec.odooDatabase}

## Lancement

\`\`\`bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
\`\`\`

## Fonctionnalités

${spec.features.filter(f => f.enabled).map(f => `- ${f.name}`).join('\n')}

## Modèles

${spec.models.map(m => `- ${m.description} (${m.tableName})`).join('\n')}
`;
}

function generateFlutterPubspec(spec: MobileAppSpec): string {
  return `name: ${spec.packageName.replace(/-/g, '_')}
description: ${spec.name} - Odoo Mobile App
version: 1.0.0

environment:
  sdk: '>=3.0.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  http: ^1.1.0
  shared_preferences: ^2.2.0
  provider: ^6.0.5

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.0

flutter:
  uses-material-design: true`;
}

function generateFlutterMain(spec: MobileAppSpec): string {
  return `import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'services/auth_service.dart';
import 'theme/app_theme.dart';
import 'screens/login_screen.dart';
import 'screens/home_screen.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => AuthService(),
      child: MaterialApp(
        title: '${spec.name}',
        theme: AppTheme.lightTheme,
        home: const AuthWrapper(),
        debugShowCheckedModeBanner: false,
      ),
    );
  }
}

class AuthWrapper extends StatelessWidget {
  const AuthWrapper({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<AuthService>(
      builder: (context, authService, _) {
        if (authService.isLoading) {
          return const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
        }

        return authService.isAuthenticated
            ? const HomeScreen()
            : const LoginScreen();
      },
    );
  }
}`;
}

function generateFlutterOdooClient(spec: MobileAppSpec): string {
  return `import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

const String odooUrl = '${spec.odooUrl}';
const String odooDb = '${spec.odooDatabase}';

class OdooClient {
  int? _uid;
  String? _sessionId;

  Future<Map<String, dynamic>> authenticate(String username, String password) async {
    final response = await http.post(
      Uri.parse('\$odooUrl/web/session/authenticate'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'db': odooDb,
          'login': username,
          'password': password,
        },
      }),
    );

    final data = jsonDecode(response.body);
    if (data['error'] != null) {
      throw Exception(data['error']['data']['message']);
    }

    _uid = data['result']['uid'];
    _sessionId = response.headers['set-cookie'];

    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('uid', _uid!);
    await prefs.setString('session_id', _sessionId!);
    await prefs.setString('username', username);

    return {'uid': _uid, 'username': username};
  }

  Future<bool> loadCredentials() async {
    final prefs = await SharedPreferences.getInstance();
    _uid = prefs.getInt('uid');
    _sessionId = prefs.getString('session_id');
    return _uid != null;
  }

  Future<void> logout() async {
    _uid = null;
    _sessionId = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
  }

  Future<List<dynamic>> search(String model, [List<dynamic> domain = const []]) async {
    if (_uid == null) throw Exception('Not authenticated');

    final response = await http.post(
      Uri.parse('\$odooUrl/web/dataset/search_read'),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': _sessionId!,
      },
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'model': model,
          'domain': domain,
          'fields': [],
          'limit': 80,
        },
      }),
    );

    final data = jsonDecode(response.body);
    return data['result']?['records'] ?? [];
  }

  Future<Map<String, dynamic>?> read(String model, int id) async {
    if (_uid == null) throw Exception('Not authenticated');

    final response = await http.post(
      Uri.parse('\$odooUrl/web/dataset/call_kw'),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': _sessionId!,
      },
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'model': model,
          'method': 'read',
          'args': [[id]],
          'kwargs': {},
        },
      }),
    );

    final data = jsonDecode(response.body);
    final result = data['result'];
    return result != null && result.isNotEmpty ? result[0] : null;
  }

  Future<int> create(String model, Map<String, dynamic> values) async {
    if (_uid == null) throw Exception('Not authenticated');

    final response = await http.post(
      Uri.parse('\$odooUrl/web/dataset/call_kw'),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': _sessionId!,
      },
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'model': model,
          'method': 'create',
          'args': [values],
          'kwargs': {},
        },
      }),
    );

    final data = jsonDecode(response.body);
    return data['result'];
  }

  Future<bool> update(String model, int id, Map<String, dynamic> values) async {
    if (_uid == null) throw Exception('Not authenticated');

    final response = await http.post(
      Uri.parse('\$odooUrl/web/dataset/call_kw'),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': _sessionId!,
      },
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'model': model,
          'method': 'write',
          'args': [[id], values],
          'kwargs': {},
        },
      }),
    );

    final data = jsonDecode(response.body);
    return data['result'];
  }

  Future<bool> delete(String model, int id) async {
    if (_uid == null) throw Exception('Not authenticated');

    final response = await http.post(
      Uri.parse('\$odooUrl/web/dataset/call_kw'),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': _sessionId!,
      },
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'model': model,
          'method': 'unlink',
          'args': [[id]],
          'kwargs': {},
        },
      }),
    );

    final data = jsonDecode(response.body);
    return data['result'];
  }
}`;
}

function generateFlutterAuthService(spec: MobileAppSpec): string {
  return `import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'odoo_client.dart';

class AuthService extends ChangeNotifier {
  final OdooClient _client = OdooClient();
  bool _isAuthenticated = false;
  bool _isLoading = true;
  String? _username;

  bool get isAuthenticated => _isAuthenticated;
  bool get isLoading => _isLoading;
  String? get username => _username;

  AuthService() {
    _checkAuth();
  }

  Future<void> _checkAuth() async {
    _isAuthenticated = await _client.loadCredentials();
    if (_isAuthenticated) {
      final prefs = await SharedPreferences.getInstance();
      _username = prefs.getString('username');
    }
    _isLoading = false;
    notifyListeners();
  }

  Future<void> login(String username, String password) async {
    try {
      await _client.authenticate(username, password);
      _username = username;
      _isAuthenticated = true;
      notifyListeners();
    } catch (e) {
      rethrow;
    }
  }

  Future<void> logout() async {
    await _client.logout();
    _isAuthenticated = false;
    _username = null;
    notifyListeners();
  }
}`;
}

function generateFlutterModel(model: OdooModel): string {
  const fields = model.fields.map(field => {
    let dartType = 'String?';
    switch (field.type) {
      case 'integer':
        dartType = 'int?';
        break;
      case 'float':
        dartType = 'double?';
        break;
      case 'boolean':
        dartType = 'bool?';
        break;
      case 'date':
      case 'datetime':
        dartType = 'DateTime?';
        break;
    }
    return `  ${dartType} ${field.name};`;
  }).join('\n');

  return `class ${model.name}Model {
  int? id;
${fields}

  ${model.name}Model({
    this.id,
${model.fields.map(f => `    this.${f.name},`).join('\n')}
  });

  factory ${model.name}Model.fromJson(Map<String, dynamic> json) {
    return ${model.name}Model(
      id: json['id'],
${model.fields.map(f => `      ${f.name}: json['${f.name}'],`).join('\n')}
    );
  }

  Map<String, dynamic> toJson() {
    return {
      if (id != null) 'id': id,
${model.fields.map(f => `      if (${f.name} != null) '${f.name}': ${f.name},`).join('\n')}
    };
  }
}`;
}

function generateFlutterListScreen(spec: MobileAppSpec, model: OdooModel): string {
  return `import 'package:flutter/material.dart';
import '../services/odoo_client.dart';
import '${model.name.toLowerCase()}_detail_screen.dart';
import '${model.name.toLowerCase()}_form_screen.dart';

class ${model.name}ListScreen extends StatefulWidget {
  const ${model.name}ListScreen({super.key});

  @override
  State<${model.name}ListScreen> createState() => _${model.name}ListScreenState();
}

class _${model.name}ListScreenState extends State<${model.name}ListScreen> {
  final OdooClient _client = OdooClient();
  List<dynamic> _records = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    try {
      final records = await _client.search('${model.tableName}');
      setState(() {
        _records = records;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error loading data: \$e')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('${model.description}'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _loadData,
              child: ListView.builder(
                itemCount: _records.length,
                itemBuilder: (context, index) {
                  final record = _records[index];
                  return Card(
                    margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    child: ListTile(
                      title: Text(record['name']?.toString() ?? 'ID: \${record['id']}'),
                      subtitle: record['description'] != null
                          ? Text(
                              record['description'].toString(),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            )
                          : null,
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => ${model.name}DetailScreen(id: record['id']),
                          ),
                        ).then((_) => _loadData());
                      },
                    ),
                  );
                },
              ),
            ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => const ${model.name}FormScreen(mode: FormMode.create),
            ),
          ).then((_) => _loadData());
        },
        child: const Icon(Icons.add),
      ),
    );
  }
}`;
}

function generateFlutterDetailScreen(spec: MobileAppSpec, model: OdooModel): string {
  const fieldWidgets = model.fields.map(field => {
    return `            _buildField('${field.label}', _record['${field.name}']?.toString() ?? 'N/A'),`;
  }).join('\n');

  return `import 'package:flutter/material.dart';
import '../services/odoo_client.dart';
import '${model.name.toLowerCase()}_form_screen.dart';

class ${model.name}DetailScreen extends StatefulWidget {
  final int id;

  const ${model.name}DetailScreen({super.key, required this.id});

  @override
  State<${model.name}DetailScreen> createState() => _${model.name}DetailScreenState();
}

class _${model.name}DetailScreenState extends State<${model.name}DetailScreen> {
  final OdooClient _client = OdooClient();
  Map<String, dynamic>? _record;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadRecord();
  }

  Future<void> _loadRecord() async {
    try {
      final record = await _client.read('${model.tableName}', widget.id);
      setState(() {
        _record = record;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error loading record: \$e')),
        );
      }
    }
  }

  Future<void> _deleteRecord() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Confirm Delete'),
        content: const Text('Are you sure you want to delete this record?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            style: TextButton.styleFrom(foregroundColor: Colors.red),
            child: const Text('Delete'),
          ),
        ],
      ),
    );

    if (confirm == true) {
      try {
        await _client.delete('${model.tableName}', widget.id);
        if (mounted) {
          Navigator.pop(context);
        }
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Error deleting record: \$e')),
          );
        }
      }
    }
  }

  Widget _buildField(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              color: Colors.grey,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: const TextStyle(fontSize: 16),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Details'),
        actions: [
          IconButton(
            icon: const Icon(Icons.edit),
            onPress: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (_) => ${model.name}FormScreen(
                    mode: FormMode.edit,
                    id: widget.id,
                  ),
                ),
              ).then((_) => _loadRecord());
            },
          ),
          IconButton(
            icon: const Icon(Icons.delete),
            onPressed: _deleteRecord,
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _record == null
              ? const Center(child: Text('Record not found'))
              : SingleChildScrollView(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
${fieldWidgets}
                    ],
                  ),
                ),
    );
  }
}`;
}

function generateFlutterFormScreen(spec: MobileAppSpec, model: OdooModel): string {
  const controllers = model.fields
    .filter(f => !['id', 'create_date', 'write_date'].includes(f.name))
    .map(f => `  final _${f.name}Controller = TextEditingController();`)
    .join('\n');

  const formFields = model.fields
    .filter(f => !['id', 'create_date', 'write_date'].includes(f.name))
    .map(field => {
      return `            TextFormField(
              controller: _${field.name}Controller,
              decoration: const InputDecoration(
                labelText: '${field.label}',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),`;
    }).join('\n');

  return `import 'package:flutter/material.dart';
import '../services/odoo_client.dart';

enum FormMode { create, edit }

class ${model.name}FormScreen extends StatefulWidget {
  final FormMode mode;
  final int? id;

  const ${model.name}FormScreen({
    super.key,
    required this.mode,
    this.id,
  });

  @override
  State<${model.name}FormScreen> createState() => _${model.name}FormScreenState();
}

class _${model.name}FormScreenState extends State<${model.name}FormScreen> {
  final _formKey = GlobalKey<FormState>();
  final OdooClient _client = OdooClient();
${controllers}
  bool _isLoading = false;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    if (widget.mode == FormMode.edit && widget.id != null) {
      _loadRecord();
    }
  }

  Future<void> _loadRecord() async {
    setState(() => _isLoading = true);
    try {
      final record = await _client.read('${model.tableName}', widget.id!);
      if (record != null) {
${model.fields.filter(f => !['id', 'create_date', 'write_date'].includes(f.name)).map(f =>
        `        _${f.name}Controller.text = record['${f.name}']?.toString() ?? '';`
      ).join('\n')}
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error loading record: \$e')),
        );
      }
    } finally {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _saveRecord() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSaving = true);
    try {
      final values = {
${model.fields.filter(f => !['id', 'create_date', 'write_date'].includes(f.name)).map(f =>
        `        '${f.name}': _${f.name}Controller.text,`
      ).join('\n')}
      };

      if (widget.mode == FormMode.create) {
        await _client.create('${model.tableName}', values);
      } else {
        await _client.update('${model.tableName}', widget.id!, values);
      }

      if (mounted) {
        Navigator.pop(context);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error saving record: \$e')),
        );
      }
    } finally {
      setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.mode == FormMode.create ? 'Create' : 'Edit'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Form(
              key: _formKey,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
${formFields}
                  const SizedBox(height: 24),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => Navigator.pop(context),
                          child: const Text('Cancel'),
                        ),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: ElevatedButton(
                          onPressed: _isSaving ? null : _saveRecord,
                          child: _isSaving
                              ? const SizedBox(
                                  height: 20,
                                  width: 20,
                                  child: CircularProgressIndicator(strokeWidth: 2),
                                )
                              : const Text('Save'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
    );
  }

  @override
  void dispose() {
${model.fields.filter(f => !['id', 'create_date', 'write_date'].includes(f.name)).map(f =>
      `    _${f.name}Controller.dispose();`
    ).join('\n')}
    super.dispose();
  }
}`;
}

function generateFlutterDrawer(spec: MobileAppSpec): string {
  const menuItems = spec.models.map(model => {
    return `          ListTile(
            leading: const Icon(Icons.list),
            title: Text('${model.description}'),
            onTap: () {
              Navigator.pop(context);
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (_) => ${model.name}ListScreen(),
                ),
              );
            },
          ),`;
  }).join('\n');

  return `import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/auth_service.dart';
${spec.models.map(m => `import '../screens/${m.name.toLowerCase()}_list_screen.dart';`).join('\n')}

class AppDrawer extends StatelessWidget {
  const AppDrawer({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = Provider.of<AuthService>(context);

    return Drawer(
      child: ListView(
        padding: EdgeInsets.zero,
        children: [
          DrawerHeader(
            decoration: BoxDecoration(
              color: Theme.of(context).primaryColor,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const CircleAvatar(
                  radius: 30,
                  child: Icon(Icons.person, size: 30),
                ),
                const SizedBox(height: 10),
                Text(
                  authService.username ?? 'User',
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          ),
${menuItems}
          const Divider(),
          ListTile(
            leading: const Icon(Icons.logout),
            title: const Text('Logout'),
            onTap: () {
              authService.logout();
              Navigator.pop(context);
            },
          ),
        ],
      ),
    );
  }
}`;
}

function generateFlutterTheme(spec: MobileAppSpec): string {
  return `import 'package:flutter/material.dart';

class AppTheme {
  static ThemeData get lightTheme {
    return ThemeData(
      primaryColor: Color(int.parse('0xFF${spec.theme.primaryColor.substring(1)}')),
      colorScheme: ColorScheme.fromSeed(
        seedColor: Color(int.parse('0xFF${spec.theme.primaryColor.substring(1)}')),
        secondary: Color(int.parse('0xFF${spec.theme.secondaryColor.substring(1)}')),
      ),
      scaffoldBackgroundColor: Color(int.parse('0xFF${spec.theme.backgroundColor.substring(1)}')),
      cardColor: Color(int.parse('0xFF${spec.theme.cardColor.substring(1)}')),
      appBarTheme: AppBarTheme(
        backgroundColor: Color(int.parse('0xFF${spec.theme.primaryColor.substring(1)}')),
        foregroundColor: Colors.white,
        elevation: 0,
      ),
      inputDecorationTheme: const InputDecorationTheme(
        border: OutlineInputBorder(),
        contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          padding: const EdgeInsets.symmetric(vertical: 16),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8),
          ),
        ),
      ),
    );
  }
}`;
}

function generateFlutterReadme(spec: MobileAppSpec): string {
  return `# ${spec.name} Mobile App

Application mobile Flutter connectée à Odoo.

## Installation

\`\`\`bash
flutter pub get
\`\`\`

## Configuration

Modifiez les paramètres de connexion dans \`lib/services/odoo_client.dart\`:
- odooUrl: ${spec.odooUrl}
- odooDb: ${spec.odooDatabase}

## Lancement

\`\`\`bash
# iOS
flutter run -d ios

# Android
flutter run -d android

# Web
flutter run -d chrome
\`\`\`

## Fonctionnalités

${spec.features.filter(f => f.enabled).map(f => `- ${f.name}`).join('\n')}

## Modèles

${spec.models.map(m => `- ${m.description} (${m.tableName})`).join('\n')}
`;
}
