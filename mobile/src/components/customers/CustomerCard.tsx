import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Linking,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomerData } from '../../api/customer.api';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface CustomerCardProps {
  customer: CustomerData;
  onPress: () => void;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  customer,
  onPress,
}) => {
  const handleCall = (e: any) => {
    e.stopPropagation?.();
    if (customer.phone) {
      Linking.openURL(`tel:${customer.phone}`);
    }
  };

  const hasMeasurements =
    (customer.measurements?.blouse && Object.keys(customer.measurements.blouse).length > 0) ||
    (customer.measurements?.churidar && Object.keys(customer.measurements.churidar).length > 0);

  return (
    <View style={[styles.cardWrapper, Layout.cardShadow]}>
      <Pressable
        onPress={onPress}
        android_ripple={{ color: 'rgba(112, 45, 67, 0.08)' }}
        style={styles.cardContent}
      >
        <View style={styles.topRow}>
          <View style={styles.leftInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLetter}>
                {customer.name.charAt(0).toUpperCase()}
              </Text>
            </View>

            <View style={styles.namePhoneWrapper}>
              <Text style={styles.nameText}>{customer.name}</Text>
              <Text style={styles.phoneText}>+91 {customer.phone}</Text>
            </View>
          </View>

          {/* Quick Call Button */}
          <Pressable
            onPress={handleCall}
            android_ripple={{ color: 'rgba(43, 122, 83, 0.2)', borderless: true, radius: 22 }}
            style={styles.callButton}
            hitSlop={8}
            accessibilityLabel={`Call ${customer.name}`}
          >
            <Ionicons name="call" size={18} color={Colors.success} />
          </Pressable>
        </View>

        <View style={styles.divider} />

        {/* Bottom Badges */}
        <View style={styles.bottomRow}>
          <View style={styles.badgeGroup}>
            <View style={styles.orderBadge}>
              <Ionicons name="bag-handle-outline" size={13} color={Colors.textMuted} />
              <Text style={styles.orderBadgeText}>
                {customer.totalOrdersCount} {customer.totalOrdersCount === 1 ? 'order' : 'orders'}
              </Text>
            </View>

            {hasMeasurements && (
              <View style={styles.measurementBadge}>
                <Ionicons name="cut-outline" size={13} color={Colors.burgundy} />
                <Text style={styles.measurementBadgeText}>Size Saved</Text>
              </View>
            )}
          </View>

          {/* Pending Balance Tag */}
          {customer.pendingBalance > 0 ? (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>
                To collect: ₹{customer.pendingBalance}
              </Text>
            </View>
          ) : (
            <Text style={styles.allClearText}>Fully paid</Text>
          )}
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  cardContent: {
    padding: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.burgundySoft,
    borderWidth: 1.5,
    borderColor: Colors.champagne,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLetter: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
    fontSize: 18,
  },
  namePhoneWrapper: {
    flex: 1,
  },
  nameText: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 16,
  },
  phoneText: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.successBackground,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(43, 122, 83, 0.2)',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.sm + 2,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  orderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusPill,
    gap: 4,
  },
  orderBadgeText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  measurementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.burgundySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusPill,
    gap: 4,
  },
  measurementBadgeText: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 11,
  },
  pendingBadge: {
    backgroundColor: Colors.warningBackground,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: 'rgba(183, 121, 31, 0.3)',
  },
  pendingBadgeText: {
    ...Typography.captionBold,
    color: Colors.warningText,
    fontSize: 12,
  },
  allClearText: {
    ...Typography.caption,
    color: Colors.success,
    fontWeight: '600',
    fontSize: 12,
  },
});
