import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Card, Avatar } from '../../components';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../config/constants';
import { useAuthStore } from '../../stores/authStore';
import { HomeStackParamList, MainTabParamList } from '../../types';

const { width } = Dimensions.get('window');

type HomeScreenNavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<HomeStackParamList, 'HomeScreen'>,
  BottomTabNavigationProp<MainTabParamList>
>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { user, partner } = useAuthStore();
  
  const handleFeaturePress = (feature: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    switch (feature) {
      case 'prompts':
        navigation.navigate('Prompts');
        break;
      case 'photos':
        navigation.navigate('Photos');
        break;
      case 'thumbkiss':
        navigation.navigate('ThumbKiss');
        break;
      case 'dates':
        navigation.navigate('Dates');
        break;
      case 'premium':
        navigation.navigate('Premium');
        break;
    }
  };
  
  return (
    <LinearGradient
      colors={[COLORS.background, COLORS.backgroundLight]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Hello, {user?.displayName?.split(' ')[0]} 💕</Text>
              <Text style={styles.subGreeting}>
                Connected with {partner?.displayName || 'your partner'}
              </Text>
            </View>
            <View style={styles.avatarStack}>
              <Avatar name={user?.displayName} size="medium" style={styles.userAvatar} />
              <Avatar name={partner?.displayName} size="medium" style={styles.partnerAvatar} showBorder />
            </View>
          </View>
          
          {/* Quick Stats */}
          <Card variant="gradient" padding="medium" style={styles.statsCard}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>12</Text>
                <Text style={styles.statLabel}>Day Streak 🔥</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>47</Text>
                <Text style={styles.statLabel}>Prompts Shared</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>8</Text>
                <Text style={styles.statLabel}>Date Matches</Text>
              </View>
            </View>
          </Card>
          
          {/* Main Features Grid */}
          <Text style={styles.sectionTitle}>What would you like to do?</Text>
          
          <View style={styles.featuresGrid}>
            <FeatureCard
              title="Daily Prompt"
              subtitle="Answer today's question"
              icon="chatbubble-ellipses"
              color={COLORS.primary}
              onPress={() => handleFeaturePress('prompts')}
              badge="New"
            />
            
            <FeatureCard
              title="Photo Share"
              subtitle="Capture a moment"
              icon="camera"
              color="#4ECDC4"
              onPress={() => handleFeaturePress('photos')}
            />
            
            <FeatureCard
              title="Thumb Kiss"
              subtitle="Feel connected"
              icon="heart"
              color="#FF6B6B"
              onPress={() => handleFeaturePress('thumbkiss')}
            />
            
            <FeatureCard
              title="Date Ideas"
              subtitle="Find your next date"
              icon="bulb"
              color="#FFE66D"
              onPress={() => handleFeaturePress('dates')}
            />
          </View>
          
          {/* Premium Upsell */}
          {!user?.isPremium && (
            <TouchableOpacity
              style={styles.premiumBanner}
              onPress={() => handleFeaturePress('premium')}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#FFD700', '#FFA500']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.premiumGradient}
              >
                <View style={styles.premiumContent}>
                  <View>
                    <Text style={styles.premiumTitle}>✨ Unlock Premium</Text>
                    <Text style={styles.premiumSubtitle}>
                      Get deeper prompts, unlimited features & more
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="#1a1a2e" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

interface FeatureCardProps {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  onPress: () => void;
  badge?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  title,
  subtitle,
  icon,
  color,
  onPress,
  badge,
}) => (
  <TouchableOpacity
    style={styles.featureCard}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <View style={[styles.featureIconContainer, { backgroundColor: `${color}20` }]}>
      <Ionicons name={icon} size={28} color={color} />
    </View>
    <Text style={styles.featureTitle}>{title}</Text>
    <Text style={styles.featureSubtitle}>{subtitle}</Text>
    {badge && (
      <View style={styles.featureBadge}>
        <Text style={styles.featureBadgeText}>{badge}</Text>
      </View>
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  greeting: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subGreeting: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
  },
  avatarStack: {
    flexDirection: 'row',
  },
  userAvatar: {
    marginRight: -12,
    zIndex: 1,
  },
  partnerAvatar: {
    zIndex: 0,
  },
  statsCard: {
    marginBottom: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  featureCard: {
    width: (width - SPACING.lg * 2 - SPACING.md) / 2,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    position: 'relative',
  },
  featureIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  featureTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  featureSubtitle: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
  },
  featureBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  featureBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  premiumBanner: {
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  premiumGradient: {
    padding: SPACING.md,
  },
  premiumContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  premiumTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 2,
  },
  premiumSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: '#1a1a2e',
    opacity: 0.8,
  },
});

export default HomeScreen;
