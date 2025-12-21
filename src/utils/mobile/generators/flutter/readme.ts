import { MobileAppSpec } from '../../../../types/mobile';

export function generateFlutterReadme(spec: MobileAppSpec): string {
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

${spec.models.map(m => `- ${m.description} (${m.tableName || m.name})`).join('\n')}
`;
}
