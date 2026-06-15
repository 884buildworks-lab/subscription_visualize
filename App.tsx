import React, { useEffect } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { AppNavigator } from './src/navigation';
import { useSubscriptionStore } from './src/store/subscriptionStore';
import { requestPermissions } from './src/utils/notifications';

export default function App(): React.JSX.Element {
  const systemColorScheme = useColorScheme();

  useEffect(() => {
    requestPermissions().catch(() => {});
  }, []);
  const darkModeSetting = useSubscriptionStore(state => state.settings.darkMode);

  let isDark: boolean;
  if (darkModeSetting === 'dark') {
    isDark = true;
  } else if (darkModeSetting === 'light') {
    isDark = false;
  } else {
    isDark = systemColorScheme === 'dark';
  }

  const navTheme = isDark
    ? { ...DarkTheme, colors: { ...DarkTheme.colors, background: '#0F0F1A', card: '#1A1A2E', border: '#2D2D3F' } }
    : { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: '#F5F7FA', card: '#FFFFFF', border: '#E5E7EB' } };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <NavigationContainer theme={navTheme}>
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
