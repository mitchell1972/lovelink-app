import React, { useState, useRef, useEffect } from 'react';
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
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Card, Avatar, Button } from '../../components';
import { COLORS, FONTS, SPACING, BORDER_RADIUS, PROMPTS } from '../../config/constants';
import { useAuthStore } from '../../stores/authStore';
import { Prompt, PromptCategory } from '../../types';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width - SPACING.lg * 2;
const CARD_HEIGHT = height * 0.4;
const SWIPE_THRESHOLD = width * 0.25;

const FREE_DAILY_LIMIT = 3;

const CATEGORY_CONFIG: Record<PromptCategory, { label: string; icon: string; color: string }> = {
  connection: { label: 'Connection', icon: 'chatbubbles', color: '#4ECDC4' },
  memories: { label: 'Memories', icon: 'images', color: '#FF6B6B' },
  dreams: { label: 'Dreams', icon: 'cloud', color: '#9B59B6' },
  appreciation: { label: 'Appreciation', icon: 'heart', color: '#E91E63' },
  playful: { label: 'Playful', icon: 'game-controller', color: '#FFE66D' },
  deep: { label: 'Deep', icon: 'compass', color: '#3498DB' },
  spicy: { label: 'Spicy', icon: 'flame', color: '#FF5722' },
};

type ViewMode = 'swipe' | 'answer' | 'history' | 'categories';

