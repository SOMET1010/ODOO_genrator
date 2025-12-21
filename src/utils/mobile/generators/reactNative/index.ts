import { MobileAppSpec, MobileFile } from '../../../../types/mobile';
import { generateReactNativePackageJson } from './packageJson';
import { generateReactNativeAppMain } from './appMain';
import { generateReactNativeOdooClient } from './odooClient';
import { generateReactNativeAuthService } from './authService';
import { generateReactNativeAuthContext } from './authContext';
import {
  generateReactNativeListScreen,
  generateReactNativeDetailScreen,
  generateReactNativeFormScreen
} from './screens';
import { generateReactNativeNavigator } from './navigator';
import { generateReactNativeTheme } from './theme';
import { generateReactNativeReadme } from './readme';

export function generateReactNativeApp(spec: MobileAppSpec): MobileFile[] {
  const files: MobileFile[] = [];

  files.push({
    path: 'package.json',
    content: generateReactNativePackageJson(spec),
    type: 'json'
  });

  files.push({
    path: 'App.tsx',
    content: generateReactNativeAppMain(spec),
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
