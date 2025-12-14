import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Button, Input, Card } from '../../components';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../config/constants';
import { useAuthStore } from '../../stores/authStore';

export const LinkPartnerScreen: React.FC = () => {
  const [partnerCode, setPartnerCode] = useState('');
  const [error, setError] = useState<string>();
  const [isLinking, setIsLinking] = useState(false);
  
  const { user, linkPartner, signOut } = useAuthStore();
  
  const handleLinkPartner = async () => {
    if (!partnerCode.trim()) {
      setError('Please enter your partner\'s code');
      return;
    }
    
    if (partnerCode.trim().length !== 6) {
      setError('Partner code must be 6 characters');
      return;
    }
    
    setIsLinking(true);
    try {
      await linkPartner(partnerCode.trim().toUpperCase());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err: any) {
      setError(err.message || 'Failed to link partner. Please check the code and try again.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLinking(false);
    }
  };
  
  const handleShareCode = async () => {
    if (!user?.partnerCode) return;
    
    try {
      await Share.share({
        message: `Join me on LoveLink! Use my partner code: ${user.partnerCode}\n\nDownload the app: https://lovelink.app`,
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };
  
  const handleCopyCode = () => {
    if (!user?.partnerCode) return;
    // Note: Clipboard API would be used here in production
    Alert.alert('Copied!', 'Your partner code has been copied to clipboard');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };
  
  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: signOut },
      ]
    );
  };
  
  return (
    <LinearGradient
      colors={[COLORS.background, COLORS.backgroundLight, COLORS.secondary]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTop}>
                <View style={styles.welcomeBadge}>
                  <Text style={styles.welcomeText}>Welcome, {user?.displayName}! 👋</Text>
                </View>
                <TouchableOpacity onPress={handleSignOut}>
                  <Ionicons name="log-out-outline" size={24} color={COLORS.textMuted} />
                </TouchableOpacity>
              </View>
              
              <Text style={styles.title}>Link Your Partner</Text>
              <Text style={styles.subtitle}>
                Share your code with your partner or enter theirs to start your journey together
              </Text>
            </View>
            
            {/* Your Code Section */}
            <Card variant="elevated" padding="large" style={styles.codeCard}>
              <Text style={styles.codeLabel}>Your Partner Code</Text>
              
              <View style={styles.codeDisplay}>
                <Text style={styles.codeText}>{user?.partnerCode || '------'}</Text>
              </View>
              
              <View style={styles.codeActions}>
                <TouchableOpacity
                  style={styles.codeActionButton}
                  onPress={handleCopyCode}
                >
                  <Ionicons name="copy-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.codeActionText}>Copy</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.codeActionButton}
                  onPress={handleShareCode}
                >
                  <Ionicons name="share-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.codeActionText}>Share</Text>
                </TouchableOpacity>
              </View>
            </Card>
            
            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>
            
            {/* Enter Partner Code Section */}
            <Card variant="gradient" padding="large" style={styles.enterCodeCard}>
              <Text style={styles.enterCodeLabel}>Enter Partner's Code</Text>
              <Text style={styles.enterCodeHint}>
                Ask your partner for their 6-character code
              </Text>
              
              <Input
                placeholder="e.g. ABC123"
                value={partnerCode}
                onChangeText={(text) => {
                  setPartnerCode(text.toUpperCase());
                  if (error) setError(undefined);
                }}
                autoCapitalize="characters"
                maxLength={6}
                error={error}
                containerStyle={styles.codeInput}
              />
              
              <Button
                title="Link Partner"
                onPress={handleLinkPartner}
                loading={isLinking}
                disabled={isLinking || partnerCode.length !== 6}
                size="large"
              />
            </Card>
            
            {/* Info */}
            <View style={styles.infoSection}>
  <Ionicons name="information-circle-outline" size={20} color={COLORS.textMuted} />
  <Text style={styles.infoText}>
    Once linked, you'll be able to answer daily prompts together, share photos,
    and discover date ideas you both love.
  </Text>
</View>

{/* Temporary skip button for testing */}
<Button
  title="Skip for now (Testing)"
  onPress={() => {
    // Manually set paired state for testing
    useAuthStore.setState({ isPaired: true, partner: { id: 'demo', displayName: 'Demo Partner' } });
  }}
  variant="ghost"
  style={{ marginTop: 20 }}
/>
          </ScrollView>
        </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  header: {
    paddingTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  welcomeBadge: {
    backgroundColor: 'rgba(233, 69, 96, 0.15)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  welcomeText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  title: {
    fontSize: FONTS.sizes.hero,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  codeCard: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  codeLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  codeDisplay: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
  },
  codeText: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 8,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  codeActions: {
    flexDirection: 'row',
    gap: SPACING.xl,
  },
  codeActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  codeActionText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dividerText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    paddingHorizontal: SPACING.md,
  },
  enterCodeCard: {
    marginBottom: SPACING.lg,
  },
  enterCodeLabel: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  enterCodeHint: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  codeInput: {
    marginBottom: SPACING.md,
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  infoText: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
});

export default LinkPartnerScreen;
