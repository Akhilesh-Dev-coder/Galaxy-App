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
import { CalendarDatePicker } from '../common/CalendarDatePicker';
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
  // Wizard Steps:
  // Step 1: Order Details (Customer, Garment, Price, Exact Delivery Date)
  // Step 2: Advance Payment & Final Review
  const [step, setStep] = useState<1 | 2>(1);

  // Form State
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerData | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);

  const [garmentType, setGarmentType] = useState<GarmentType>('blouse');
  const [quantity, setQuantity] = useState<number>(1);
  const [stitchingCharge, setStitchingCharge] = useState<string>('450');

  // Exact Delivery Date state
  const defaultDeliveryDate = new Date();
  defaultDeliveryDate.setDate(defaultDeliveryDate.getDate() + 7);
  const [deliveryDate, setDeliveryDate] = useState<Date>(defaultDeliveryDate);
  const [showCalendar, setShowCalendar] = useState<boolean>(false);

  const [fabricDetails, setFabricDetails] = useState('');
  const [designNotes, setDesignNotes] = useState('');

  const [advancePayment, setAdvancePayment] = useState<string>('200');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'card'>('cash');

  const [error, setError] = useState<string | null>(null);

  const { data: customerData } = useCustomers(customerSearch);
  const createOrderMutation = useCreateStitchingOrder();

  const customersList = customerData?.customers || [];

  useEffect(() => {
    if (visible) {
      setError(null);
      setStep(1);
      setShowCalendar(false);
      const initDate = new Date();
      initDate.setDate(initDate.getDate() + 7);
      setDeliveryDate(initDate);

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

  // Derived financial calculations
  const numCharge = parseFloat(stitchingCharge) || 0;
  const totalAmount = numCharge * quantity;
  const numAdvance = parseFloat(advancePayment) || 0;
  const remainingBalance = Math.max(0, totalAmount - numAdvance);

  const deliveryDateFormatted = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(deliveryDate);

  const handleSetPresetDays = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setDeliveryDate(d);
    setShowCalendar(false);
  };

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
        expectedDeliveryDate: deliveryDate.toISOString(),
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
                {step === 1 ? 'Step 1: Garment & Delivery Date' : 'Step 2: Advance & Final Bill'}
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
                      <Text style={styles.addCustInlineText}>+ Add New Customer on the Spot</Text>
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

                {/* 3. Pieces & Stitching Charge */}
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

                {/* Total Charge Banner */}
                <View style={styles.totalBanner}>
                  <Text style={styles.totalBannerLabel}>Total Stitching Charge:</Text>
                  <Text style={styles.totalBannerAmount}>₹{totalAmount}</Text>
                </View>

                {/* 4. Delivery Date Selection (Interactive Presets + Visual Calendar) */}
                <View style={styles.deliveryHeaderRow}>
                  <Text style={styles.fieldLabel}>Delivery Date</Text>
                  <Pressable
                    onPress={() => setShowCalendar(!showCalendar)}
                    style={styles.toggleCalendarBtn}
                  >
                    <Ionicons
                      name={showCalendar ? 'close-circle' : 'calendar'}
                      size={16}
                      color={Colors.burgundy}
                    />
                    <Text style={styles.toggleCalendarText}>
                      {showCalendar ? 'Hide Calendar' : 'Pick on Calendar 📅'}
                    </Text>
                  </Pressable>
                </View>

                {/* Active Date Highlight Banner */}
                <View style={styles.activeDateBanner}>
                  <Ionicons name="time" size={20} color={Colors.burgundyDark} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.activeDateLabel}>Ready for Collection on:</Text>
                    <Text style={styles.activeDateValue}>{deliveryDateFormatted}</Text>
                  </View>
                  <Pressable
                    onPress={() => setShowCalendar(!showCalendar)}
                    style={styles.changeDateChip}
                  >
                    <Text style={styles.changeDateChipText}>Change Date</Text>
                  </Pressable>
                </View>

                {/* Visual Month Calendar (Toggled by user) */}
                {showCalendar && (
                  <CalendarDatePicker
                    selectedDate={deliveryDate}
                    onSelectDate={(date) => {
                      setDeliveryDate(date);
                      setShowCalendar(false);
                    }}
                    minDate={new Date()}
                  />
                )}

                {/* Quick Presets Grid */}
                <View style={styles.deliveryPresetGrid}>
                  {[
                    { days: 3, label: '3 Days' },
                    { days: 5, label: '5 Days' },
                    { days: 7, label: '1 Week' },
                    { days: 10, label: '10 Days' },
                    { days: 14, label: '2 Weeks' },
                  ].map((p) => (
                    <Pressable
                      key={p.days}
                      onPress={() => handleSetPresetDays(p.days)}
                      style={styles.deliveryChip}
                    >
                      <Text style={styles.deliveryChipText}>{p.label}</Text>
                    </Pressable>
                  ))}
                </View>

                {/* Optional Fabric Details */}
                <AppInput
                  label="Fabric & Special Style Notes (Optional)"
                  placeholder="e.g. Red silk with gold zari border, potli buttons"
                  value={fabricDetails}
                  onChangeText={setFabricDetails}
                />
              </View>
            )}

            {/* ================= STEP 2: PAYMENT & REVIEW ================= */}
            {step === 2 && (
              <View>
                {/* Luxury Boutique Receipt Card */}
                <View style={[styles.receiptCard, Layout.floatingShadow]}>
                  <View style={styles.receiptTopHole} />
                  <Text style={styles.receiptBoutiqueName}>GALAXY BOUTIQUE</Text>
                  <Text style={styles.receiptTagline}>Order Estimate & Bill</Text>

                  <View style={styles.receiptDividerDotted} />

                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Customer:</Text>
                    <Text style={styles.receiptValue}>{selectedCustomer?.name}</Text>
                  </View>

                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Garment:</Text>
                    <Text style={styles.receiptValue}>
                      {quantity}x {garmentOptions.find((g) => g.type === garmentType)?.label}
                    </Text>
                  </View>

                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Ready Date:</Text>
                    <Text style={[styles.receiptValue, { color: Colors.burgundyDark }]}>
                      {deliveryDateFormatted}
                    </Text>
                  </View>

                  <View style={styles.receiptDividerSolid} />

                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Total Charge:</Text>
                    <Text style={styles.receiptTotalAmount}>₹{totalAmount}</Text>
                  </View>

                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Advance Paid:</Text>
                    <Text style={[styles.receiptValue, { color: Colors.successText, fontWeight: '700' }]}>
                      - ₹{numAdvance} ({paymentMethod.toUpperCase()})
                    </Text>
                  </View>

                  <View style={styles.receiptBalanceBox}>
                    <Text style={styles.receiptBalanceLabel}>TO COLLECT ON DELIVERY:</Text>
                    <Text style={styles.receiptBalanceAmount}>₹{remainingBalance}</Text>
                  </View>
                </View>

                {/* Advance Amount Input */}
                <AppInput
                  label="Advance Payment Received (₹)"
                  value={advancePayment}
                  onChangeText={setAdvancePayment}
                  keyboardType="numeric"
                  isCurrency
                  helperText="Cash or UPI received from customer now"
                />

                {/* Quick Advance Amount Chips */}
                <View style={styles.quickChipsRow}>
                  <Pressable
                    onPress={() => setAdvancePayment('0')}
                    style={styles.quickChip}
                  >
                    <Text style={styles.quickChipText}>₹0 (No Advance)</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setAdvancePayment('200')}
                    style={styles.quickChip}
                  >
                    <Text style={styles.quickChipText}>₹200</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setAdvancePayment('500')}
                    style={styles.quickChip}
                  >
                    <Text style={styles.quickChipText}>₹500</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setAdvancePayment(totalAmount.toString())}
                    style={styles.quickChip}
                  >
                    <Text style={styles.quickChipText}>Full ₹{totalAmount}</Text>
                  </Pressable>
                </View>

                {/* Payment Mode Selector */}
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
                      UPI (GPay / PhonePe)
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          </ScrollView>

          {/* ================= FIXED STICKY FOOTER (ALWAYS VISIBLE) ================= */}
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

        {/* Inline Add Customer Modal */}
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
    height: '92%',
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
    paddingVertical: Spacing.sm + 4,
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
  deliveryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  toggleCalendarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: Colors.champagneLight,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: Colors.champagne,
  },
  toggleCalendarText: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 12,
  },
  activeDateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.champagneSoft,
    borderWidth: 1.5,
    borderColor: Colors.champagneDark,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    gap: Spacing.sm + 2,
    marginBottom: Spacing.sm,
  },
  activeDateLabel: {
    ...Typography.caption,
    color: Colors.burgundyDark,
    fontSize: 11,
    fontWeight: '600',
  },
  activeDateValue: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
    fontSize: 15,
  },
  changeDateChip: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  changeDateChipText: {
    ...Typography.captionBold,
    color: Colors.burgundy,
    fontSize: 11,
  },
  deliveryPresetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
    marginBottom: Spacing.md,
  },
  deliveryChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  deliveryChipText: {
    ...Typography.caption,
    color: Colors.textDark,
    fontWeight: '600',
    fontSize: 12,
  },
  // Luxury Receipt Bill Styling for Step 2
  receiptCard: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.champagne,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  receiptTopHole: {
    width: 24,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.borderLight,
    marginBottom: Spacing.xs,
  },
  receiptBoutiqueName: {
    ...Typography.overline,
    color: Colors.burgundyDark,
    fontSize: 13,
    letterSpacing: 2,
  },
  receiptTagline: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 11,
    marginBottom: Spacing.sm,
  },
  receiptDividerDotted: {
    width: '100%',
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginVertical: Spacing.xs,
  },
  receiptDividerSolid: {
    width: '100%',
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.xs + 2,
  },
  receiptRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  receiptLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 13,
  },
  receiptValue: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 14,
  },
  receiptTotalAmount: {
    ...Typography.headerSmall,
    color: Colors.burgundyDark,
    fontSize: 18,
    fontWeight: '800',
  },
  receiptBalanceBox: {
    width: '100%',
    backgroundColor: Colors.warningBackground,
    borderRadius: Layout.borderRadiusMedium,
    paddingVertical: Spacing.sm + 2,
    alignItems: 'center',
    marginTop: Spacing.sm + 2,
    borderWidth: 1,
    borderColor: 'rgba(183, 121, 31, 0.3)',
  },
  receiptBalanceLabel: {
    ...Typography.captionBold,
    color: Colors.warningText,
    fontSize: 11,
  },
  receiptBalanceAmount: {
    ...Typography.headerLarge,
    color: Colors.warningText,
    fontSize: 26,
    fontWeight: '800',
    marginTop: 1,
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
