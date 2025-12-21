import { MobileAppSpec, MobileFile } from '../../../../types/mobile';
import { generateFlutterPubspec } from './pubspec';
import { generateFlutterMain } from './main';
import { generateFlutterOdooClient } from './odooClient';
import { generateFlutterAuthService } from './authService';
import { generateFlutterModel } from './model';
import {
  generateFlutterListScreen,
  generateFlutterDetailScreen,
  generateFlutterFormScreen
} from './screens';
import { generateFlutterDrawer } from './drawer';
import { generateFlutterTheme } from './theme';
import { generateFlutterReadme } from './readme';

export function generateFlutterApp(spec: MobileAppSpec): MobileFile[] {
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
