import { useColorScheme } from 'react-native';
import { useSubscriptionStore } from '../store/subscriptionStore';

export const lightColors = {
  primary: '#6C63FF',
  primaryLight: '#8B85FF',
  secondary: '#FF6584',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceVariant: '#F0F2F5',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  border: '#E5E7EB',
  divider: '#F3F4F6',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  info: '#3B82F6',
  cardBackground: '#FFFFFF',
  tabBar: '#FFFFFF',
  tabBarBorder: '#E5E7EB',
  shadow: 'rgba(0, 0, 0, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const darkColors = {
  primary: '#8B85FF',
  primaryLight: '#A8A4FF',
  secondary: '#FF6584',
  background: '#0F0F1A',
  surface: '#1A1A2E',
  surfaceVariant: '#252535',
  text: '#F9FAFB',
  textSecondary: '#9CA3AF',
  textTertiary: '#6B7280',
  border: '#2D2D3F',
  divider: '#1E1E30',
  error: '#F87171',
  success: '#34D399',
  warning: '#FBBF24',
  info: '#60A5FA',
  cardBackground: '#1A1A2E',
  tabBar: '#1A1A2E',
  tabBarBorder: '#2D2D3F',
  shadow: 'rgba(0, 0, 0, 0.3)',
  overlay: 'rgba(0, 0, 0, 0.7)',
};

export const typography = {
  displayLarge: { fontSize: 48, fontWeight: '700' as const, letterSpacing: -1 },
  displayMedium: { fontSize: 36, fontWeight: '700' as const, letterSpacing: -0.5 },
  headingLarge: { fontSize: 28, fontWeight: '700' as const },
  headingMedium: { fontSize: 22, fontWeight: '600' as const },
  headingSmall: { fontSize: 18, fontWeight: '600' as const },
  bodyLarge: { fontSize: 16, fontWeight: '400' as const },
  bodyMedium: { fontSize: 14, fontWeight: '400' as const },
  bodySmall: { fontSize: 12, fontWeight: '400' as const },
  labelLarge: { fontSize: 14, fontWeight: '600' as const },
  labelMedium: { fontSize: 12, fontWeight: '600' as const },
  labelSmall: { fontSize: 10, fontWeight: '600' as const },
  caption: { fontSize: 11, fontWeight: '400' as const },
  currency: { fontSize: 42, fontWeight: '800' as const, letterSpacing: -1 },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
};

export const borderRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  xxl: 24,
  full: 999,
};

export type AppColors = typeof lightColors;

export interface AppTheme {
  colors: AppColors;
  typography: typeof typography;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  isDark: boolean;
}

export function useAppTheme(): AppTheme {
  const systemColorScheme = useColorScheme();
  const darkModeSetting = useSubscriptionStore(state => state.settings.darkMode);

  let isDark: boolean;
  if (darkModeSetting === 'dark') {
    isDark = true;
  } else if (darkModeSetting === 'light') {
    isDark = false;
  } else {
    isDark = systemColorScheme === 'dark';
  }

  return {
    colors: isDark ? darkColors : lightColors,
    typography,
    spacing,
    borderRadius,
    isDark,
  };
}
