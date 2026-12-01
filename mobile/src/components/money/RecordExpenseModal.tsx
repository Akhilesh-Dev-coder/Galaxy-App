import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRecordExpense } from '../../hooks/useMoney';
import { AppInput } from '../common/AppInput';
import { AppButton } from '../common/AppButton';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface RecordExpenseModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type ExpenseCategory = 'materials' | 'repairs' | 'utilities' | 'refreshments' | 'wages' | 'other';

interface CategoryOption {
  key: ExpenseCategory;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const CATEGORIES: CategoryOption[] = [
  { key: 'materials', label: 'Threads & Linings', icon: 'color-filter-outline' },
  { key: 'refreshments', label: 'Tea & Snacks', icon: 'cafe-outline' },
  { key: 'repairs', label: 'Machine Repairs', icon: 'construct-outline' },
  { key: 'wages', label: 'Tailor Wages', icon: 'people-outline' },
  { key: 'utilities', label: 'Electricity & Rent', icon: 'flash-outline' },
  { key: 'other', label: 'Miscellaneous', icon: 'receipt-outline' },
];

export const RecordExpenseModal: React.FC<RecordExpenseModalProps> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>('materials');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi'>('cash');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recordExpenseMutation = useRecordExpense();

  const resetForm = () => {
    setAmount('');
    setSelectedCategory('materials');
    setPaymentMethod('cash');
    setNotes('');
    setError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSave = async () => {
    setError(null);

    const parsedAmount = parseFloat(amount.trim());
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid expense amount in ₹.');
      return;
    }

    const categoryObj = CATEGORIES.find((c) => c.key === selectedCategory);
    const categoryLabel = categoryObj?.label || 'Other Expense';

    try {
      await recordExpenseMutation.mutateAsync({
        category: selectedCategory,
        categoryLabel,
        amount: parsedAmount,
        paymentMethod,
        notes: notes.trim() || undefined,
      });

      resetForm();
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to record expense. Please try again.');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <Pressable style={styles.backdrop} onPress={handleClose} />

        <View style={styles.sheetContainer}>
          {/* Header Bar */}
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.sheetTitle}>Record Shop Expense</Text>
              <Text style={styles.sheetSubtitle}>
                Track daily tailoring supplies, tea, and maintenance
              </Text>
            </View>
            <Pressable
              onPress={handleClose}
              android_ripple={{ color: 'rgba(112, 45, 67, 0.1)', borderless: true, radius: 20 }}
              style={styles.closeBtn}
              hitSlop={10}
            >
              <Ionicons name="close" size={24} color={Colors.textDark} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* Error Banner */}
            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Amount Input */}
            <AppInput
              label="Expense Amount (₹) *"
              placeholder="e.g. 250"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              isCurrency
              autoFocus
            />

            {/* Category Selection */}
            <Text style={styles.inputSectionLabel}>Select Category</Text>
            <View style={styles.categoriesGrid}>
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.key;
                return (
                  <Pressable
                    key={cat.key}
                    onPress={() => setSelectedCategory(cat.key)}
                    style={[
                      styles.categoryCard,
                      isSelected && styles.categoryCardSelected,
                    ]}
                  >
                    <Ionicons
                      name={cat.icon}
                      size={20}
                      color={isSelected ? Colors.burgundy : Colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.categoryLabel,
                        isSelected && styles.categoryLabelSelected,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Payment Mode Selector */}
            <Text style={styles.inputSectionLabel}>Paid Via</Text>
            <View style={styles.paymentMethodRow}>
              <Pressable
                onPress={() => setPaymentMethod('cash')}
                style={[
                  styles.paymentOption,
                  paymentMethod === 'cash' && styles.paymentOptionSelected,
                ]}
              >
                <Ionicons
                  name="cash-outline"
                  size={18}
                  color={paymentMethod === 'cash' ? Colors.burgundy : Colors.textMuted}
                />
                <Text
                  style={[
                    styles.paymentOptionText,
                    paymentMethod === 'cash' && styles.paymentOptionTextSelected,
                  ]}
                >
                  Cash in Hand
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setPaymentMethod('upi')}
                style={[
                  styles.paymentOption,
                  paymentMethod === 'upi' && styles.paymentOptionSelected,
                ]}
              >
                <Ionicons
                  name="qr-code-outline"
                  size={18}
                  color={paymentMethod === 'upi' ? Colors.burgundy : Colors.textMuted}
                />
                <Text
                  style={[
                    styles.paymentOptionText,
                    paymentMethod === 'upi' && styles.paymentOptionTextSelected,
                  ]}
                >
                  UPI / GPay / PhonePe
                </Text>
              </Pressable>
            </View>

            {/* Note / Remarks */}
            <AppInput
              label="Notes or Bill Details (Optional)"
              placeholder="e.g. 5 spools golden zari thread, machine oil"
              value={notes}
              onChangeText={setNotes}
              containerStyle={{ marginTop: Spacing.sm }}
            />

            {/* Action Buttons */}
            <View style={styles.actionsContainer}>
              <AppButton
                title="Save Expense"
                onPress={handleSave}
                loading={recordExpenseMutation.isPending}
                variant="primary"
                style={styles.saveBtn}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(40, 30, 35, 0.45)',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheetContainer: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
    paddingBottom: Platform.OS === 'ios' ? 34 : Spacing.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  sheetTitle: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 19,
    fontWeight: '700',
  },
  sheetSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 20,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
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
  inputSectionLabel: {
    ...Typography.bodyRegular,
    color: Colors.textDark,
    fontWeight: '600',
    fontSize: 14,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  categoryCardSelected: {
    backgroundColor: Colors.burgundySoft,
    borderColor: Colors.burgundy,
  },
  categoryLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  categoryLabelSelected: {
    color: Colors.burgundy,
    fontWeight: '700',
  },
  paymentMethodRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: Spacing.sm,
  },
  paymentOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  paymentOptionSelected: {
    backgroundColor: Colors.burgundySoft,
    borderColor: Colors.burgundy,
  },
  paymentOptionText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  paymentOptionTextSelected: {
    color: Colors.burgundy,
    fontWeight: '700',
  },
  actionsContainer: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  saveBtn: {
    width: '100%',
  },
});
