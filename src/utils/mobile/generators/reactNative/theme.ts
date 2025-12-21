import { MobileAppSpec } from '../../../../types/mobile';

export function generateReactNativeTheme(spec: MobileAppSpec): string {
  return `export const colors = {
  primary: '${spec.theme.primaryColor}',
  secondary: '${spec.theme.secondaryColor}',
  accent: '${spec.theme.accentColor}',
  background: '${spec.theme.backgroundColor}',
  text: '${spec.theme.textColor}',
  card: '${spec.theme.cardColor}',
};`;
}
