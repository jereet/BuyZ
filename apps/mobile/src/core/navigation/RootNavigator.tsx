import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { ShoppingCart, Users, Wallet } from 'lucide-react-native';
import { ExpensesScreen } from '../../features/expenses/screens/ExpensesScreen';
import { GroupsScreen } from '../../features/groups/screens/GroupsScreen';
import { ShoppingListScreen } from '../../features/shopping-list/screens/ShoppingListScreen';
import { useTheme } from '../theme';

export type MainTabParamList = {
  Lista: undefined;
  Gastos: undefined;
  Grupos: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export function RootNavigator() {
  const { isDark, colors, fontFamilies, iconStrokeWidth, touchTarget } = useTheme();

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.primary,
      background: colors.bgApp,
      card: colors.bgCard,
      text: colors.textPrimary,
      border: colors.borderSubtle,
      notification: colors.accent,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        initialRouteName="Lista"
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarStyle: {
            backgroundColor: colors.bgCard,
            borderTopColor: colors.borderSubtle,
            borderTopWidth: 1,
            minHeight: touchTarget.minSize + 16,
            paddingTop: 6,
            paddingBottom: 8,
          },
          tabBarLabelStyle: {
            fontFamily: fontFamilies.bodySemiBold,
            fontSize: 12,
          },
        }}
      >
        <Tab.Screen
          name="Lista"
          component={ShoppingListScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <ShoppingCart
                color={color}
                size={size}
                strokeWidth={iconStrokeWidth}
              />
            ),
          }}
        />
        <Tab.Screen
          name="Gastos"
          component={ExpensesScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Wallet
                color={color}
                size={size}
                strokeWidth={iconStrokeWidth}
              />
            ),
          }}
        />
        <Tab.Screen
          name="Grupos"
          component={GroupsScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Users
                color={color}
                size={size}
                strokeWidth={iconStrokeWidth}
              />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
