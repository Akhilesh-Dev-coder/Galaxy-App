import React, { ReactNode } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
  Platform,
} from 'react-native';
import { Colors, Spacing, Typography, Layout } from '../../constants';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const getVariantContainerStyle = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: disabled ? Colors.border : Colors.burgundy,
          borderColor: 'transparent',
        };
      case 'secondary':
        return {
          backgroundColor: disabled ? Colors.borderLight : Colors.champagneSoft,
          borderColor: Colors.champagne,
          borderWidth: 1.5,
        };
      case 'outline':
        return {
          backgroundColor: Colors.surface,
          borderColor: disabled ? Colors.border : Colors.burgundy,
          borderWidth: 1.5,
        };
      case 'danger':
        return {
          backgroundColor: disabled ? Colors.borderLight : Colors.errorBackground,
          borderColor: Colors.error,
          borderWidth: 1,
        };
    }
  };

  const getVariantTextStyle = (): TextStyle => {
    switch (variant) {
      case 'primary':
        return {
          color: disabled ? Colors.textMuted : Colors.textWhite,
        };
      case 'secondary':
        return {
          color: disabled ? Colors.textMuted : Colors.burgundyDark,
        };
      case 'outline':
        return {
          color: disabled ? Colors.textMuted : Colors.burgundy,
        };
      case 'danger':
        return {
          color: disabled ? Colors.textMuted : Colors.errorText,
        };
    }
  };

  const getRippleColor = (): string => {
    switch (variant) {
      case 'primary':
        return 'rgba(255, 255, 255, 0.2)';
      case 'danger':
        return 'rgba(192, 55, 55, 0.15)';
      default:
        return 'rgba(112, 45, 67, 0.12)';
    }
  };

  return (
    <View style={[styles.outerContainer, style]}>
      <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        android_ripple={{
          color: getRippleColor(),
          borderless: false,
        }}
        style={({ pressed }) => [
          styles.button,
          getVariantContainerStyle(),
          Platform.OS === 'ios' && pressed && styles.pressedIos,
        ]}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
      >
        {loading ? (
          <View style={styles.contentRow}>
            <ActivityIndicator
              size="small"
              color={variant === 'primary' ? Colors.textWhite : Colors.burgundy}
              style={styles.spinner}
            />
            <Text style={[styles.title, getVariantTextStyle(), textStyle]}>
              Please wait...
            </Text>
          </View>
        ) : (
          <View style={styles.contentRow}>
            {leftIcon && <View style={styles.leftIconWrapper}>{leftIcon}</View>}
            <Text style={[styles.title, getVariantTextStyle(), textStyle]}>
              {title}
            </Text>
            {rightIcon && <View style={styles.rightIconWrapper}>{rightIcon}</View>}
          </View>
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    borderRadius: Layout.borderRadiusMedium,
    overflow: 'hidden',
  },
  button: {
    minHeight: Layout.buttonHeight,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  pressedIos: {
    opacity: 0.82,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.buttonText,
  },
  leftIconWrapper: {
    marginRight: Spacing.sm,
  },
  rightIconWrapper: {
    marginLeft: Spacing.sm,
  },
  spinner: {
    marginRight: Spacing.sm,
  },
});
