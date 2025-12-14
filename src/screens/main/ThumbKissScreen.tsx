import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableWithoutFeedback,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, SPACING } from '../../config/constants';
import { useAuthStore } from '../../stores/authStore';

const { width, height } = Dimensions.get('window');

export const ThumbKissScreen: React.FC = () => {
  const { partner } = useAuthStore();
  const [isHolding, setIsHolding] = useState(false);
  const [partnerHolding, setPartnerHolding] = useState(false);
  const [connected, setConnected] = useState(false);
  const [connectionCount, setConnectionCount] = useState(0);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const heartScaleAnim = useRef(new Animated.Value(0)).current;

  // Pulse animation when waiting
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    
    if (isHolding && !connected) {
      pulse.start();
    } else {
      pulse.stop();
      pulseAnim.setValue(1);
    }

    return () => pulse.stop();
  }, [isHolding, connected]);

  // Glow animation when connected
  useEffect(() => {
    if (connected) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.3,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      glowAnim.setValue(0);
    }
  }, [connected]);

  // Simulate partner holding (for demo)
  useEffect(() => {
    if (isHolding) {
      // Simulate partner joining after 1-3 seconds
      const timeout = setTimeout(() => {
        setPartnerHolding(true);
      }, 1000 + Math.random() * 2000);

      return () => clearTimeout(timeout);
    } else {
      setPartnerHolding(false);
    }
  }, [isHolding]);

  // Check for connection
  useEffect(() => {
    if (isHolding && partnerHolding) {
      setConnected(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Show heart animation
      Animated.spring(heartScaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }).start();

      // Continuous haptic while connected
      const hapticInterval = setInterval(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }, 500);

      return () => clearInterval(hapticInterval);
    } else {
      setConnected(false);
      heartScaleAnim.setValue(0);
    }
  }, [isHolding, partnerHolding]);

  const handlePressIn = () => {
    setIsHolding(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handlePressOut = () => {
    if (connected) {
      setConnectionCount(connectionCount + 1);
    }
    setIsHolding(false);
    setPartnerHolding(false);
    setConnected(false);
  };

  const getStatusText = () => {
    if (connected) return `Connected with ${partner?.displayName || 'your partner'} 💕`;
    if (isHolding && !partnerHolding) return `Waiting for ${partner?.displayName || 'partner'}...`;
    return 'Hold to connect';
  };

  const getStatusColor = () => {
    if (connected) return COLORS.success;
    if (isHolding) return COLORS.accent;
    return COLORS.textMuted;
  };

  return (
    <LinearGradient
      colors={connected 
        ? [COLORS.primary, '#8B0000', COLORS.background]
        : [COLORS.background, COLORS.backgroundLight, COLORS.secondary]
      }
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Thumb Kiss</Text>
          <Text style={styles.subtitle}>Feel connected across any distance</Text>
        </View>

        {/* Connection Stats */}
        {connectionCount > 0 && (
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{connectionCount}</Text>
              <Text style={styles.statLabel}>Connections today</Text>
            </View>
          </View>
        )}

        {/* Main Touch Area */}
        <View style={styles.touchAreaContainer}>
          <TouchableWithoutFeedback
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
          >
            <View style={styles.touchWrapper}>
              {/* Outer glow rings */}
              {isHolding && (
                <>
                  <Animated.View
                    style={[
                      styles.glowRing,
                      styles.glowRing1,
                      {
                        opacity: pulseAnim.interpolate({
                          inputRange: [1, 1.1],
                          outputRange: [0.3, 0.1],
                        }),
                        transform: [{ scale: pulseAnim }],
                      },
                    ]}
                  />
                  <Animated.View
                    style={[
                      styles.glowRing,
                      styles.glowRing2,
                      {
                        opacity: pulseAnim.interpolate({
                          inputRange: [1, 1.1],
                          outputRange: [0.2, 0.05],
                        }),
                        transform: [
                          {
                            scale: pulseAnim.interpolate({
                              inputRange: [1, 1.1],
                              outputRange: [1.2, 1.4],
                            }),
                          },
                        ],
                      },
                    ]}
                  />
                </>
              )}

              {/* Main circle */}
              <Animated.View
                style={[
                  styles.touchCircle,
                  connected && styles.touchCircleConnected,
                  {
                    transform: [{ scale: isHolding ? 0.95 : 1 }],
                  },
                ]}
              >
                <LinearGradient
                  colors={
                    connected
                      ? [COLORS.primary, '#FF1744']
                      : isHolding
                      ? [COLORS.primary, COLORS.primaryDark]
                      : [COLORS.surface, COLORS.backgroundLight]
                  }
                  style={styles.touchCircleGradient}
                >
                  {/* Heart icon when connected */}
                  <Animated.View
                    style={[
                      styles.heartContainer,
                      {
                        transform: [{ scale: heartScaleAnim }],
                        opacity: heartScaleAnim,
                      },
                    ]}
                  >
                    <Ionicons name="heart" size={80} color={COLORS.textPrimary} />
                  </Animated.View>

                  {/* Fingerprint icon when not connected */}
                  {!connected && (
                    <Ionicons
                      name="finger-print"
                      size={64}
                      color={isHolding ? COLORS.textPrimary : COLORS.textMuted}
                    />
                  )}
                </LinearGradient>
              </Animated.View>

              {/* Partner indicator */}
              {isHolding && (
                <View style={styles.partnerIndicator}>
                  <View
                    style={[
                      styles.partnerDot,
                      partnerHolding && styles.partnerDotActive,
                    ]}
                  />
                  <Text style={styles.partnerStatus}>
                    {partnerHolding ? 'Partner connected!' : 'Partner...'}
                  </Text>
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>

        {/* Status */}
        <View style={styles.statusContainer}>
          <Text style={[styles.statusText, { color: getStatusColor() }]}>
            {getStatusText()}
          </Text>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <View style={styles.instructionItem}>
            <View style={styles.instructionIcon}>
              <Ionicons name="hand-left" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.instructionText}>
              Press and hold the circle
            </Text>
          </View>
          <View style={styles.instructionItem}>
            <View style={styles.instructionIcon}>
              <Ionicons name="people" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.instructionText}>
              Wait for your partner to hold too
            </Text>
          </View>
          <View style={styles.instructionItem}>
            <View style={styles.instructionIcon}>
              <Ionicons name="heart" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.instructionText}>
              Feel the connection through your screens
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
  },
  statsContainer: {
    alignItems: 'center',
    paddingTop: SPACING.md,
  },
  statItem: {
    alignItems: 'center',
    backgroundColor: 'rgba(233, 69, 96, 0.15)',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
  },
  statValue: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
  },
  touchAreaContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  touchWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowRing: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: COLORS.primary,
  },
  glowRing1: {},
  glowRing2: {},
  touchCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  touchCircleConnected: {
    shadowOpacity: 0.8,
    shadowRadius: 40,
  },
  touchCircleGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartContainer: {
    position: 'absolute',
  },
  partnerIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  partnerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.textMuted,
  },
  partnerDotActive: {
    backgroundColor: COLORS.success,
  },
  partnerStatus: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  statusContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  statusText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  instructionsContainer: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  instructionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(233, 69, 96, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  instructionText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    flex: 1,
  },
});

export default ThumbKissScreen;
