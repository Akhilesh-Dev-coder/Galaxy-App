import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StitchingOrderData } from '../../api/stitching.api';
import { useRecordOrderPayment } from '../../hooks/useStitching';
import { AppInput } from '../common/AppInput';
import { AppButton } from '../common/AppButton';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface CollectPaymentModalProps {
  order: StitchingOrderData | null;
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CollectPaymentModal: React.FC<CollectPaymentModalProps> = ({
  order,
  visible,
  onClose,
  onSuccess,
}) => {
  const [amount, setAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'card'>('cash');
  const [markDelivered, setMarkDelivered] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const paymentMutation = useRecordOrderPayment();

  useEffect(() => {
    if (order) {
      setAmount(order.pendingBalance.toString());
      setError(null);
      setMarkDelivered(true);
    }
  }, [order]);

  if (!order) return null;

  const handleConfirm = async () => {
    setError(null);
    const numAmount = parseFloat(amount);

    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid payment amount.');
      return;
    }

    if (numAmount > order.pendingBalance) {
      setError(`Amount cannot be more than the remaining balance (₹${order.pendingBalance}).`);
      return;
    }

    try {
      await paymentMutation.mutateAsync({
        id: order._id,
        data: {
          amount: numAmount,
          paymentMethod,
          markDelivered,
          notes: 'Balance payment collected',
        },
      });

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to record payment. Please try again.');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <View style={[styles.dialogCard, Layout.floatingShadow]}>
            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Collect Remaining Payment</Text>
                <Text style={styles.subtitle}>
                  {order.customerName} • {order.orderNumber}
                </Text>
              </View>

              <Pressable
                onPress={onClose}
                android_ripple={{ color: 'rgba(112, 45, 67, 0.1)', borderless: true, radius: 20 }}
                style={styles.closeBtn}
                hitSlop={8}
              >
                <Ionicons name="close" size={22} color={Colors.textDark} />
              </Pressable>
            </View>

            {/* Error Banner */}
            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Balance Due Notice */}
            <View style={styles.balanceDueCard}>
              <Text style={styles.balanceDueLabel}>Money still to collect</Text>
              <Text style={styles.balanceDueAmount}>₹{order.pendingBalance}</Text>
            </View>

            {/* Amount Input */}
            <AppInput
              label="Amount Received (₹)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              isCurrency
              helperText="Pre-filled with total remaining balance"
            />

            {/* Payment Method Selector */}
            <Text style={styles.fieldLabel}>Payment Mode</Text>
            <View style={styles.methodRow}>
              <Pressable
                onPress={() => setPaymentMethod('cash')}
                style={[
                  styles.methodBtn,
                  paymentMethod === 'cash' && styles.methodBtnActive,
                ]}
              >
                <Ionicons
                  name="cash-outline"
                  size={18}
                  color={paymentMethod === 'cash' ? Colors.burgundyDark : Colors.textMuted}
                />
                <Text
                  style={[
                    styles.methodText,
                    paymentMethod === 'cash' && styles.methodTextActive,
                  ]}
                >
                  Cash
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setPaymentMethod('upi')}
                style={[
                  styles.methodBtn,
                  paymentMethod === 'upi' && styles.methodBtnActive,
                ]}
              >
                <Ionicons
                  name="phone-portrait-outline"
                  size={18}
                  color={paymentMethod === 'upi' ? Colors.burgundyDark : Colors.textMuted}
                />
                <Text
                  style={[
                    styles.methodText,
                    paymentMethod === 'upi' && styles.methodTextActive,
                  ]}
                >
                  UPI (GPay/PhonePe)
                </Text>
              </Pressable>
            </View>

            {/* Mark as Delivered Checkbox */}
            <Pressable
              onPress={() => setMarkDelivered(!markDelivered)}
              style={styles.deliveredToggleRow}
            >
              <View style={[styles.checkbox, markDelivered && styles.checkboxActive]}>
                {markDelivered && <Ionicons name="checkmark" size={16} color={Colors.textWhite} />}
              </View>
              <Text style={styles.deliveredToggleText}>
                Hand over clothes and mark as Delivered
              </Text>
            </Pressable>

            {/* Actions */}
            <AppButton
              title="Confirm Payment Received"
              onPress={handleConfirm}
              loading={paymentMutation.isPending}
              variant="primary"
              style={styles.confirmBtn}
            />
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(40, 30, 35, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  keyboardContainer: {
    width: '100%',
    maxWidth: 420,
  },
  dialogCard: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 18,
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.errorBackground,
    padding: Spacing.md,
    borderRadius: Layout.borderRadiusMedium,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  errorText: {
    ...Typography.captionBold,
    color: Colors.errorText,
    flex: 1,
  },
  balanceDueCard: {
    backgroundColor: Colors.warningBackground,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(183, 121, 31, 0.3)',
    marginBottom: Spacing.md,
  },
  balanceDueLabel: {
    ...Typography.captionBold,
    color: Colors.warningText,
    fontSize: 12,
  },
  balanceDueAmount: {
    ...Typography.headerLarge,
    color: Colors.warningText,
    fontSize: 28,
    marginTop: 2,
  },
  fieldLabel: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 14,
    marginBottom: Spacing.xs,
  },
  methodRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  methodBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    gap: 6,
  },
  methodBtnActive: {
    backgroundColor: Colors.champagneSoft,
    borderColor: Colors.champagneDark,
  },
  methodText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontWeight: '600',
    fontSize: 13,
  },
  methodTextActive: {
    color: Colors.burgundyDark,
    fontWeight: '700',
  },
  deliveredToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.borderDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    backgroundColor: Colors.burgundy,
    borderColor: Colors.burgundy,
  },
  deliveredToggleText: {
    ...Typography.bodyRegular,
    color: Colors.textDark,
    fontSize: 14,
    flex: 1,
  },
  confirmBtn: {
    width: '100%',
  },
});
