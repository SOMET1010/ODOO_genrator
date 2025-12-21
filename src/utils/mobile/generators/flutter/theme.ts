import { MobileAppSpec } from '../../../../types/mobile';

export function generateFlutterTheme(spec: MobileAppSpec): string {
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
