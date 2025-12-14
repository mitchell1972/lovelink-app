import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING } from '../config/constants';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  message?: string;
  fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  message,
  fullScreen = false,
}) => {
  const content = (
    <View style={styles.container}>
      <ActivityIndicator
        size={size}
        color={COLORS.primary}
      />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
  
  if (fullScreen) {
    return (
      <LinearGradient
        colors={[COLORS.background, COLORS.backgroundLight]}
        style={styles.fullScreen}
      >
        {content}
      </LinearGradient>
    );
  }
  
  return content;
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  fullScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    marginTop: SPACING.md,
    textAlign: 'center',
  },
});

export default LoadingSpinner;
