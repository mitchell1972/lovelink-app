import React from 'react';
import { View, Image, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, BORDER_RADIUS } from '../config/constants';
import { getInitials } from '../utils/helpers';

interface AvatarProps {
  source?: string;
  name?: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  style?: ViewStyle;
  showBorder?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  source,
  name,
  size = 'medium',
  style,
  showBorder = false,
}) => {
  const getSize = (): number => {
    switch (size) {
      case 'small':
        return 32;
      case 'large':
        return 64;
      case 'xlarge':
        return 96;
      default:
        return 48;
    }
  };
  
  const getFontSize = (): number => {
    switch (size) {
      case 'small':
        return FONTS.sizes.xs;
      case 'large':
        return FONTS.sizes.xl;
      case 'xlarge':
        return FONTS.sizes.hero;
      default:
        return FONTS.sizes.md;
    }
  };
  
  const dimensions = getSize();
  
  if (source) {
    return (
      <View
        style={[
          styles.container,
          {
            width: dimensions,
            height: dimensions,
            borderRadius: dimensions / 2,
          },
          showBorder && styles.border,
          style,
        ]}
      >
        <Image
          source={{ uri: source }}
          style={[
            styles.image,
            {
              width: dimensions,
              height: dimensions,
              borderRadius: dimensions / 2,
            },
          ]}
        />
      </View>
    );
  }
  
  const initials = getInitials(name || '');
  
  return (
    <LinearGradient
      colors={[COLORS.primary, COLORS.primaryDark]}
      style={[
        styles.container,
        styles.placeholder,
        {
          width: dimensions,
          height: dimensions,
          borderRadius: dimensions / 2,
        },
        showBorder && styles.border,
        style,
      ]}
    >
      <Text style={[styles.initials, { fontSize: getFontSize() }]}>
        {initials}
      </Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    resizeMode: 'cover',
  },
  placeholder: {
    backgroundColor: COLORS.primary,
  },
  initials: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  border: {
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
});

export default Avatar;