export const PromptsScreen: React.FC = () => {
  const { user, partner } = useAuthStore();
  const [viewMode, setViewMode] = useState<ViewMode>('swipe');
  const [availablePrompts, setAvailablePrompts] = useState<Prompt[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [answer, setAnswer] = useState('');
  const [answeredToday, setAnsweredToday] = useState(0);
  const [skippedIds, setSkippedIds] = useState<Set<string>>(new Set());
  const [answeredPrompts, setAnsweredPrompts] = useState<Array<{ prompt: Prompt; userAnswer: string; partnerAnswer?: string }>>([]);
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory | 'all'>('all');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const position = useRef(new Animated.ValueXY()).current;

  // Safe defaults for user and partner
  const isPremium = user?.isPremium ?? false;
  const userName = user?.displayName ?? 'You';
  const partnerName = partner?.displayName ?? 'Partner';

  // Initialize prompts
  useEffect(() => {
    loadPrompts();
  }, [selectedCategory, isPremium]);

  const loadPrompts = () => {
    let filtered = PROMPTS.filter(p => {
      // Filter out skipped prompts
      if (skippedIds.has(p.id)) return false;
      // Filter by premium status
      if (!isPremium && p.isPremium) return false;
      // Filter by category if selected
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      return true;
    });

    // Shuffle prompts
    filtered = filtered.sort(() => Math.random() - 0.5);
    setAvailablePrompts(filtered);
    setCurrentIndex(0);
    position.setValue({ x: 0, y: 0 });
  };

  const rotation = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: ['-12deg', '0deg', '12deg'],
  });

  const answerOpacity = position.x.interpolate({
    inputRange: [0, width / 4],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const skipOpacity = position.x.interpolate({
    inputRange: [-width / 4, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const nextCardScale = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: [1, 0.92, 1],
    extrapolate: 'clamp',
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy * 0.5 });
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
    // Check daily limit for free users
    if (!isPremium && answeredToday >= FREE_DAILY_LIMIT) {
      resetPosition();
      Alert.alert(
        '✨ Daily Limit Reached',
        `Free users can answer ${FREE_DAILY_LIMIT} prompts per day. Upgrade to Premium for unlimited prompts!`,
        [
          { text: 'Maybe Later', style: 'cancel' },
          { text: 'Upgrade', onPress: () => Alert.alert('Coming Soon', 'Premium subscriptions coming soon!') }
        ]
      );
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.timing(position, {
      toValue: { x: width + 100, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      const prompt = availablePrompts[currentIndex];
      if (prompt) {
        setSelectedPrompt(prompt);
        setViewMode('answer');
      }
      position.setValue({ x: 0, y: 0 });
    });
  };

  const swipeLeft = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.timing(position, {
      toValue: { x: -width - 100, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      // Track skipped prompt
      const prompt = availablePrompts[currentIndex];
      if (prompt) {
        setSkippedIds(prev => new Set([...prev, prompt.id]));
      }
      moveToNextCard();
    });
  };

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      friction: 5,
      useNativeDriver: false,
    }).start();
  };

  const moveToNextCard = () => {
    setCurrentIndex(prev => prev + 1);
    position.setValue({ x: 0, y: 0 });
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim() || !selectedPrompt) return;

    setIsSubmitting(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    // Simulate partner response (random from pool)
    const partnerResponses = [
      "I was just thinking about this too! 💕",
      "That's so sweet, I feel the same way",
      "You always know how to make me smile 😊",
      "I love learning new things about you",
      "This made my day! ❤️",
    ];
    const partnerAnswer = Math.random() > 0.3 
      ? partnerResponses[Math.floor(Math.random() * partnerResponses.length)]
      : undefined;

    // Add to answered list
    setAnsweredPrompts(prev => [
      { prompt: selectedPrompt, userAnswer: answer.trim(), partnerAnswer },
      ...prev
    ]);
    setAnsweredToday(prev => prev + 1);

    // Reset and go back to swipe mode
    setAnswer('');
    setSelectedPrompt(null);
    setIsSubmitting(false);
    moveToNextCard();
    setViewMode('swipe');

    // Show partner response notification
    if (partnerAnswer) {
      setTimeout(() => {
        Alert.alert(
          `💕 ${partnerName} answered!`,
          partnerAnswer
        );
      }, 2000);
    }
  };

  const handleSkipAnswer = () => {
    setAnswer('');
    setSelectedPrompt(null);
    setViewMode('swipe');
  };

  const renderSwipeCards = () => {
    if (currentIndex >= availablePrompts.length) {
      return (
        <Card variant="gradient" padding="large" style={styles.emptyCard}>
          <Ionicons name="checkmark-circle" size={64} color={COLORS.success} />
          <Text style={styles.emptyTitle}>All caught up!</Text>
          <Text style={styles.emptyText}>
            You've seen all prompts in this category. Try another category or check back tomorrow!
          </Text>
          <Button
            title="Browse Categories"
            onPress={() => setViewMode('categories')}
            variant="outline"
            style={styles.emptyButton}
          />
        </Card>
      );
    }

    return availablePrompts
      .map((prompt, index) => {
        if (index < currentIndex) return null;
        if (index > currentIndex + 2) return null;

        const isFirst = index === currentIndex;
        const categoryConfig = CATEGORY_CONFIG[prompt.category];

        return (
          <Animated.View
            key={prompt.id}
            style={[
              styles.cardContainer,
              isFirst
                ? {
                    transform: [
                      { translateX: position.x },
                      { translateY: position.y },
                      { rotate: rotation },
                    ],
                    zIndex: 3,
                  }
                : {
                    transform: [{ scale: nextCardScale }],
                    zIndex: 2 - (index - currentIndex),
                  },
            ]}
            {...(isFirst ? panResponder.panHandlers : {})}
          >
            <LinearGradient
              colors={[categoryConfig.color + '40', COLORS.surface]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 0.6 }}
              style={styles.card}
            >
              {/* Swipe Labels */}
              {isFirst && (
                <>
                  <Animated.View style={[styles.swipeLabel, styles.answerSwipeLabel, { opacity: answerOpacity }]}>
                    <Ionicons name="chatbubble" size={20} color={COLORS.success} />
                    <Text style={styles.answerLabelText}>ANSWER</Text>
                  </Animated.View>
                  <Animated.View style={[styles.swipeLabel, styles.skipSwipeLabel, { opacity: skipOpacity }]}>
                    <Ionicons name="close" size={20} color={COLORS.error} />
                    <Text style={styles.skipLabelText}>SKIP</Text>
                  </Animated.View>
                </>
              )}

              {/* Card Content */}
              <View style={styles.cardContent}>
                {/* Category Badge */}
                <View style={[styles.categoryBadge, { backgroundColor: categoryConfig.color + '30' }]}>
                  <Ionicons name={categoryConfig.icon as any} size={14} color={categoryConfig.color} />
                  <Text style={[styles.categoryText, { color: categoryConfig.color }]}>
                    {categoryConfig.label}
                  </Text>
                </View>

                {/* Premium Badge */}
                {prompt.isPremium && (
                  <View style={styles.premiumBadge}>
                    <Ionicons name="star" size={12} color="#FFD700" />
                    <Text style={styles.premiumText}>PREMIUM</Text>
                  </View>
                )}

                {/* Question */}
                <Text style={styles.questionText}>{prompt.question}</Text>

                {/* Swipe Hint */}
                <View style={styles.swipeHint}>
                  <Ionicons name="arrow-back" size={16} color={COLORS.textMuted} />
                  <Text style={styles.swipeHintText}>Skip</Text>
                  <View style={styles.swipeHintDivider} />
                  <Text style={styles.swipeHintText}>Answer</Text>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.textMuted} />
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
        );
      })
      .reverse();
  };

  const renderAnswerView = () => {
    if (!selectedPrompt) return null;
    const categoryConfig = CATEGORY_CONFIG[selectedPrompt.category];

    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.answerContainer}
      >
        <ScrollView 
          contentContainerStyle={styles.answerScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back Button */}
          <TouchableOpacity style={styles.backButton} onPress={handleSkipAnswer}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>

          {/* Question Card */}
          <Card variant="elevated" padding="large" style={styles.answerQuestionCard}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryConfig.color + '30', alignSelf: 'flex-start' }]}>
              <Ionicons name={categoryConfig.icon as any} size={14} color={categoryConfig.color} />
              <Text style={[styles.categoryText, { color: categoryConfig.color }]}>
                {categoryConfig.label}
              </Text>
            </View>
            <Text style={styles.answerQuestionText}>{selectedPrompt.question}</Text>
          </Card>

          {/* Answer Input */}
          <Card variant="gradient" padding="large" style={styles.answerInputCard}>
            <Text style={styles.answerInputLabel}>Your Answer</Text>
            <TextInput
              style={styles.answerInput}
              placeholder="Share your thoughts..."
              placeholderTextColor={COLORS.textMuted}
              value={answer}
              onChangeText={setAnswer}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              autoFocus
            />
            <View style={styles.answerActions}>
              <Button
                title="Skip"
                onPress={handleSkipAnswer}
                variant="ghost"
                style={styles.skipButton}
              />
              <Button
                title="Send Answer"
                onPress={handleSubmitAnswer}
                loading={isSubmitting}
                disabled={isSubmitting || !answer.trim()}
                icon={<Ionicons name="send" size={18} color={COLORS.textPrimary} />}
                iconPosition="right"
                style={styles.submitButton}
              />
            </View>
          </Card>

          {/* Partner waiting indicator */}
          <View style={styles.partnerWaiting}>
            <Avatar name={partnerName} size="small" />
            <Text style={styles.partnerWaitingText}>
              {partnerName} will see your answer once they respond
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  };

  const renderHistoryView = () => (
    <ScrollView style={styles.historyContainer} contentContainerStyle={styles.historyContent}>
      <TouchableOpacity style={styles.backButton} onPress={() => setViewMode('swipe')}>
        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
      </TouchableOpacity>

      <Text style={styles.historyTitle}>Answered Prompts</Text>
      <Text style={styles.historySubtitle}>{answeredPrompts.length} prompts answered</Text>

      {answeredPrompts.length === 0 ? (
        <Card variant="gradient" padding="large" style={styles.emptyHistoryCard}>
          <Ionicons name="chatbubbles-outline" size={48} color={COLORS.textMuted} />
          <Text style={styles.emptyHistoryText}>No prompts answered yet</Text>
          <Button
            title="Answer Prompts"
            onPress={() => setViewMode('swipe')}
            variant="outline"
          />
        </Card>
      ) : (
        answeredPrompts.map((item, index) => {
          const categoryConfig = CATEGORY_CONFIG[item.prompt.category];
          return (
            <Card key={index} variant="gradient" padding="medium" style={styles.historyCard}>
              <View style={[styles.categoryBadge, { backgroundColor: categoryConfig.color + '30', alignSelf: 'flex-start', marginBottom: 8 }]}>
                <Ionicons name={categoryConfig.icon as any} size={12} color={categoryConfig.color} />
                <Text style={[styles.categoryText, { color: categoryConfig.color, fontSize: 10 }]}>
                  {categoryConfig.label}
                </Text>
              </View>
              <Text style={styles.historyQuestion}>{item.prompt.question}</Text>
              
              <View style={styles.historyResponses}>
                <View style={styles.historyResponse}>
                  <Avatar name={userName} size="small" />
                  <View style={styles.historyResponseContent}>
                    <Text style={styles.historyResponseName}>You</Text>
                    <Text style={styles.historyResponseText}>{item.userAnswer}</Text>
                  </View>
                </View>
                
                {item.partnerAnswer ? (
                  <View style={styles.historyResponse}>
                    <Avatar name={partnerName} size="small" />
                    <View style={styles.historyResponseContent}>
                      <Text style={styles.historyResponseName}>{partnerName}</Text>
                      <Text style={styles.historyResponseText}>{item.partnerAnswer}</Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.historyPending}>
                    <Ionicons name="time-outline" size={16} color={COLORS.textMuted} />
                    <Text style={styles.historyPendingText}>Waiting for {partnerName}...</Text>
                  </View>
                )}
              </View>
            </Card>
          );
        })
      )}
    </ScrollView>
  );

  const renderCategoriesView = () => {
    const getPromptCount = (category: PromptCategory | 'all') => {
      if (category === 'all') {
        return PROMPTS.filter(p => isPremium || !p.isPremium).length;
      }
      return PROMPTS.filter(p => p.category === category && (isPremium || !p.isPremium)).length;
    };

    return (
      <ScrollView style={styles.categoriesContainer} contentContainerStyle={styles.categoriesContent}>
        <TouchableOpacity style={styles.backButton} onPress={() => setViewMode('swipe')}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.categoriesTitle}>Question Categories</Text>
        <Text style={styles.categoriesSubtitle}>Choose a category to explore</Text>

        {/* All Categories Option */}
        <TouchableOpacity
          style={[styles.categoryCard, selectedCategory === 'all' && styles.categoryCardSelected]}
          onPress={() => {
            setSelectedCategory('all');
            setViewMode('swipe');
          }}
        >
          <View style={[styles.categoryCardIcon, { backgroundColor: COLORS.primary + '30' }]}>
            <Ionicons name="shuffle" size={24} color={COLORS.primary} />
          </View>
          <View style={styles.categoryCardContent}>
            <Text style={styles.categoryCardTitle}>All Categories</Text>
            <Text style={styles.categoryCardCount}>{getPromptCount('all')} prompts</Text>
          </View>
          {selectedCategory === 'all' && (
            <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
          )}
        </TouchableOpacity>

        {/* Individual Categories */}
        {(Object.entries(CATEGORY_CONFIG) as [PromptCategory, typeof CATEGORY_CONFIG[PromptCategory]][]).map(([category, config]) => {
          const promptCount = getPromptCount(category);
          const isPremiumCategory = category === 'deep' || category === 'spicy' || category === 'playful';
          const isLocked = isPremiumCategory && !isPremium;

          return (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryCard, 
                selectedCategory === category && styles.categoryCardSelected,
                isLocked && styles.categoryCardLocked
              ]}
              onPress={() => {
                if (isLocked) {
                  Alert.alert(
                    '✨ Premium Category',
                    `Unlock ${config.label} prompts with Premium!`,
                    [
                      { text: 'Maybe Later', style: 'cancel' },
                      { text: 'Upgrade', onPress: () => Alert.alert('Coming Soon', 'Premium subscriptions coming soon!') }
                    ]
                  );
                  return;
                }
                setSelectedCategory(category);
                setViewMode('swipe');
              }}
            >
              <View style={[styles.categoryCardIcon, { backgroundColor: config.color + '30' }]}>
                <Ionicons name={config.icon as any} size={24} color={config.color} />
              </View>
              <View style={styles.categoryCardContent}>
                <View style={styles.categoryCardTitleRow}>
                  <Text style={styles.categoryCardTitle}>{config.label}</Text>
                  {isLocked && (
                    <View style={styles.lockBadge}>
                      <Ionicons name="lock-closed" size={12} color="#FFD700" />
                      <Text style={styles.lockText}>PRO</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.categoryCardCount}>{promptCount} prompts</Text>
              </View>
              {selectedCategory === category && !isLocked && (
                <Ionicons name="checkmark-circle" size={24} color={config.color} />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  // Loading state - show while user is undefined
  if (!user) {
    return (
      <LinearGradient colors={[COLORS.background, COLORS.backgroundLight]} style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </LinearGradient>
    );
  }

  // Main render - Answer view
  if (viewMode === 'answer') {
    return (
      <LinearGradient colors={[COLORS.background, COLORS.backgroundLight]} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          {renderAnswerView()}
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Main render - History view
  if (viewMode === 'history') {
    return (
      <LinearGradient colors={[COLORS.background, COLORS.backgroundLight]} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          {renderHistoryView()}
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Main render - Categories view
  if (viewMode === 'categories') {
    return (
      <LinearGradient colors={[COLORS.background, COLORS.backgroundLight]} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          {renderCategoriesView()}
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Main render - Swipe view (default)
  return (
    <LinearGradient colors={[COLORS.background, COLORS.backgroundLight]} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Daily Prompts</Text>
            {!isPremium && (
              <Text style={styles.limitText}>
                {answeredToday}/{FREE_DAILY_LIMIT} free prompts today
              </Text>
            )}
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerButton} onPress={() => setViewMode('categories')}>
              <Ionicons name="grid-outline" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton} onPress={() => setViewMode('history')}>
              <Ionicons name="time-outline" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Current Category Badge */}
        <TouchableOpacity style={styles.currentCategory} onPress={() => setViewMode('categories')}>
          <Ionicons 
            name={selectedCategory === 'all' ? 'shuffle' : CATEGORY_CONFIG[selectedCategory]?.icon as any} 
            size={16} 
            color={selectedCategory === 'all' ? COLORS.primary : CATEGORY_CONFIG[selectedCategory]?.color} 
          />
          <Text style={[
            styles.currentCategoryText,
            { color: selectedCategory === 'all' ? COLORS.primary : CATEGORY_CONFIG[selectedCategory]?.color }
          ]}>
            {selectedCategory === 'all' ? 'All Categories' : CATEGORY_CONFIG[selectedCategory]?.label}
          </Text>
          <Ionicons name="chevron-down" size={16} color={COLORS.textMuted} />
        </TouchableOpacity>

        {/* Cards Stack */}
        <View style={styles.cardsContainer}>
          {renderSwipeCards()}
        </View>

        {/* Action Buttons */}
        {currentIndex < availablePrompts.length && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.skipActionButton]}
              onPress={swipeLeft}
            >
              <Ionicons name="close" size={28} color={COLORS.error} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.answerActionButton]}
              onPress={swipeRight}
            >
              <Ionicons name="chatbubble" size={28} color={COLORS.success} />
            </TouchableOpacity>
          </View>
        )}

        {/* Streak Info */}
        <View style={styles.streakContainer}>
          <View style={styles.streakBadge}>
            <Text style={styles.streakEmoji}>🔥</Text>
            <Text style={styles.streakText}>12 day streak</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.md,
    marginTop: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  limitText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    marginTop: SPACING.md,
  },
  currentCategoryText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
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
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardContent: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  swipeLabel: {
    position: 'absolute',
    top: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 2,
    zIndex: 10,
  },
  answerSwipeLabel: {
    right: SPACING.lg,
    borderColor: COLORS.success,
    backgroundColor: 'rgba(78, 205, 196, 0.2)',
  },
  skipSwipeLabel: {
    left: SPACING.lg,
    borderColor: COLORS.error,
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
  },
  answerLabelText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.success,
  },
  skipLabelText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.error,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: SPACING.md,
  },
  categoryText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  premiumBadge: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  premiumText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFD700',
  },
  questionText: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 32,
    paddingHorizontal: SPACING.sm,
  },
  swipeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.xl,
  },
  swipeHintText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
  },
  swipeHintDivider: {
    width: 1,
    height: 12,
    backgroundColor: COLORS.textMuted,
    marginHorizontal: SPACING.xs,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.xxl,
    paddingVertical: SPACING.md,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  skipActionButton: {
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 107, 0.3)',
  },
  answerActionButton: {
    borderWidth: 2,
    borderColor: 'rgba(78, 205, 196, 0.3)',
  },
  streakContainer: {
    alignItems: 'center',
    paddingBottom: SPACING.md,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: 'rgba(255, 165, 0, 0.15)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  streakEmoji: {
    fontSize: 16,
  },
  streakText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: '#FFA500',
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
    paddingHorizontal: SPACING.md,
  },
  emptyButton: {
    minWidth: 180,
  },
  // Answer View Styles
  answerContainer: {
    flex: 1,
  },
  answerScrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  answerQuestionCard: {
    marginBottom: SPACING.md,
  },
  answerQuestionText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 28,
  },
  answerInputCard: {
    marginBottom: SPACING.md,
  },
  answerInputLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  answerInput: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.textPrimary,
    minHeight: 120,
    marginBottom: SPACING.md,
  },
  answerActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  skipButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
  partnerWaiting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
  },
  partnerWaitingText: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
  },
  // History View Styles
  historyContainer: {
    flex: 1,
  },
  historyContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  historyTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  historySubtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    marginBottom: SPACING.lg,
  },
  emptyHistoryCard: {
    alignItems: 'center',
  },
  emptyHistoryText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textMuted,
    marginVertical: SPACING.md,
  },
  historyCard: {
    marginBottom: SPACING.md,
  },
  historyQuestion: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  historyResponses: {
    gap: SPACING.sm,
  },
  historyResponse: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  historyResponseContent: {
    flex: 1,
  },
  historyResponseName: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  historyResponseText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  historyPending: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingLeft: 40,
  },
  historyPendingText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  // Categories View Styles
  categoriesContainer: {
    flex: 1,
  },
  categoriesContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  categoriesTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  categoriesSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    marginBottom: SPACING.lg,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryCardSelected: {
    borderColor: COLORS.primary,
  },
  categoryCardLocked: {
    opacity: 0.7,
  },
  categoryCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  categoryCardContent: {
    flex: 1,
  },
  categoryCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  categoryCardTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  categoryCardCount: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  lockText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFD700',
  },
});

export default PromptsScreen;
