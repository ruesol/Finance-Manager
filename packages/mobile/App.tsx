import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ServiceProvider } from './src/context/ServiceContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <ServiceProvider>
        <AppNavigator />
      </ServiceProvider>
    </SafeAreaProvider>
  );
}

