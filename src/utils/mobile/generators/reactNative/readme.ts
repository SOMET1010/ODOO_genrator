import { MobileAppSpec } from '../../../../types/mobile';

export function generateReactNativeReadme(spec: MobileAppSpec): string {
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

${spec.models.map(m => `- ${m.description} (${m.tableName || m.name})`).join('\n')}
`;
}
