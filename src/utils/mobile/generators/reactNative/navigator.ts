import { MobileAppSpec } from '../../../../types/mobile';

export function generateReactNativeNavigator(spec: MobileAppSpec): string {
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
