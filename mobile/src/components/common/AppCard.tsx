import React, { ReactNode } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Colors, Spacing, Layout } from '../../constants';

interface AppCardProps {
  children: ReactNode;
  onPress?: () => void;
  variant?: 'default' | 'highlight' | 'burgundySoft';
  style?: ViewStyle;
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  onPress,
  variant = 'default',
  style,
}) => {
  const getBackgroundColor = (): string => {
    switch (variant) {
      case 'highlight':
        return Colors.champagneLight;
      case 'burgundySoft':
        return Colors.burgundySoft;
      default:
        return Colors.white;
    }
  };

  const cardStyle: ViewStyle = {
    backgroundColor: getBackgroundColor(),
    borderColor: variant === 'highlight' ? Colors.champagne : Colors.borderLight,
  };

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        style={[styles.card, Layout.cardShadow, cardStyle, style]}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.card, Layout.cardShadow, cardStyle, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: Spacing.md,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
});
