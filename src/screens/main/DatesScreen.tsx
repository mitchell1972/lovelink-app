import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Animated,
  PanResponder,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Card, Button } from '../../components';
import { COLORS, FONTS, SPACING, BORDER_RADIUS, DATE_IDEAS } from '../../config/constants';
import { useAuthStore } from '../../stores/authStore';
import { DateIdea, DateMatch } from '../../types';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width - SPACING.lg * 2;
const CARD_HEIGHT = height * 0.5;
const SWIPE_THRESHOLD = width * 0.25;

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  adventure: 'compass',
  romantic: 'heart',
  cozy: 'home',
  creative: 'color-palette',
  free: 'wallet',
  foodie: 'restaurant',
};

const CATEGORY_COLORS: Record<string, string> = {
  adventure: '#4ECDC4',
  romantic: '#FF6B6B',
  cozy: '#FFE66D',
  creative: '#9B59B6',
  free: '#2ECC71',
  foodie: '#E67E22',
};

export const DatesScreen: React.FC = () => {
  const { user, partner } = useAuthStore();
  const [dateIdeas, setDateIdeas] = useState<DateIdea[]>(
    DATE_IDEAS.filter(d => !d.isPremium || user?.isPremium)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [matches, setMatches] = useState<DateMatch[]>([]);
  const [showMatch, setShowMatch] = useState<DateIdea | null>(null);

  const position = useRef(new Animated.ValueXY()).current;
  const rotation = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: ['-15deg', '0deg', '15deg'],
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, width / 4],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nopeOpacity = position.x.interpolate({
    inputRange: [-width / 4, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const nextCardScale = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: [1, 0.9, 1],
    extrapolate: 'clamp',
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          swipeRight();
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          swipeLeft();
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const swipeRight = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.timing(position, {
      toValue: { x: width + 100, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => handleSwipe(true));
  };

  const swipeLeft = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.timing(position, {
      toValue: { x: -width - 100, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => handleSwipe(false));
  };

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      friction: 5,
      useNativeDriver: false,
    }).start();
  };

  const handleSwipe = (liked: boolean) => {
    const currentIdea = dateIdeas[currentIndex];
    
    // Simulate random partner match (30% chance)
    if (liked && Math.random() < 0.3) {
      const match: DateMatch = {
        id: `match-${Date.now()}`,
        coupleId: 'demo-couple',
        dateIdea: currentIdea,
        matchedAt: new Date(),
      };
      setMatches([match, ...matches]);
      setShowMatch(currentIdea);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    position.setValue({ x: 0, y: 0 });
    setCurrentIndex(currentIndex + 1);
  };

  const renderCards = () => {
    if (currentIndex >= dateIdeas.length) {
      return (
        <Card variant="gradient" padding="large" style={styles.emptyCard}>
          <Ionicons name="checkmark-circle" size={64} color={COLORS.success} />
          <Text style={styles.emptyTitle}>All caught up!</Text>
          <Text style={styles.emptyText}>
            You've seen all date ideas. Check back later for more!
          </Text>
          <Button
            title="View Matches"
            onPress={() => {}}
            variant="outline"
            style={styles.emptyButton}
          />
        </Card>
      );
    }

    return dateIdeas
      .map((idea, index) => {
        if (index < currentIndex) return null;
        if (index > currentIndex + 1) return null;

        const isFirst = index === currentIndex;
        const categoryColor = CATEGORY_COLORS[idea.category] || COLORS.primary;

        return (
          <Animated.View
            key={idea.id}
            style={[
              styles.cardContainer,
              isFirst
                ? {
                    transform: [
                      { translateX: position.x },
                      { translateY: position.y },
                      { rotate: rotation },
                    ],
                  }
                : {
                    transform: [{ scale: nextCardScale }],
                  },
            ]}
            {...(isFirst ? panResponder.panHandlers : {})}
          >
            <LinearGradient
              colors={[categoryColor, COLORS.surface]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 0.4 }}
              style={styles.card}
            >
              {/* Like/Nope Labels */}
              {isFirst && (
                <>
                  <Animated.View style={[styles.choiceLabel, styles.likeLabel, { opacity: likeOpacity }]}>
                    <Text style={styles.likeLabelText}>LIKE</Text>
                  </Animated.View>
                  <Animated.View style={[styles.choiceLabel, styles.nopeLabel, { opacity: nopeOpacity }]}>
                    <Text style={styles.nopeLabelText}>NOPE</Text>
                  </Animated.View>
                </>
              )}

              {/* Card Content */}
              <View style={styles.cardContent}>
                <View style={[styles.categoryIcon, { backgroundColor: `${categoryColor}30` }]}>
                  <Ionicons
                    name={CATEGORY_ICONS[idea.category] || 'bulb'}
                    size={48}
                    color={categoryColor}
                  />
                </View>

                <View style={styles.categoryBadge}>
                  <Text style={[styles.categoryText, { color: categoryColor }]}>
                    {idea.category.toUpperCase()}
                  </Text>
                </View>

                <Text style={styles.ideaTitle}>{idea.title}</Text>
                <Text style={styles.ideaDescription}>{idea.description}</Text>

                {idea.isPremium && (
                  <View style={styles.premiumBadge}>
                    <Ionicons name="star" size={14} color="#FFD700" />
                    <Text style={styles.premiumText}>Premium</Text>
                  </View>
                )}
              </View>
            </LinearGradient>
          </Animated.View>
        );
      })
      .reverse();
  };

  return (
    <LinearGradient
      colors={[COLORS.background, COLORS.backgroundLight]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Date Ideas</Text>
          {matches.length > 0 && (
            <TouchableOpacity style={styles.matchesBadge}>
              <Ionicons name="heart" size={16} color={COLORS.primary} />
              <Text style={styles.matchesCount}>{matches.length}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Cards Stack */}
        <View style={styles.cardsContainer}>
          {renderCards()}
        </View>

        {/* Action Buttons */}
        {currentIndex < dateIdeas.length && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.nopeButton]}
              onPress={swipeLeft}
            >
              <Ionicons name="close" size={32} color={COLORS.error} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.likeButton]}
              onPress={swipeRight}
            >
              <Ionicons name="heart" size={32} color={COLORS.success} />
            </TouchableOpacity>
          </View>
        )}

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructions}>
            Swipe right if you like it • Both swipe right = It's a date! 💕
          </Text>
        </View>
      </SafeAreaView>

      {/* Match Modal */}
      {showMatch && (
        <View style={styles.matchOverlay}>
          <View style={styles.matchContent}>
            <Text style={styles.matchEmoji}>🎉</Text>
            <Text style={styles.matchTitle}>It's a Date!</Text>
            <Text style={styles.matchSubtitle}>
              You both liked "{showMatch.title}"
            </Text>
            <Text style={styles.matchDescription}>
              {partner?.displayName || 'Your partner'} also swiped right on this!
            </Text>
            <Button
              title="Awesome!"
              onPress={() => setShowMatch(null)}
              style={styles.matchButton}
            />
          </View>
        </View>
      )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  matchesBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: 'rgba(233, 69, 96, 0.15)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  matchesCount: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.primary,
  },
  cardsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContainer: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  card: {
    flex: 1,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  cardContent: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  categoryBadge: {
    marginBottom: SPACING.sm,
  },
  categoryText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    letterSpacing: 2,
  },
  ideaTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  ideaDescription: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    marginTop: SPACING.md,
  },
  premiumText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: '#FFD700',
  },
  choiceLabel: {
    position: 'absolute',
    top: SPACING.xl,
    padding: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 3,
    zIndex: 10,
  },
  likeLabel: {
    right: SPACING.lg,
    borderColor: COLORS.success,
    transform: [{ rotate: '15deg' }],
  },
  nopeLabel: {
    left: SPACING.lg,
    borderColor: COLORS.error,
    transform: [{ rotate: '-15deg' }],
  },
  likeLabelText: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '800',
    color: COLORS.success,
  },
  nopeLabelText: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '800',
    color: COLORS.error,
  },
  emptyCard: {
    width: CARD_WIDTH,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  emptyButton: {
    minWidth: 160,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.xxl,
    paddingVertical: SPACING.lg,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  nopeButton: {
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 107, 0.3)',
  },
  likeButton: {
    borderWidth: 2,
    borderColor: 'rgba(78, 205, 196, 0.3)',
  },
  instructionsContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  instructions: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  matchOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  matchContent: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
  },
  matchEmoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  matchTitle: {
    fontSize: FONTS.sizes.hero,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  matchSubtitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  matchDescription: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  matchButton: {
    minWidth: 160,
  },
});

export default DatesScreen;
