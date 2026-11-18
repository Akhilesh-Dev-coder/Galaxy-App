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
  // Wizard steps: 1: Customer, 2: Garment & Price, 3: Delivery & Fabric, 4: Review
  const [step, setStep] = useState<number>(1);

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

  // Reset or initialize when modal opens
  useEffect(() => {
    if (visible) {
      setError(null);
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
        setStep(2);
      } else {
        setStep(1);
      }
    }
  }, [visible, initialCustomer]);

  // Derived calculations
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

  const handleNextFromStep2 = () => {
    setError(null);
    if (!numCharge || numCharge <= 0) {
      setError('Please enter a stitching charge greater than ₹0.');
      return;
    }
    setStep(3);
  };

  const handleNextFromStep3 = () => {
    setError(null);
    setStep(4);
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
      setError(err?.message || 'Failed to create stitching order. Please check details.');
    }
  };

  const garmentOptions: Array<{ type: GarmentType; label: string; icon: any }> = [
    { type: 'blouse', label: 'Blouse Stitching', icon: 'cut' },
    { type: 'churidar', label: 'Churidar / Salwar', icon: 'shirt-outline' },
    { type: 'custom_dress', label: 'Custom Dress / Frock', icon: 'sparkles' },
    { type: 'kurti', label: 'Kurti Stitching', icon: 'color-palette-outline' },
    { type: 'alteration', label: 'Alterations / Fitting', icon: 'options-outline' },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>New Stitching Order</Text>
              <Text style={styles.headerSubtitle}>Step {step} of 4</Text>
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

          {/* Progress Pills */}
          <View style={styles.progressRow}>
            {[1, 2, 3, 4].map((s) => (
              <View
                key={s}
                style={[
                  styles.progressPill,
                  s === step && styles.progressPillActive,
                  s < step && styles.progressPillCompleted,
                ]}
              />
            ))}
          </View>

          {/* Error Banner */}
          {error && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {/* ================= STEP 1: SELECT CUSTOMER ================= */}
            {step === 1 && (
              <View>
                <Text style={styles.stepTitle}>Select Customer</Text>
                <Text style={styles.stepSubtitle}>Who is this stitching order for?</Text>

                {/* Search Bar */}
                <View style={[styles.searchBox, Layout.cardShadow]}>
                  <Ionicons name="search" size={18} color={Colors.textMuted} />
                  <TextInput
                    placeholder="Search by name or phone number..."
                    placeholderTextColor={Colors.textMuted}
                    value={customerSearch}
                    onChangeText={setCustomerSearch}
                    style={styles.searchInput}
                  />
                </View>

                {/* Add New Customer Button */}
                <Pressable
                  onPress={() => setIsAddCustomerOpen(true)}
                  android_ripple={{ color: 'rgba(112, 45, 67, 0.08)' }}
                  style={styles.addCustomerRow}
                >
                  <View style={styles.addIconCircle}>
                    <Ionicons name="person-add" size={18} color={Colors.burgundy} />
                  </View>
                  <Text style={styles.addCustomerText}>+ Add New Customer on the Spot</Text>
                </Pressable>

                {/* Customers List */}
                <View style={styles.customerListContainer}>
                  {customersList.map((cust) => (
                    <Pressable
                      key={cust._id}
                      onPress={() => {
                        setSelectedCustomer(cust);
                        setStep(2);
                      }}
                      android_ripple={{ color: 'rgba(112, 45, 67, 0.08)' }}
                      style={[
                        styles.customerItem,
                        selectedCustomer?._id === cust._id && styles.customerItemActive,
                      ]}
                    >
                      <View style={styles.custAvatar}>
                        <Text style={styles.custAvatarLetter}>
                          {cust.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.custName}>{cust.name}</Text>
                        <Text style={styles.custPhone}>+91 {cust.phone}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* ================= STEP 2: GARMENT & PRICE ================= */}
            {step === 2 && (
              <View>
                <Text style={styles.stepTitle}>Garment & Stitching Charge</Text>
                <Text style={styles.stepSubtitle}>
                  Order for: <Text style={{ color: Colors.burgundyDark, fontWeight: '700' }}>{selectedCustomer?.name}</Text>
                </Text>

                {/* Garment Selector */}
                <Text style={styles.fieldLabel}>Select Garment</Text>
                <View style={styles.garmentGrid}>
                  {garmentOptions.map((opt) => (
                    <Pressable
                      key={opt.type}
                      onPress={() => setGarmentType(opt.type)}
                      android_ripple={{ color: 'rgba(112, 45, 67, 0.1)' }}
                      style={[
                        styles.garmentCard,
                        garmentType === opt.type && styles.garmentCardActive,
                      ]}
                    >
                      <Ionicons
                        name={opt.icon}
                        size={22}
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

                {/* Quantity Counter */}
                <View style={styles.quantityRow}>
                  <Text style={styles.fieldLabel}>Number of Pieces</Text>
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

                {/* Stitching Charge */}
                <AppInput
                  label="Stitching Charge (₹ per piece)"
                  value={stitchingCharge}
                  onChangeText={setStitchingCharge}
                  keyboardType="numeric"
                  isCurrency
                  helperText="Rate per single stitched garment"
                />

                {/* Total Preview */}
                <View style={styles.totalPreviewCard}>
                  <Text style={styles.totalPreviewLabel}>Total Stitching Charge</Text>
                  <Text style={styles.totalPreviewAmount}>₹{totalAmount}</Text>
                </View>

                <View style={styles.wizardBtnRow}>
                  <AppButton
                    title="Back"
                    onPress={() => setStep(1)}
                    variant="outline"
                    style={{ flex: 1 }}
                  />
                  <AppButton
                    title="Next: Delivery Date"
                    onPress={handleNextFromStep2}
                    variant="primary"
                    style={{ flex: 2 }}
                  />
                </View>
              </View>
            )}

            {/* ================= STEP 3: DELIVERY DATE & FABRIC ================= */}
            {step === 3 && (
              <View>
                <Text style={styles.stepTitle}>Delivery Date & Fabric</Text>
                <Text style={styles.stepSubtitle}>When does the customer need this?</Text>

                {/* Delivery Date Presets */}
                <Text style={styles.fieldLabel}>Expected Delivery</Text>
                <View style={styles.presetRow}>
                  {[
                    { days: 3, label: '3 Days' },
                    { days: 5, label: '5 Days' },
                    { days: 7, label: '1 Week' },
                    { days: 10, label: '10 Days' },
                  ].map((p) => (
                    <Pressable
                      key={p.days}
                      onPress={() => setDeliveryDaysAhead(p.days)}
                      style={[
                        styles.presetBtn,
                        deliveryDaysAhead === p.days && styles.presetBtnActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.presetBtnText,
                          deliveryDaysAhead === p.days && styles.presetBtnTextActive,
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

                {/* Fabric Details */}
                <AppInput
                  label="Fabric Color & Details (Optional)"
                  placeholder="e.g. Red Banarasi silk with gold border"
                  value={fabricDetails}
                  onChangeText={setFabricDetails}
                />

                {/* Special Design Notes */}
                <AppInput
                  label="Neck Cut & Special Instructions (Optional)"
                  placeholder="e.g. Princess cut, potli buttons on back, deep neck"
                  value={designNotes}
                  onChangeText={setDesignNotes}
                  multiline
                  numberOfLines={2}
                  style={{ height: 68, textAlignVertical: 'top' }}
                />

                <View style={styles.wizardBtnRow}>
                  <AppButton
                    title="Back"
                    onPress={() => setStep(2)}
                    variant="outline"
                    style={{ flex: 1 }}
                  />
                  <AppButton
                    title="Next: Payment"
                    onPress={handleNextFromStep3}
                    variant="primary"
                    style={{ flex: 2 }}
                  />
                </View>
              </View>
            )}

            {/* ================= STEP 4: ADVANCE & REVIEW ================= */}
            {step === 4 && (
              <View>
                <Text style={styles.stepTitle}>Review & Advance Payment</Text>
                <Text style={styles.stepSubtitle}>Check order details before saving</Text>

                {/* Advance Input */}
                <AppInput
                  label="Advance Payment Received (₹)"
                  value={advancePayment}
                  onChangeText={setAdvancePayment}
                  keyboardType="numeric"
                  isCurrency
                  helperText="Amount paid by customer right now"
                />

                {/* Payment Method */}
                <Text style={styles.fieldLabel}>Payment Mode</Text>
                <View style={styles.methodRow}>
                  <Pressable
                    onPress={() => setPaymentMethod('cash')}
                    style={[
                      styles.methodBtn,
                      paymentMethod === 'cash' && styles.methodBtnActive,
                    ]}
                  >
                    <Ionicons name="cash-outline" size={18} color={paymentMethod === 'cash' ? Colors.burgundyDark : Colors.textMuted} />
                    <Text style={[styles.methodText, paymentMethod === 'cash' && styles.methodTextActive]}>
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
                    <Ionicons name="phone-portrait-outline" size={18} color={paymentMethod === 'upi' ? Colors.burgundyDark : Colors.textMuted} />
                    <Text style={[styles.methodText, paymentMethod === 'upi' && styles.methodTextActive]}>
                      UPI (GPay/PhonePe)
                    </Text>
                  </Pressable>
                </View>

                {/* Review Card */}
                <View style={[styles.reviewCard, Layout.cardShadow]}>
                  <View style={styles.reviewHeader}>
                    <Text style={styles.reviewHeading}>Order Summary</Text>
                    <View style={styles.readyBadge}>
                      <Text style={styles.readyBadgeText}>{deliveryDateFormatted}</Text>
                    </View>
                  </View>

                  <View style={styles.reviewRow}>
                    <Text style={styles.reviewLabel}>Customer</Text>
                    <Text style={styles.reviewValue}>{selectedCustomer?.name}</Text>
                  </View>

                  <View style={styles.reviewRow}>
                    <Text style={styles.reviewLabel}>Garment</Text>
                    <Text style={styles.reviewValue}>
                      {quantity}x {garmentOptions.find((g) => g.type === garmentType)?.label}
                    </Text>
                  </View>

                  <View style={styles.reviewDivider} />

                  <View style={styles.reviewRow}>
                    <Text style={styles.reviewLabel}>Total Charge</Text>
                    <Text style={styles.reviewValue}>₹{totalAmount}</Text>
                  </View>

                  <View style={styles.reviewRow}>
                    <Text style={styles.reviewLabel}>Advance Received</Text>
                    <Text style={[styles.reviewValue, { color: Colors.success }]}>
                      ₹{numAdvance} ({paymentMethod.toUpperCase()})
                    </Text>
                  </View>

                  <View style={styles.reviewRow}>
                    <Text style={styles.reviewBoldLabel}>Money to Collect on Delivery</Text>
                    <Text style={styles.reviewBoldValue}>₹{remainingBalance}</Text>
                  </View>
                </View>

                <View style={styles.wizardBtnRow}>
                  <AppButton
                    title="Back"
                    onPress={() => setStep(3)}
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
              </View>
            )}
          </ScrollView>
        </View>

        {/* Quick Add Customer modal inside */}
        <AddCustomerModal
          visible={isAddCustomerOpen}
          onClose={() => setIsAddCustomerOpen(false)}
          onSuccess={(newCust) => {
            setSelectedCustomer(newCust);
            setStep(2);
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
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Platform.OS === 'android' ? Spacing.xl : Spacing.xxl + 10,
    maxHeight: '92%',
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
    color: Colors.textMuted,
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
    marginVertical: Spacing.sm + 2,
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
  progressPillCompleted: {
    backgroundColor: Colors.champagne,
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
  scrollBody: {
    paddingBottom: Spacing.xl,
  },
  stepTitle: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 17,
  },
  stepSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    paddingHorizontal: Spacing.md,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.textDark,
  },
  addCustomerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.burgundySoft,
    padding: Spacing.md,
    borderRadius: Layout.borderRadiusMedium,
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  addIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addCustomerText: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
    fontSize: 14,
  },
  customerListContainer: {
    gap: Spacing.sm,
  },
  customerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Layout.borderRadiusMedium,
    gap: Spacing.md,
  },
  customerItemActive: {
    borderColor: Colors.burgundy,
    backgroundColor: Colors.champagneLight,
  },
  custAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.champagneSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  custAvatarLetter: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
  },
  custName: {
    ...Typography.bodyBold,
    fontSize: 15,
    color: Colors.textDark,
  },
  custPhone: {
    ...Typography.caption,
    fontSize: 12,
    color: Colors.textMuted,
  },
  fieldLabel: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 14,
    marginBottom: Spacing.xs,
  },
  garmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  garmentCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    gap: Spacing.sm,
  },
  garmentCardActive: {
    backgroundColor: Colors.burgundySoft,
    borderColor: Colors.burgundy,
  },
  garmentLabel: {
    ...Typography.caption,
    color: Colors.textDark,
    fontWeight: '600',
    fontSize: 13,
    flex: 1,
  },
  garmentLabelActive: {
    color: Colors.burgundyDark,
    fontWeight: '700',
  },
  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  counterWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  counterBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterText: {
    ...Typography.headerSmall,
    color: Colors.burgundyDark,
    minWidth: 32,
    textAlign: 'center',
  },
  totalPreviewCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.champagneSoft,
    padding: Spacing.md,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.champagne,
    marginBottom: Spacing.lg,
  },
  totalPreviewLabel: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
  },
  totalPreviewAmount: {
    ...Typography.headerLarge,
    color: Colors.burgundyDark,
    fontSize: 24,
  },
  presetRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  presetBtn: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    alignItems: 'center',
  },
  presetBtnActive: {
    backgroundColor: Colors.burgundySoft,
    borderColor: Colors.burgundy,
  },
  presetBtnText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontWeight: '600',
    fontSize: 12,
  },
  presetBtnTextActive: {
    color: Colors.burgundyDark,
    fontWeight: '700',
  },
  datePreviewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Layout.borderRadiusMedium,
    marginBottom: Spacing.md,
  },
  datePreviewText: {
    ...Typography.bodyRegular,
    color: Colors.textDark,
    fontSize: 14,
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
  reviewCard: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.lg,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  reviewHeading: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 16,
  },
  readyBadge: {
    backgroundColor: Colors.champagneSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusPill,
  },
  readyBadgeText: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 11,
  },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  reviewLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 13,
  },
  reviewValue: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 14,
  },
  reviewDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.sm,
  },
  reviewBoldLabel: {
    ...Typography.bodyBold,
    color: Colors.warningText,
    fontSize: 14,
  },
  reviewBoldValue: {
    ...Typography.headerSmall,
    color: Colors.warningText,
    fontSize: 18,
    fontWeight: '800',
  },
  wizardBtnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
});
