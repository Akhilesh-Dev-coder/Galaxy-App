import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StitchingOrderData, OrderStatus } from '../../api/stitching.api';
import { StatusBadge } from '../common/StatusBadge';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface StitchingOrderCardProps {
  order: StitchingOrderData;
  onUpdateStatus?: (order: StitchingOrderData, newStatus: OrderStatus) => void;
  onCollectPayment?: (order: StitchingOrderData) => void;
  onReschedule?: (order: StitchingOrderData) => void;
  onPress?: () => void;
}

export const StitchingOrderCard: React.FC<StitchingOrderCardProps> = ({
  order,
  onUpdateStatus,
  onCollectPayment,
  onReschedule,
  onPress,
}) => {
  const handleCall = (e: any) => {
    e.stopPropagation?.();
    if (order.customerPhone) {
      Linking.openURL(`tel:${order.customerPhone}`);
    }
  };

  // Format delivery date & calculate days remaining
  const deliveryDate = new Date(order.expectedDeliveryDate);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const deliveryMidnight = new Date(deliveryDate);
  deliveryMidnight.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil(
    (deliveryMidnight.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  const isOverdue = diffDays < 0 && order.status !== 'delivered';
  const isDueToday = diffDays === 0 && order.status !== 'delivered';

  const formattedDeliveryDate = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(deliveryDate);

  const renderDeliveryBadge = () => {
    if (order.status === 'delivered') {
      return (
        <View style={styles.deliveredBadge}>
          <Ionicons name="checkmark-done" size={13} color={Colors.burgundy} />
          <Text style={styles.deliveredBadgeText}>Delivered</Text>
        </View>
      );
    }

    const handleReschedulePress = (e: any) => {
      e.stopPropagation?.();
      onReschedule?.(order);
    };

    if (isOverdue) {
      return (
        <Pressable
          onPress={handleReschedulePress}
          android_ripple={{ color: 'rgba(192, 55, 55, 0.15)', borderless: true }}
          style={styles.overdueBadge}
          hitSlop={6}
        >
          <Ionicons name="alert-circle" size={13} color={Colors.error} />
          <Text style={styles.overdueBadgeText}>
            Overdue ({Math.abs(diffDays)}d ago)
          </Text>
          <Ionicons name="create-outline" size={12} color={Colors.error} />
        </Pressable>
      );
    }

    if (isDueToday) {
      return (
        <Pressable
          onPress={handleReschedulePress}
          android_ripple={{ color: 'rgba(183, 121, 31, 0.15)', borderless: true }}
          style={styles.dueTodayBadge}
          hitSlop={6}
        >
          <Ionicons name="time" size={13} color={Colors.warningText} />
          <Text style={styles.dueTodayBadgeText}>Due Today!</Text>
          <Ionicons name="create-outline" size={12} color={Colors.warningText} />
        </Pressable>
      );
    }

    return (
      <Pressable
        onPress={handleReschedulePress}
        android_ripple={{ color: 'rgba(112, 45, 67, 0.1)', borderless: true }}
        style={styles.standardDueBadge}
        hitSlop={6}
      >
        <Ionicons name="calendar-outline" size={13} color={Colors.textMuted} />
        <Text style={styles.standardDueBadgeText}>
          Due {formattedDeliveryDate} ({diffDays}d)
        </Text>
        <Ionicons name="create-outline" size={12} color={Colors.burgundy} style={{ marginLeft: 2 }} />
      </Pressable>
    );
  };

  return (
    <View style={[styles.cardWrapper, Layout.cardShadow]}>
      <Pressable
        onPress={onPress}
        android_ripple={{ color: 'rgba(112, 45, 67, 0.08)' }}
        style={styles.cardContent}
      >
        {/* Header: Order Number & Delivery Badge */}
        <View style={styles.topRow}>
          <View style={styles.orderNumberBadge}>
            <Text style={styles.orderNumberText}>{order.orderNumber}</Text>
          </View>
          {renderDeliveryBadge()}
        </View>

        {/* Customer & Garment Information */}
        <View style={styles.infoRow}>
          <View style={styles.leftInfo}>
            <Text style={styles.customerName}>{order.customerName}</Text>
            <Text style={styles.garmentDetails}>
              {order.garmentLabel} • {order.quantity} {order.quantity === 1 ? 'piece' : 'pieces'}
            </Text>
            {order.fabricDetails ? (
              <Text style={styles.fabricText} numberOfLines={1}>
                Fabric: {order.fabricDetails}
              </Text>
            ) : null}
          </View>

          {/* Quick Call Button */}
          <Pressable
            onPress={handleCall}
            android_ripple={{ color: 'rgba(43, 122, 83, 0.2)', borderless: true, radius: 20 }}
            style={styles.callButton}
            hitSlop={8}
            accessibilityLabel={`Call ${order.customerName}`}
          >
            <Ionicons name="call" size={17} color={Colors.success} />
          </Pressable>
        </View>

        <View style={styles.divider} />

        {/* Financial & Status Summary */}
        <View style={styles.financialRow}>
          <View>
            <Text style={styles.totalLabel}>
              Total: <Text style={styles.totalValue}>₹{order.stitchingCharge}</Text>
            </Text>
            {order.advancePaid > 0 && order.pendingBalance > 0 && (
              <Text style={styles.advanceSubtext}>Advance: ₹{order.advancePaid}</Text>
            )}
          </View>

          {order.pendingBalance > 0 ? (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>
                To collect: ₹{order.pendingBalance}
              </Text>
            </View>
          ) : (
            <View style={styles.paidBadge}>
              <Text style={styles.paidBadgeText}>Fully Paid</Text>
            </View>
          )}
        </View>

        {/* Quick Action Button right on Card */}
        {order.status !== 'delivered' && (
          <View style={styles.actionRow}>
            {order.status === 'ready_for_collection' ? (
              <Pressable
                onPress={() => onCollectPayment?.(order)}
                android_ripple={{ color: 'rgba(255, 255, 255, 0.2)' }}
                style={[styles.primaryActionBtn, { backgroundColor: Colors.success }]}
              >
                <Ionicons name="checkmark-done-circle" size={18} color={Colors.textWhite} />
                <Text style={styles.primaryActionText}>
                  {order.pendingBalance > 0
                    ? `Collect ₹${order.pendingBalance} & Deliver`
                    : 'Hand Over & Mark Delivered'}
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => onUpdateStatus?.(order, 'ready_for_collection')}
                android_ripple={{ color: 'rgba(112, 45, 67, 0.12)' }}
                style={[styles.primaryActionBtn, styles.readyBtnOutline]}
              >
                <Ionicons name="checkmark-circle-outline" size={18} color={Colors.burgundy} />
                <Text style={[styles.primaryActionText, { color: Colors.burgundy }]}>
                  Mark Ready for Collection
                </Text>
              </Pressable>
            )}
          </View>
        )}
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
    marginBottom: Spacing.sm,
  },
  orderNumberBadge: {
    backgroundColor: Colors.champagneSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: Colors.champagne,
  },
  orderNumberText: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 11,
  },
  deliveredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.burgundySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusPill,
    gap: 4,
  },
  deliveredBadgeText: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 11,
  },
  overdueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.errorBackground,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusPill,
    gap: 4,
  },
  overdueBadgeText: {
    ...Typography.captionBold,
    color: Colors.errorText,
    fontSize: 11,
  },
  dueTodayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningBackground,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusPill,
    gap: 4,
  },
  dueTodayBadgeText: {
    ...Typography.captionBold,
    color: Colors.warningText,
    fontSize: 11,
  },
  standardDueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusPill,
    gap: 4,
  },
  standardDueBadgeText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  leftInfo: {
    flex: 1,
  },
  customerName: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 17,
  },
  garmentDetails: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 13,
    marginTop: 2,
  },
  fabricText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  callButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.successBackground,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(43, 122, 83, 0.2)',
    marginLeft: Spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.sm,
  },
  financialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 13,
  },
  totalValue: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 15,
  },
  advanceSubtext: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 1,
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
  paidBadge: {
    backgroundColor: Colors.successBackground,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Layout.borderRadiusPill,
  },
  paidBadgeText: {
    ...Typography.captionBold,
    color: Colors.successText,
    fontSize: 12,
  },
  actionRow: {
    marginTop: Spacing.md,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusMedium,
    gap: 6,
  },
  readyBtnOutline: {
    backgroundColor: Colors.burgundySoft,
    borderWidth: 1.5,
    borderColor: Colors.burgundy,
  },
  primaryActionText: {
    ...Typography.buttonText,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textWhite,
  },
});
