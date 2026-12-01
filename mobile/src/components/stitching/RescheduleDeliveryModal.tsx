import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StitchingOrderData } from '../../api/stitching.api';
import { useRescheduleOrder } from '../../hooks/useStitching';
import { DeliveryDatePicker } from '../common/DeliveryDatePicker';
import { AppButton } from '../common/AppButton';
import { AppInput } from '../common/AppInput';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface RescheduleDeliveryModalProps {
  order: StitchingOrderData | null;
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const RescheduleDeliveryModal: React.FC<RescheduleDeliveryModalProps> = ({
  order,
  visible,
  onClose,
  onSuccess,
}) => {
  const [newDate, setNewDate] = useState<Date>(new Date());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const rescheduleMutation = useRescheduleOrder();

  useEffect(() => {
    if (visible && order) {
      setError(null);
      setNotes('');
      const currentExpected = new Date(order.expectedDeliveryDate);
      // If current expected date is already past, default to 3 days from now
      if (currentExpected.getTime() < Date.now()) {
        const d = new Date();
        d.setDate(d.getDate() + 3);
        setNewDate(d);
      } else {
        setNewDate(currentExpected);
      }
    }
  }, [visible, order]);

  if (!order) return null;

  const currentFormatted = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(order.expectedDeliveryDate));

  const handleSave = async () => {
    try {
      setError(null);
      await rescheduleMutation.mutateAsync({
        id: order._id,
        expectedDeliveryDate: newDate.toISOString(),
        notes: notes.trim() || undefined,
      });

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to update delivery date. Please try again.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Reschedule Delivery</Text>
              <Text style={styles.headerSubtitle}>
                {order.orderNumber} • {order.customerName}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              android_ripple={{ color: 'rgba(112, 45, 67, 0.1)', borderless: true, radius: 20 }}
              style={styles.closeBtn}
              hitSlop={8}
            >
              <Ionicons name="close" size={24} color={Colors.textDark} />
            </Pressable>
          </View>

          {/* Current Date Banner */}
          <View style={styles.currentDateBanner}>
            <Ionicons name="information-circle-outline" size={18} color={Colors.textMuted} />
            <Text style={styles.currentDateText}>
              Current delivery date:{' '}
              <Text style={styles.currentDateBold}>{currentFormatted}</Text>
            </Text>
          </View>

          {/* Error Banner */}
          {error && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Body */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            overScrollMode="never"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollBody}
          >
            <DeliveryDatePicker
              value={newDate}
              onChange={setNewDate}
              label="Choose New Delivery Date"
              minDate={new Date()}
            />

            <AppInput
              label="Reason or Customer Note (Optional)"
              placeholder="e.g. Customer requested 2 days later, trial on Sunday"
              value={notes}
              onChangeText={setNotes}
            />
          </ScrollView>

          {/* Sticky Actions Footer */}
          <View style={styles.footer}>
            <AppButton
              title="Cancel"
              onPress={onClose}
              variant="outline"
              style={{ flex: 1 }}
            />
            <AppButton
              title="Save New Date"
              onPress={handleSave}
              loading={rescheduleMutation.isPending}
              variant="primary"
              style={{ flex: 2 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(40, 30, 35, 0.65)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Platform.OS === 'android' ? Spacing.lg : Spacing.xl,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  headerTitle: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 19,
  },
  headerSubtitle: {
    ...Typography.caption,
    color: Colors.burgundy,
    fontWeight: '600',
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
  },
  currentDateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Layout.borderRadiusMedium,
    gap: 8,
    marginBottom: Spacing.md,
  },
  currentDateText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
  },
  currentDateBold: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.errorBackground,
    padding: Spacing.sm + 4,
    borderRadius: Layout.borderRadiusMedium,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  errorText: {
    ...Typography.captionBold,
    color: Colors.errorText,
    flex: 1,
  },
  scrollBody: {
    paddingBottom: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
});
