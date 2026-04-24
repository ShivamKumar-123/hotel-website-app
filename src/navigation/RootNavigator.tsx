import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { Platform } from 'react-native';

import { AccountScreen } from '../screens/AccountScreen';
import { BookingsScreen } from '../screens/BookingsScreen';
import { BookStayScreen } from '../screens/BookStayScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { RoomDetailScreen } from '../screens/RoomDetailScreen';
import { RoomsListScreen } from '../screens/RoomsListScreen';
import { useTheme } from '../theme';
import type { RootStackParamList, RootTabParamList, RoomsStackParamList } from './types';
import { rootNavigationRef } from './navigationRef';

const Tab = createBottomTabNavigator<RootTabParamList>();
const RoomsStack = createNativeStackNavigator<RoomsStackParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();

function ExploreNavigator() {
  const { colors } = useTheme();
  const screenOptions = useMemo(
    () => ({
      headerStyle: { backgroundColor: colors.bgCard },
      headerTintColor: colors.gold,
      headerTitleStyle: { color: colors.cream, fontWeight: '600' as const },
      contentStyle: { backgroundColor: colors.bg },
    }),
    [colors]
  );

  return (
    <RoomsStack.Navigator screenOptions={screenOptions}>
      <RoomsStack.Screen name="RoomsList" component={RoomsListScreen} options={{ headerShown: false }} />
      <RoomsStack.Screen
        name="RoomDetail"
        component={RoomDetailScreen}
        options={{ title: 'Suite', headerBackTitle: 'Rooms' }}
      />
      <RoomsStack.Screen name="BookStay" component={BookStayScreen} options={{ title: 'Reserve stay' }} />
    </RoomsStack.Navigator>
  );
}

function MainTabs() {
  const { colors } = useTheme();
  const tabOptions = useMemo(
    () => ({
      headerShown: false,
      tabBarActiveTintColor: colors.gold,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarStyle: {
        backgroundColor: colors.bgCard,
        borderTopColor: colors.border,
        height: Platform.OS === 'ios' ? 88 : 64,
        paddingBottom: Platform.OS === 'ios' ? 28 : 10,
        paddingTop: 8,
      },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' as const },
    }),
    [colors]
  );

  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreNavigator}
        options={{
          tabBarLabel: 'Rooms',
          tabBarIcon: ({ color, size }) => <Ionicons name="bed" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Bookings"
        component={BookingsScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { colors } = useTheme();

  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      colors: {
        ...DefaultTheme.colors,
        background: colors.bg,
        card: colors.bgCard,
        text: colors.cream,
        border: colors.border,
        primary: colors.gold,
      },
    }),
    [colors]
  );

  const stackScreenOptions = useMemo(
    () => ({
      contentStyle: { backgroundColor: colors.bg },
      headerStyle: { backgroundColor: colors.bgCard },
      headerTintColor: colors.gold,
      headerTitleStyle: { color: colors.cream, fontWeight: '700' as const },
    }),
    [colors]
  );

  return (
    <NavigationContainer ref={rootNavigationRef} theme={navTheme}>
      <RootStack.Navigator screenOptions={stackScreenOptions}>
        <RootStack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <RootStack.Screen name="Login" component={LoginScreen} options={{ presentation: 'modal', title: 'Sign in' }} />
        <RootStack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create account' }} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
