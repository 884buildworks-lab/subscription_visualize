import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../theme';
import HomeScreen from '../screens/HomeScreen';
import { AddEditScreen } from '../screens/AddEditScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { Subscription } from '../types';

export type HomeStackParamList = {
  Home: undefined;
  AddEdit: { subscription: Subscription | null };
};

export type RootTabParamList = {
  HomeStack: undefined;
  Calendar: undefined;
  Analytics: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const HomeStack = createStackNavigator<HomeStackParamList>();

function HomeStackNavigator(): React.JSX.Element {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="AddEdit" component={AddEditScreen} />
    </HomeStack.Navigator>
  );
}

export function AppNavigator(): React.JSX.Element {
  const theme = useAppTheme();
  return (
    <>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size, focused }) => {
            let iconName = 'home-outline';
            if (route.name === 'HomeStack') iconName = focused ? 'home' : 'home-outline';
            else if (route.name === 'Calendar') iconName = focused ? 'calendar' : 'calendar-outline';
            else if (route.name === 'Analytics') iconName = focused ? 'bar-chart' : 'bar-chart-outline';
            else if (route.name === 'Settings') iconName = focused ? 'settings' : 'settings-outline';
            return (
              <Icon
                name={iconName}
                size={size}
                color={color}
                accessibilityLabel={route.name}
              />
            );
          },
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.textTertiary,
          tabBarStyle: {
            backgroundColor: theme.colors.tabBar,
            borderTopColor: theme.colors.tabBarBorder,
            borderTopWidth: 1,
            height: 60,
            paddingBottom: 8,
          },
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
          headerShown: false,
        })}>
        <Tab.Screen name="HomeStack" component={HomeStackNavigator} options={{ title: 'ホーム' }} />
        <Tab.Screen name="Calendar" component={CalendarScreen} options={{ title: 'カレンダー' }} />
        <Tab.Screen name="Analytics" component={AnalyticsScreen} options={{ title: '分析' }} />
        <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: '設定' }} />
      </Tab.Navigator>
    </>
  );
}
