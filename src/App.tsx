import React, { useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet } from 'react-native';

import { RootNavigator } from './navigation/RootNavigator';
import { ErrorBoundary } from './components';
import { useAuthStore } from './stores/authStore';
import { subscribeToAuthState, getUserById } from './services/auth.service';
import { COLORS } from './config/constants';

// Keep splash screen visible while loading
SplashScreen.preventAutoHideAsync();

export default function App() {
  const { setUser, setPartner, setLoading } = useAuthStore();

  const initializeAuth = useCallback(async () => {
    try {
      // Subscribe to auth state changes
      const unsubscribe = subscribeToAuthState(async (firebaseUser) => {
        if (firebaseUser) {
          // User is signed in, fetch full user data
          const userData = await getUserById(firebaseUser.uid);
          setUser(userData);

          // If user has a partner, fetch partner data
          if (userData?.partnerId) {
            const partnerData = await getUserById(userData.partnerId);
            if (partnerData) {
              setPartner({
                id: partnerData.id,
                displayName: partnerData.displayName,
                photoURL: partnerData.photoURL,
              });
            }
          }
        } else {
          // User is signed out
          setUser(null);
          setPartner(null);
        }
        setLoading(false);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Auth initialization error:', error);
      setLoading(false);
    }
  }, [setUser, setPartner, setLoading]);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const init = async () => {
      unsubscribe = await initializeAuth();
      // Hide splash screen once we're ready
      await SplashScreen.hideAsync();
    };

    init();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [initializeAuth]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <StatusBar style="light" backgroundColor={COLORS.background} />
          <RootNavigator />
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
