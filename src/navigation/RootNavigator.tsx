import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet } from 'react-native';

import {
  WelcomeScreen,
  LoginScreen,
  SignUpScreen,
  ForgotPasswordScreen,
  LinkPartnerScreen,
  HomeScreen,
  PromptsScreen,
  PhotosScreen,
  DatesScreen,
  ThumbKissScreen,
  ProfileScreen,
} from '../screens';

import { useAuthStore } from '../stores/authStore';
import { LoadingSpinner } from '../components';
import { COLORS } from '../config/constants';
import {
  RootStackParamList,
  AuthStackParamList,
  OnboardingStackParamList,
  MainTabParamList,
  HomeStackParamList,
} from '../types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const OnboardingStack = createNativeStackNavigator<OnboardingStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();

// Auth Navigator
const AuthNavigator = () => (
  <AuthStack.Navigator
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
    }}
  >
    <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="SignUp" component={SignUpScreen} />
    <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </AuthStack.Navigator>
);

// Onboarding Navigator (for partner linking)
const OnboardingNavigator = () => (
  <OnboardingStack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <OnboardingStack.Screen name="LinkPartner" component={LinkPartnerScreen} />
  </OnboardingStack.Navigator>
);

// Home Stack Navigator (for nested screens)
const HomeNavigator = () => (
  <HomeStack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <HomeStack.Screen name="HomeScreen" component={HomeScreen} />
    <HomeStack.Screen name="ThumbKiss" component={ThumbKissScreen} />
  </HomeStack.Navigator>
);

// Tab icon component
const TabIcon = ({
  name,
  focused,
}: {
  name: keyof typeof Ionicons.glyphMap;
  focused: boolean;
}) => (
  <View style={styles.tabIconContainer}>
    <Ionicons
      name={name}
      size={24}
      color={focused ? COLORS.primary : COLORS.textMuted}
    />
    {focused && <View style={styles.tabIndicator} />}
  </View>
);

// Main Tab Navigator
const MainNavigator = () => (
  <MainTab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarShowLabel: true,
      tabBarLabelStyle: styles.tabLabel,
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.textMuted,
    }}
  >
    <MainTab.Screen
      name="Home"
      component={HomeNavigator}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon name={focused ? 'home' : 'home-outline'} focused={focused} />
        ),
      }}
    />
    <MainTab.Screen
      name="Prompts"
      component={PromptsScreen}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon
            name={focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline'}
            focused={focused}
          />
        ),
      }}
    />
    <MainTab.Screen
      name="Photos"
      component={PhotosScreen}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon name={focused ? 'camera' : 'camera-outline'} focused={focused} />
        ),
      }}
    />
    <MainTab.Screen
      name="Dates"
      component={DatesScreen}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon name={focused ? 'heart' : 'heart-outline'} focused={focused} />
        ),
      }}
    />
    <MainTab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon name={focused ? 'person' : 'person-outline'} focused={focused} />
        ),
      }}
    />
  </MainTab.Navigator>
);

// Root Navigator
export const RootNavigator = () => {
  const { isAuthenticated, isPaired, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading..." />;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        {!isAuthenticated ? (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        ) : !isPaired ? (
          <RootStack.Screen name="Onboarding" component={OnboardingNavigator} />
        ) : (
          <RootStack.Screen name="Main" component={MainNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 0,
    elevation: 0,
    height: 80,
    paddingBottom: 20,
    paddingTop: 10,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  tabIconContainer: {
    alignItems: 'center',
  },
  tabIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
    marginTop: 4,
  },
});

export default RootNavigator;
