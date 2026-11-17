import React, { ReactNode } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  ViewStyle,
  Platform,
} from 'react-native';
import { Colors, Spacing, Layout } from '../../constants';

interface AppCardProps {
  children: ReactNode;
  onPress?: () => void;
  variant?: 'default' | 'highlight' | 'burgundy' | 'muted';
  floating?: boolean;
  style?: ViewStyle;
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  onPress,
  variant = 'default',
  floating = false,
  style,
}) => {
  const getBackgroundColor = (): string => {
    switch (variant) {
      case 'highlight':
        return Colors.champagneLight;
      case 'burgundy':
        return Colors.burgundy;
      case 'muted':
        return Colors.surfaceMuted;
      default:
        return Colors.surface;
    }
  };

  const getBorderColor = (): string => {
    switch (variant) {
      case 'highlight':
        return Colors.champagne;
      case 'burgundy':
        return Colors.burgundyDark;
      default:
        return Colors.borderLight;
    }
  };

  const shadowStyle = floating ? Layout.floatingShadow : Layout.cardShadow;

  const cardStyle: ViewStyle = {
    backgroundColor: getBackgroundColor(),
    borderColor: getBorderColor(),
  };

  if (onPress) {
    return (
      <View style={[styles.outerContainer, shadowStyle, cardStyle, style]}>
        <Pressable
          onPress={onPress}
          android_ripple={{
            color: variant === 'burgundy' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(112, 45, 67, 0.08)',
          }}
          style={({ pressed }) => [
            styles.innerCard,
            Platform.OS === 'ios' && pressed && styles.pressedIos,
          ]}
        >
          {children}
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.outerContainer, styles.innerCard, shadowStyle, cardStyle, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  innerCard: {
    padding: Spacing.lg,
  },
  pressedIos: {
    opacity: 0.9,
  },
});
