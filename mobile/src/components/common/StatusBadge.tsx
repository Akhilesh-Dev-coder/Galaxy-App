import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Spacing, Typography, Layout } from '../../constants';

export type StatusType =
  | 'new_order'
  | 'measurements_taken'
  | 'stitching_in_progress'
  | 'ready_for_collection'
  | 'delivered'
  | 'pending_payment'
  | 'paid'
  | 'low_stock';

interface StatusBadgeProps {
  status: StatusType;
  customLabel?: string;
  style?: ViewStyle;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  customLabel,
  style,
}) => {
  const getBadgeConfig = () => {
    switch (status) {
      case 'new_order':
        return {
          label: 'New order',
          bg: Colors.champagneLight,
          text: Colors.burgundyDark,
        };
      case 'measurements_taken':
        return {
          label: 'Measurements taken',
          bg: Colors.champagneLight,
          text: Colors.burgundyDark,
        };
      case 'stitching_in_progress':
        return {
          label: 'Stitching in progress',
          bg: Colors.infoBackground,
          text: Colors.infoText,
        };
      case 'ready_for_collection':
        return {
          label: 'Ready for collection',
          bg: Colors.successBackground,
          text: Colors.successText,
        };
      case 'delivered':
        return {
          label: 'Delivered',
          bg: Colors.burgundySoft,
          text: Colors.burgundyDark,
        };
      case 'pending_payment':
        return {
          label: 'Money still to collect',
          bg: Colors.warningBackground,
          text: Colors.warningText,
        };
      case 'paid':
        return {
          label: 'Fully paid',
          bg: Colors.successBackground,
          text: Colors.successText,
        };
      case 'low_stock':
        return {
          label: 'Low stock',
          bg: Colors.errorBackground,
          text: Colors.errorText,
        };
      default:
        return {
          label: 'Status',
          bg: Colors.borderLight,
          text: Colors.textDark,
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.bg },
        style,
      ]}
    >
      <Text style={[styles.text, { color: config.text }]}>
        {customLabel || config.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: 5,
    borderRadius: Layout.borderRadiusPill,
    alignSelf: 'flex-start',
  },
  text: {
    ...Typography.captionBold,
    fontSize: 13,
  },
});
