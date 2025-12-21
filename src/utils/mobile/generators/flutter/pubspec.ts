import { MobileAppSpec } from '../../../../types/mobile';

export function generateFlutterPubspec(spec: MobileAppSpec): string {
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
