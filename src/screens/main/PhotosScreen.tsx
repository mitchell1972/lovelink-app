import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Card, Avatar, Button } from '../../components';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../config/constants';
import { useAuthStore } from '../../stores/authStore';

const { width } = Dimensions.get('window');
const PHOTO_SIZE = (width - SPACING.lg * 2 - SPACING.sm) / 2;

interface Photo {
  id: string;
  uri: string;
  userId: string;
  userName: string;
  caption?: string;
  createdAt: Date;
}

export const PhotosScreen: React.FC = () => {
  const { user, partner } = useAuthStore();
  const [photos, setPhotos] = useState<Photo[]>([
    // Demo photos
    {
      id: '1',
      uri: 'https://picsum.photos/400/400?random=1',
      userId: 'partner',
      userName: partner?.displayName || 'Partner',
      caption: 'Missing you today 💕',
      createdAt: new Date(Date.now() - 3600000),
    },
    {
      id: '2',
      uri: 'https://picsum.photos/400/400?random=2',
      userId: 'user',
      userName: user?.displayName || 'You',
      caption: 'Morning coffee ☕',
      createdAt: new Date(Date.now() - 7200000),
    },
  ]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const pickImage = async (useCamera: boolean) => {
    const permissionResult = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        'Permission Required',
        `Please allow access to your ${useCamera ? 'camera' : 'photo library'} to share photos.`
      );
      return;
    }

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

    if (!result.canceled && result.assets[0]) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      const newPhoto: Photo = {
        id: Date.now().toString(),
        uri: result.assets[0].uri,
        userId: 'user',
        userName: user?.displayName || 'You',
        createdAt: new Date(),
      };

      setPhotos([newPhoto, ...photos]);
      
      // Simulate partner seeing and reacting
      setTimeout(() => {
        Alert.alert('💕', `${partner?.displayName || 'Your partner'} loved your photo!`);
      }, 3000);
    }
  };

  const showPhotoOptions = () => {
    Alert.alert(
      'Share a Moment',
      'How would you like to add a photo?',
      [
        { text: 'Take Photo', onPress: () => pickImage(true) },
        { text: 'Choose from Library', onPress: () => pickImage(false) },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const formatTime = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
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
            <Text style={styles.title}>Photo Moments</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={showPhotoOptions}
            >
              <Ionicons name="add" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Quick Add Section */}
          <Card variant="gradient" padding="medium" style={styles.quickAddCard}>
            <Text style={styles.quickAddTitle}>Share a moment with {partner?.displayName || 'your partner'}</Text>
            <View style={styles.quickAddButtons}>
              <TouchableOpacity
                style={styles.quickAddButton}
                onPress={() => pickImage(true)}
              >
                <View style={styles.quickAddIcon}>
                  <Ionicons name="camera" size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.quickAddText}>Camera</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.quickAddButton}
                onPress={() => pickImage(false)}
              >
                <View style={styles.quickAddIcon}>
                  <Ionicons name="images" size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.quickAddText}>Gallery</Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* Photos Grid */}
          <Text style={styles.sectionTitle}>Recent Moments</Text>
          
          {photos.length === 0 ? (
            <Card variant="gradient" padding="large" style={styles.emptyCard}>
              <Ionicons name="heart-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>No photos yet</Text>
              <Text style={styles.emptyText}>
                Start sharing moments with your partner
              </Text>
              <Button
                title="Add First Photo"
                onPress={showPhotoOptions}
                style={styles.emptyButton}
              />
            </Card>
          ) : (
            <View style={styles.photosGrid}>
              {photos.map((photo) => (
                <TouchableOpacity
                  key={photo.id}
                  style={styles.photoCard}
                  onPress={() => setSelectedPhoto(photo)}
                  activeOpacity={0.9}
                >
                  <Image
                    source={{ uri: photo.uri }}
                    style={styles.photoImage}
                  />
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={styles.photoOverlay}
                  >
                    <View style={styles.photoInfo}>
                      <Avatar
                        name={photo.userName}
                        size="small"
                        style={styles.photoAvatar}
                      />
                      <View style={styles.photoMeta}>
                        <Text style={styles.photoUser} numberOfLines={1}>
                          {photo.userId === 'user' ? 'You' : photo.userName}
                        </Text>
                        <Text style={styles.photoTime}>{formatTime(photo.createdAt)}</Text>
                      </View>
                    </View>
                    {photo.caption && (
                      <Text style={styles.photoCaption} numberOfLines={2}>
                        {photo.caption}
                      </Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Tip */}
          <View style={styles.tipContainer}>
            <Ionicons name="sparkles" size={18} color={COLORS.accent} />
            <Text style={styles.tipText}>
              Photos are shared privately with your partner only
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Photo Detail Modal would go here */}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickAddCard: {
    marginBottom: SPACING.lg,
  },
  quickAddTitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  quickAddButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.xl,
  },
  quickAddButton: {
    alignItems: 'center',
  },
  quickAddIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: 'rgba(233, 69, 96, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  quickAddText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  emptyCard: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  emptyButton: {
    minWidth: 160,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  photoCard: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.sm,
    paddingTop: SPACING.xl,
  },
  photoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  photoAvatar: {
    marginRight: SPACING.xs,
  },
  photoMeta: {
    flex: 1,
  },
  photoUser: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  photoTime: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  photoCaption: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: 'rgba(248, 181, 0, 0.1)',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  tipText: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    color: COLORS.accent,
  },
});

export default PhotosScreen;
