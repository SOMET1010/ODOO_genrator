import { MobileAppSpec, MobileFile } from '../../types/mobile';
import { generateReactNativeApp } from './generators/reactNative';
import { generateFlutterApp } from './generators/flutter';

export function generateMobileApp(spec: MobileAppSpec): MobileFile[] {
  if (spec.framework === 'react-native') {
    return generateReactNativeApp(spec);
  } else {
    return generateFlutterApp(spec);
  }
}

export * from './generators/reactNative';
export * from './generators/flutter';
