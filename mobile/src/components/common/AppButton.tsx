import React, { ReactNode } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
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
          backgroundColor: disabled ? Colors.borderLight : Colors.champagneLight,
          borderColor: Colors.champagne,
          borderWidth: 1.5,
        };
      case 'outline':
        return {
          backgroundColor: Colors.white,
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
          color: disabled ? Colors.textMuted : Colors.white,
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

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.button, getVariantContainerStyle(), style]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
    >
      {loading ? (
        <View style={styles.contentRow}>
          <ActivityIndicator
            size="small"
            color={variant === 'primary' ? Colors.white : Colors.burgundy}
            style={styles.spinner}
          />
          <Text style={[styles.title, getVariantTextStyle(), textStyle]}>Please wait...</Text>
        </View>
      ) : (
        <View style={styles.contentRow}>
          {leftIcon && <View style={styles.leftIconWrapper}>{leftIcon}</View>}
          <Text style={[styles.title, getVariantTextStyle(), textStyle]}>{title}</Text>
          {rightIcon && <View style={styles.rightIconWrapper}>{rightIcon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: Layout.buttonHeight,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Layout.borderRadiusMedium,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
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
