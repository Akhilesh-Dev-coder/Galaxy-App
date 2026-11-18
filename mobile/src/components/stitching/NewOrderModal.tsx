import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCustomers } from '../../hooks/useCustomers';
import { useCreateStitchingOrder } from '../../hooks/useStitching';
import { CustomerData } from '../../api/customer.api';
import { GarmentType } from '../../api/stitching.api';
import { AppInput, AppButton } from '../index';
import { AddCustomerModal } from '../customers/AddCustomerModal';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface NewOrderModalProps {
  visible: boolean;
  onClose: () => void;
  initialCustomer?: { id: string; name: string } | null;
  onSuccess?: () => void;
}

export const NewOrderModal: React.FC<NewOrderModalProps> = ({
  visible,
  onClose,
  initialCustomer,
  onSuccess,
}) => {
  // Ultra-simple 2-Step Flow:
  // Step 1: Order Details (Customer + Garment + Price + Delivery)
  // Step 2: Payment & Review
  const [step, setStep] = useState<1 | 2>(1);

  // Form State
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerData | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);

  const [garmentType, setGarmentType] = useState<GarmentType>('blouse');
  const [quantity, setQuantity] = useState<number>(1);
  const [stitchingCharge, setStitchingCharge] = useState<string>('450');

  const [deliveryDaysAhead, setDeliveryDaysAhead] = useState<number>(7);
  const [fabricDetails, setFabricDetails] = useState('');
  const [designNotes, setDesignNotes] = useState('');

  const [advancePayment, setAdvancePayment] = useState<string>('200');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'card'>('cash');

  const [error, setError] = useState<string | null>(null);

  const { data: customerData } = useCustomers(customerSearch);
  const createOrderMutation = useCreateStitchingOrder();

  const customersList = customerData?.customers || [];

  // Reset or initialize on open
  useEffect(() => {
    if (visible) {
      setError(null);
      setStep(1);
      if (initialCustomer) {
        setSelectedCustomer({
          _id: initialCustomer.id,
          name: initialCustomer.name,
          phone: '',
          totalOrdersCount: 0,
          totalSpent: 0,
          pendingBalance: 0,
          createdAt: '',
          updatedAt: '',
        });
      }
    }
  }, [visible, initialCustomer]);

  // Derived financial math
  const numCharge = parseFloat(stitchingCharge) || 0;
  const totalAmount = numCharge * quantity;
  const numAdvance = parseFloat(advancePayment) || 0;
  const remainingBalance = Math.max(0, totalAmount - numAdvance);

  const getCalculatedDeliveryDate = (): Date => {
    const d = new Date();
    d.setDate(d.getDate() + deliveryDaysAhead);
    return d;
  };

  const deliveryDateFormatted = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(getCalculatedDeliveryDate());

  const handleNextToPayment = () => {
    setError(null);
    if (!selectedCustomer) {
      setError('Please select a customer first.');
      return;
    }
    if (!numCharge || numCharge <= 0) {
      setError('Please enter a valid stitching charge.');
      return;
    }
    setStep(2);
  };

  const handleFinalSubmit = async () => {
    if (!selectedCustomer) {
      setError('Please select a customer.');
      setStep(1);
      return;
    }

    try {
      await createOrderMutation.mutateAsync({
        customerId: selectedCustomer._id,
        garmentType,
        quantity,
        stitchingCharge: numCharge,
        expectedDeliveryDate: getCalculatedDeliveryDate().toISOString(),
        fabricDetails: fabricDetails.trim() || undefined,
        designNotes: designNotes.trim() || undefined,
        advancePayment: numAdvance,
        paymentMethod,
      });

      // Reset
      setStep(1);
      setSelectedCustomer(null);
      setFabricDetails('');
      setDesignNotes('');
      setAdvancePayment('200');
      setError(null);

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to create order. Please try again.');
    }
  };

  const garmentOptions: Array<{ type: GarmentType; label: string; icon: any }> = [
    { type: 'blouse', label: 'Blouse', icon: 'cut' },
    { type: 'churidar', label: 'Churidar', icon: 'shirt-outline' },
    { type: 'custom_dress', label: 'Dress', icon: 'sparkles' },
    { type: 'kurti', label: 'Kurti', icon: 'color-palette-outline' },
    { type: 'alteration', label: 'Alteration', icon: 'options-outline' },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>New Stitching Order</Text>
              <Text style={styles.headerSubtitle}>
                {step === 1 ? 'Step 1: Garment & Delivery' : 'Step 2: Advance & Confirm'}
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

          {/* Progress Indicator */}
          <View style={styles.progressRow}>
            <View style={[styles.progressPill, styles.progressPillActive]} />
            <View style={[styles.progressPill, step === 2 && styles.progressPillActive]} />
          </View>

          {/* Error Banner */}
          {error && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Scrollable Content Body */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            overScrollMode="never"
            contentContainerStyle={styles.scrollBody}
          >
            {/* ================= STEP 1: ORDER DETAILS ================= */}
            {step === 1 && (
              <View>
                {/* 1. Customer Selector */}
                <Text style={styles.fieldLabel}>Customer *</Text>
                {selectedCustomer ? (
                  <View style={styles.selectedCustomerCard}>
                    <View style={styles.custAvatar}>
                      <Text style={styles.custAvatarLetter}>
                        {selectedCustomer.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.custName}>{selectedCustomer.name}</Text>
                      {selectedCustomer.phone ? (
                        <Text style={styles.custPhone}>+91 {selectedCustomer.phone}</Text>
                      ) : null}
                    </View>
                    <Pressable
                      onPress={() => setSelectedCustomer(null)}
                      style={styles.changeCustBtn}
                    >
                      <Text style={styles.changeCustText}>Change</Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={styles.customerPickerSection}>
                    <View style={styles.searchBox}>
                      <Ionicons name="search" size={18} color={Colors.textMuted} />
                      <TextInput
                        placeholder="Type customer name or phone..."
                        placeholderTextColor={Colors.textMuted}
                        value={customerSearch}
                        onChangeText={setCustomerSearch}
                        style={styles.searchInput}
                      />
                    </View>

                    <Pressable
                      onPress={() => setIsAddCustomerOpen(true)}
                      style={styles.addCustInlineBtn}
                    >
                      <Ionicons name="person-add" size={16} color={Colors.burgundy} />
                      <Text style={styles.addCustInlineText}>+ Add New Customer</Text>
                    </Pressable>

                    <View style={styles.customerListDropdown}>
                      {customersList.slice(0, 4).map((c) => (
                        <Pressable
                          key={c._id}
                          onPress={() => setSelectedCustomer(c)}
                          style={styles.custOptionRow}
                        >
                          <Text style={styles.custOptionName}>{c.name}</Text>
                          <Text style={styles.custOptionPhone}>+91 {c.phone}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}

                {/* 2. Garment Selection */}
                <Text style={styles.fieldLabel}>Garment Type</Text>
                <View style={styles.garmentGrid}>
                  {garmentOptions.map((opt) => (
                    <Pressable
                      key={opt.type}
                      onPress={() => setGarmentType(opt.type)}
                      style={[
                        styles.garmentCard,
                        garmentType === opt.type && styles.garmentCardActive,
                      ]}
                    >
                      <Ionicons
                        name={opt.icon}
                        size={20}
                        color={garmentType === opt.type ? Colors.burgundy : Colors.textMuted}
                      />
                      <Text
                        style={[
                          styles.garmentLabel,
                          garmentType === opt.type && styles.garmentLabelActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {/* 3. Quantity & Charge */}
                <View style={styles.qtyPriceRow}>
                  <View style={styles.qtyCol}>
                    <Text style={styles.fieldLabel}>Pieces</Text>
                    <View style={styles.counterWrapper}>
                      <Pressable
                        onPress={() => setQuantity(Math.max(1, quantity - 1))}
                        style={styles.counterBtn}
                      >
                        <Ionicons name="remove" size={20} color={Colors.burgundy} />
                      </Pressable>
                      <Text style={styles.counterText}>{quantity}</Text>
                      <Pressable
                        onPress={() => setQuantity(quantity + 1)}
                        style={styles.counterBtn}
                      >
                        <Ionicons name="add" size={20} color={Colors.burgundy} />
                      </Pressable>
                    </View>
                  </View>

                  <View style={styles.priceCol}>
                    <AppInput
                      label="Rate per piece (₹)"
                      value={stitchingCharge}
                      onChangeText={setStitchingCharge}
                      keyboardType="numeric"
                      isCurrency
                    />
                  </View>
                </View>

                {/* Total Preview */}
                <View style={styles.totalBanner}>
                  <Text style={styles.totalBannerLabel}>Total Amount:</Text>
                  <Text style={styles.totalBannerAmount}>₹{totalAmount}</Text>
                </View>

                {/* 4. Expected Delivery Date Presets (2x2 grid so text never truncates) */}
                <Text style={styles.fieldLabel}>Ready for Collection in</Text>
                <View style={styles.deliveryPresetGrid}>
                  {[
                    { days: 3, label: '3 Days' },
                    { days: 5, label: '5 Days' },
                    { days: 7, label: '1 Week (7 Days)' },
                    { days: 10, label: '10 Days' },
                  ].map((p) => (
                    <Pressable
                      key={p.days}
                      onPress={() => setDeliveryDaysAhead(p.days)}
                      style={[
                        styles.deliveryChip,
                        deliveryDaysAhead === p.days && styles.deliveryChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.deliveryChipText,
                          deliveryDaysAhead === p.days && styles.deliveryChipTextActive,
                        ]}
                      >
                        {p.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.datePreviewBox}>
                  <Ionicons name="calendar" size={18} color={Colors.burgundy} />
                  <Text style={styles.datePreviewText}>
                    Ready on: <Text style={{ fontWeight: '700' }}>{deliveryDateFormatted}</Text>
                  </Text>
                </View>

                {/* Optional Fabric Details */}
                <AppInput
                  label="Fabric & Notes (Optional)"
                  placeholder="e.g. Red silk, princess cut with potli buttons"
                  value={fabricDetails}
                  onChangeText={setFabricDetails}
                />
              </View>
            )}

            {/* ================= STEP 2: PAYMENT & CONFIRM ================= */}
            {step === 2 && (
              <View>
                {/* Order Summary Card */}
                <View style={[styles.summaryCard, Layout.cardShadow]}>
                  <Text style={styles.summaryCardHeading}>Order Details</Text>

                  <View style={styles.summaryItemRow}>
                    <Text style={styles.summaryLabel}>Customer</Text>
                    <Text style={styles.summaryValue}>{selectedCustomer?.name}</Text>
                  </View>

                  <View style={styles.summaryItemRow}>
                    <Text style={styles.summaryLabel}>Garment</Text>
                    <Text style={styles.summaryValue}>
                      {quantity}x {garmentOptions.find((g) => g.type === garmentType)?.label}
                    </Text>
                  </View>

                  <View style={styles.summaryItemRow}>
                    <Text style={styles.summaryLabel}>Ready Date</Text>
                    <Text style={styles.summaryValue}>{deliveryDateFormatted}</Text>
                  </View>

                  <View style={styles.summaryDivider} />

                  <View style={styles.summaryItemRow}>
                    <Text style={styles.summaryBoldLabel}>Total Stitching Charge</Text>
                    <Text style={styles.summaryBoldValue}>₹{totalAmount}</Text>
                  </View>
                </View>

                {/* Advance Amount */}
                <AppInput
                  label="Advance Payment Received (₹)"
                  value={advancePayment}
                  onChangeText={setAdvancePayment}
                  keyboardType="numeric"
                  isCurrency
                  helperText="Amount customer pays right now"
                />

                {/* Quick Advance Chips */}
                <View style={styles.quickChipsRow}>
                  <Pressable
                    onPress={() => setAdvancePayment('0')}
                    style={styles.quickChip}
                  >
                    <Text style={styles.quickChipText}>₹0 (No advance)</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setAdvancePayment('200')}
                    style={styles.quickChip}
                  >
                    <Text style={styles.quickChipText}>₹200</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setAdvancePayment(totalAmount.toString())}
                    style={styles.quickChip}
                  >
                    <Text style={styles.quickChipText}>Full ₹{totalAmount}</Text>
                  </Pressable>
                </View>

                {/* Payment Mode */}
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

                {/* Balance Display */}
                <View style={styles.balanceHighlightBox}>
                  <Text style={styles.balanceHighlightLabel}>
                    Money Still to Collect on Delivery:
                  </Text>
                  <Text style={styles.balanceHighlightAmount}>₹{remainingBalance}</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* ================= FIXED STICKY FOOTER BUTTONS ================= */}
          {/* This is ALWAYS visible on all screen sizes, never pushed off-screen! */}
          <View style={styles.fixedFooter}>
            {step === 1 ? (
              <AppButton
                title={`Continue to Payment (₹${totalAmount}) →`}
                onPress={handleNextToPayment}
                variant="primary"
                style={styles.footerBtn}
              />
            ) : (
              <View style={styles.step2FooterRow}>
                <AppButton
                  title="← Back"
                  onPress={() => setStep(1)}
                  variant="outline"
                  style={{ flex: 1 }}
                />
                <AppButton
                  title="Confirm & Save Order"
                  onPress={handleFinalSubmit}
                  loading={createOrderMutation.isPending}
                  variant="primary"
                  style={{ flex: 2 }}
                />
              </View>
            )}
          </View>
        </View>

        {/* Quick Add Customer Modal */}
        <AddCustomerModal
          visible={isAddCustomerOpen}
          onClose={() => setIsAddCustomerOpen(false)}
          onSuccess={(newCust) => {
            setSelectedCustomer(newCust);
          }}
        />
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
    height: '92%', // Fixed modal height with clear inner scroll and fixed footer
    display: 'flex',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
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
  progressRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: Spacing.sm,
  },
  progressPill: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.surfaceMuted,
  },
  progressPillActive: {
    backgroundColor: Colors.burgundy,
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
    paddingBottom: Spacing.lg,
  },
  fieldLabel: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 14,
    marginBottom: Spacing.xs,
  },
  selectedCustomerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.champagneSoft,
    borderWidth: 1.5,
    borderColor: Colors.champagneDark,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  custAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.burgundy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  custAvatarLetter: {
    ...Typography.bodyBold,
    color: Colors.champagne,
    fontSize: 16,
  },
  custName: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 15,
  },
  custPhone: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
  },
  changeCustBtn: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  changeCustText: {
    ...Typography.captionBold,
    color: Colors.burgundy,
    fontSize: 12,
  },
  customerPickerSection: {
    marginBottom: Spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    paddingHorizontal: Spacing.md,
    height: 46,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.xs,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.textDark,
  },
  addCustInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    marginBottom: Spacing.xs,
  },
  addCustInlineText: {
    ...Typography.captionBold,
    color: Colors.burgundy,
    fontSize: 13,
  },
  customerListDropdown: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    overflow: 'hidden',
  },
  custOptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  custOptionName: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.textDark,
  },
  custOptionPhone: {
    ...Typography.caption,
    fontSize: 12,
    color: Colors.textMuted,
  },
  garmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
    marginBottom: Spacing.md,
  },
  garmentCard: {
    width: '31%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm + 2,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    gap: 4,
  },
  garmentCardActive: {
    backgroundColor: Colors.burgundySoft,
    borderColor: Colors.burgundy,
  },
  garmentLabel: {
    ...Typography.caption,
    color: Colors.textDark,
    fontWeight: '600',
    fontSize: 12,
    textAlign: 'center',
  },
  garmentLabelActive: {
    color: Colors.burgundyDark,
    fontWeight: '700',
  },
  qtyPriceRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  qtyCol: {
    flex: 1,
  },
  priceCol: {
    flex: 1.3,
  },
  counterWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    height: 52,
  },
  counterBtn: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterText: {
    ...Typography.headerSmall,
    color: Colors.burgundyDark,
    minWidth: 28,
    textAlign: 'center',
  },
  totalBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.champagneSoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.champagne,
    marginBottom: Spacing.md,
  },
  totalBannerLabel: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
    fontSize: 14,
  },
  totalBannerAmount: {
    ...Typography.headerSmall,
    color: Colors.burgundyDark,
    fontSize: 20,
    fontWeight: '800',
  },
  deliveryPresetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  deliveryChip: {
    width: '48%',
    paddingVertical: 12,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryChipActive: {
    backgroundColor: Colors.burgundySoft,
    borderColor: Colors.burgundy,
  },
  deliveryChipText: {
    ...Typography.caption,
    color: Colors.textDark,
    fontWeight: '600',
    fontSize: 13,
  },
  deliveryChipTextActive: {
    color: Colors.burgundyDark,
    fontWeight: '700',
  },
  datePreviewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceMuted,
    padding: Spacing.sm + 4,
    borderRadius: Layout.borderRadiusMedium,
    marginBottom: Spacing.md,
  },
  datePreviewText: {
    ...Typography.bodyRegular,
    color: Colors.textDark,
    fontSize: 13,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.md,
  },
  summaryCardHeading: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 16,
    marginBottom: Spacing.sm,
  },
  summaryItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  summaryLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 13,
  },
  summaryValue: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 14,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.xs + 2,
  },
  summaryBoldLabel: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
    fontSize: 14,
  },
  summaryBoldValue: {
    ...Typography.headerSmall,
    color: Colors.burgundyDark,
    fontSize: 18,
    fontWeight: '800',
  },
  quickChipsRow: {
    flexDirection: 'row',
    gap: Spacing.xs + 2,
    marginBottom: Spacing.md,
  },
  quickChip: {
    flex: 1,
    paddingVertical: 7,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    alignItems: 'center',
  },
  quickChipText: {
    ...Typography.caption,
    color: Colors.textDark,
    fontSize: 11,
    fontWeight: '600',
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
  balanceHighlightBox: {
    backgroundColor: Colors.warningBackground,
    padding: Spacing.md,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: 'rgba(183, 121, 31, 0.3)',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  balanceHighlightLabel: {
    ...Typography.captionBold,
    color: Colors.warningText,
    fontSize: 12,
  },
  balanceHighlightAmount: {
    ...Typography.headerLarge,
    color: Colors.warningText,
    fontSize: 26,
    fontWeight: '800',
    marginTop: 2,
  },
  fixedFooter: {
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    backgroundColor: Colors.surface,
  },
  footerBtn: {
    width: '100%',
  },
  step2FooterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
});
