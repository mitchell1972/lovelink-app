import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Card, Avatar, Button } from '../../components';
import { COLORS, FONTS, SPACING, BORDER_RADIUS, PREMIUM_PRICE } from '../../config/constants';
import { useAuthStore } from '../../stores/authStore';

interface SettingItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  showArrow?: boolean;
  danger?: boolean;
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  rightElement,
  showArrow = true,
  danger = false,
}) => (
  <TouchableOpacity
    style={styles.settingItem}
    onPress={onPress}
    disabled={!onPress}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
      <Ionicons
        name={icon}
        size={20}
        color={danger ? COLORS.error : COLORS.primary}
      />
    </View>
    <View style={styles.settingContent}>
      <Text style={[styles.settingTitle, danger && styles.settingTitleDanger]}>
        {title}
      </Text>
      {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
    </View>
    {rightElement}
    {showArrow && onPress && (
      <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
    )}
  </TouchableOpacity>
);

export const ProfileScreen: React.FC = () => {
  const { user, partner, signOut, isPaired } = useAuthStore();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [dailyReminder, setDailyReminder] = useState(true);

  const handleSignOut = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: signOut,
        },
      ]
    );
  };

  const handleUpgradePremium = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      '✨ Upgrade to Premium',
      `Unlock all prompts, date ideas, and features for just £${PREMIUM_PRICE.monthly}/month or £${PREMIUM_PRICE.yearly}/year.`,
      [
        { text: 'Maybe Later', style: 'cancel' },
        {
          text: 'Subscribe',
          onPress: () => {
            // In production, this would open the subscription flow
            Alert.alert('Coming Soon', 'Premium subscriptions will be available soon!');
          },
        },
      ]
    );
  };

  const handleEditProfile = () => {
    Alert.alert('Edit Profile', 'Profile editing coming soon!');
  };

  const handleSharePartnerCode = () => {
    Alert.alert(
      'Your Partner Code',
      `Share this code with your partner: ${user?.partnerCode}`,
      [{ text: 'OK' }]
    );
  };

  const handleUnlinkPartner = () => {
    Alert.alert(
      'Unlink Partner',
      'Are you sure you want to unlink from your partner? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unlink',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Coming Soon', 'This feature is coming soon.');
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action is permanent and cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Coming Soon', 'Account deletion will be available soon.');
          },
        },
      ]
    );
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
            <Text style={styles.title}>Profile</Text>
          </View>

          {/* Profile Card */}
          <Card variant="elevated" padding="large" style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <Avatar
                name={user?.displayName}
                size="xlarge"
                style={styles.avatar}
              />
              <TouchableOpacity
                style={styles.editAvatarButton}
                onPress={handleEditProfile}
              >
                <Ionicons name="camera" size={16} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.userName}>{user?.displayName || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>

            {user?.isPremium ? (
              <View style={styles.premiumBadge}>
                <Ionicons name="star" size={14} color="#FFD700" />
                <Text style={styles.premiumBadgeText}>Premium Member</Text>
              </View>
            ) : (
              <Button
                title="✨ Upgrade to Premium"
                onPress={handleUpgradePremium}
                variant="outline"
                size="small"
                style={styles.upgradeButton}
              />
            )}
          </Card>

          {/* Partner Section */}
          <Card variant="gradient" padding="medium" style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Relationship</Text>

            {isPaired && partner ? (
              <View style={styles.partnerInfo}>
                <Avatar name={partner.displayName} size="medium" />
                <View style={styles.partnerDetails}>
                  <Text style={styles.partnerName}>{partner.displayName}</Text>
                  <Text style={styles.partnerStatus}>💕 Connected</Text>
                </View>
              </View>
            ) : (
              <SettingItem
                icon="link"
                title="Link Partner"
                subtitle="Connect with your significant other"
                onPress={handleSharePartnerCode}
              />
            )}

            <SettingItem
              icon="qr-code"
              title="Your Partner Code"
              subtitle={user?.partnerCode || '------'}
              onPress={handleSharePartnerCode}
            />

            {isPaired && (
              <SettingItem
                icon="unlink"
                title="Unlink Partner"
                onPress={handleUnlinkPartner}
                danger
              />
            )}
          </Card>

          {/* Notifications Section */}
          <Card variant="gradient" padding="medium" style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Notifications</Text>

            <SettingItem
              icon="notifications"
              title="Push Notifications"
              subtitle="Get notified when your partner responds"
              showArrow={false}
              rightElement={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: COLORS.surface, true: COLORS.primary }}
                  thumbColor={COLORS.textPrimary}
                />
              }
            />

            <SettingItem
              icon="alarm"
              title="Daily Reminder"
              subtitle="Reminder to answer today's prompt"
              showArrow={false}
              rightElement={
                <Switch
                  value={dailyReminder}
                  onValueChange={setDailyReminder}
                  trackColor={{ false: COLORS.surface, true: COLORS.primary }}
                  thumbColor={COLORS.textPrimary}
                />
              }
            />
          </Card>

          {/* Account Section */}
          <Card variant="gradient" padding="medium" style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Account</Text>

            <SettingItem
              icon="person"
              title="Edit Profile"
              onPress={handleEditProfile}
            />

            <SettingItem
              icon="lock-closed"
              title="Change Password"
              onPress={() => Alert.alert('Coming Soon', 'This feature is coming soon.')}
            />

            <SettingItem
              icon="shield-checkmark"
              title="Privacy Policy"
              onPress={() => Alert.alert('Privacy Policy', 'View at lovelink.app/privacy')}
            />

            <SettingItem
              icon="document-text"
              title="Terms of Service"
              onPress={() => Alert.alert('Terms of Service', 'View at lovelink.app/terms')}
            />

            <SettingItem
              icon="help-circle"
              title="Help & Support"
              onPress={() => Alert.alert('Help', 'Contact us at support@lovelink.app')}
            />
          </Card>

          {/* Danger Zone */}
          <Card variant="gradient" padding="medium" style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: COLORS.error }]}>
              Danger Zone
            </Text>

            <SettingItem
              icon="log-out"
              title="Sign Out"
              onPress={handleSignOut}
              danger
            />

            <SettingItem
              icon="trash"
              title="Delete Account"
              subtitle="Permanently delete your account and data"
              onPress={handleDeleteAccount}
              danger
            />
          </Card>

          {/* App Info */}
          <View style={styles.appInfo}>
            <Text style={styles.appName}>LoveLink</Text>
            <Text style={styles.appVersion}>Version 1.0.0</Text>
            <Text style={styles.appCopyright}>Made with 💕 for couples</Text>
          </View>
        </ScrollView>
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
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  header: {
    paddingTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  profileCard: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  profileHeader: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  avatar: {},
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
  userName: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  userEmail: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  premiumBadgeText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: '#FFD700',
  },
  upgradeButton: {
    marginTop: SPACING.xs,
  },
  sectionCard: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.md,
  },
  partnerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  partnerDetails: {
    marginLeft: SPACING.md,
  },
  partnerName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  partnerStatus: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.success,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(233, 69, 96, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  settingIconDanger: {
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  settingTitleDanger: {
    color: COLORS.error,
  },
  settingSubtitle: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  appName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  appVersion: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
  },
  appCopyright: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
  },
});

export default ProfileScreen;
