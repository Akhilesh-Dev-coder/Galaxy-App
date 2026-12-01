import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAdjustStock } from '../../hooks/useProducts';
import { AppInput } from '../common/AppInput';
import { AppButton } from '../common/AppButton';
import { ProductData } from '../../api/product.api';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface AdjustStockModalProps {
  product: ProductData | null;
  visible: boolean;
  onClose: () => void;
  onSuccess?: (updatedProduct: ProductData) => void;
}

type StockAction = 'decrement' | 'increment' | 'set';

export const AdjustStockModal: React.FC<AdjustStockModalProps> = ({
  product,
  visible,
  onClose,
  onSuccess,
}) => {
  const [action, setAction] = useState<StockAction>('decrement');
  const [quantity, setQuantity] = useState<number>(1);
  const [exactCount, setExactCount] = useState<string>('0');
  const [reason, setReason] = useState<string>('Sold to walk-in customer');
  const [error, setError] = useState<string | null>(null);

  const adjustStockMutation = useAdjustStock();

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setExactCount(String(product.stockQuantity));
      if (action === 'decrement') {
        setReason('Sold to walk-in customer');
      } else if (action === 'increment') {
        setReason('New stock from wholesale market');
      } else {
        setReason('Physical inventory audit count');
      }
    }
  }, [product, action]);

  if (!product) return null;

  const currentStock = product.stockQuantity;

  // Compute live projected stock
  let projectedStock = currentStock;
  if (action === 'increment') {
    projectedStock = currentStock + quantity;
  } else if (action === 'decrement') {
    projectedStock = Math.max(0, currentStock - quantity);
  } else if (action === 'set') {
    projectedStock = Math.max(0, parseInt(exactCount, 10) || 0);
  }

  const willBeOutOfStock = projectedStock === 0;
  const willBeLowStock = !willBeOutOfStock && projectedStock <= product.lowStockThreshold;

  const handleActionChange = (newAction: StockAction) => {
    setAction(newAction);
    setError(null);
    if (newAction === 'decrement') {
      setQuantity(1);
      setReason('Sold to walk-in customer');
    } else if (newAction === 'increment') {
      setQuantity(5);
      setReason('New stock from wholesale market');
    } else {
      setExactCount(String(product.stockQuantity));
      setReason('Physical inventory audit count');
    }
  };

  const handleSave = async () => {
    setError(null);

    let finalQuantity = quantity;
    if (action === 'set') {
      const parsed = parseInt(exactCount, 10);
      if (isNaN(parsed) || parsed < 0) {
        setError('Please enter a valid whole number for stock count.');
        return;
      }
      finalQuantity = parsed;
    } else if (quantity < 1) {
      setError('Quantity adjustment must be at least 1.');
      return;
    }

    try {
      const res = await adjustStockMutation.mutateAsync({
        id: product._id,
        payload: {
          action,
          quantity: finalQuantity,
          reason: reason.trim() || undefined,
        },
      });

      if (onSuccess && res.product) {
        onSuccess(res.product);
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to update stock. Please try again.');
    }
  };

  const QUICK_DEC_CHIPS = [1, 2, 3, 5];
  const QUICK_INC_CHIPS = [1, 5, 10, 20];

  const REASON_PRESETS: Record<StockAction, string[]> = {
    decrement: [
      'Sold to walk-in customer',
      'Given as sample',
      'Damaged or defective piece',
    ],
    increment: [
      'New stock from wholesale market',
      'Customer returned garment',
      'Found extra pieces in shop',
    ],
    set: [
      'Physical inventory audit count',
      'Initial stock recount',
      'Manual correction',
    ],
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <View style={styles.sheetContainer}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <View style={styles.titleWrapper}>
                <Text style={styles.modalTitle}>Adjust Stock Pieces</Text>
                <Text style={styles.modalSubtitle} numberOfLines={1}>
                  {product.name} ({product.sku})
                </Text>
              </View>

              <Pressable
                onPress={onClose}
                android_ripple={{ color: 'rgba(112, 45, 67, 0.15)', borderless: true, radius: 20 }}
                style={styles.closeBtn}
                hitSlop={8}
              >
                <Ionicons name="close" size={24} color={Colors.textDark} />
              </Pressable>
            </View>

            {/* Current Stock Banner */}
            <View style={styles.currentStockBanner}>
              <View>
                <Text style={styles.currentStockLabel}>Current Shop Stock</Text>
                <Text style={styles.currentStockCount}>
                  {currentStock} <Text style={styles.currentStockUnit}>pieces</Text>
                </Text>
              </View>
              <View style={styles.stockDivider} />
              <View>
                <Text style={styles.currentStockLabel}>Retail Price</Text>
                <Text style={styles.currentStockPrice}>₹{product.sellingPrice}</Text>
              </View>
            </View>

            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {/* Action Segmented Selector */}
              <View style={styles.actionTabRow}>
                <Pressable
                  onPress={() => handleActionChange('decrement')}
                  style={[
                    styles.actionTab,
                    action === 'decrement' && styles.actionTabActiveDecrement,
                  ]}
                >
                  <Ionicons
                    name="cart-outline"
                    size={16}
                    color={action === 'decrement' ? Colors.white : Colors.textDark}
                  />
                  <Text
                    style={[
                      styles.actionTabText,
                      action === 'decrement' && styles.actionTabTextActive,
                    ]}
                  >
                    Sold (-)
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => handleActionChange('increment')}
                  style={[
                    styles.actionTab,
                    action === 'increment' && styles.actionTabActiveIncrement,
                  ]}
                >
                  <Ionicons
                    name="add-circle-outline"
                    size={16}
                    color={action === 'increment' ? Colors.white : Colors.textDark}
                  />
                  <Text
                    style={[
                      styles.actionTabText,
                      action === 'increment' && styles.actionTabTextActive,
                    ]}
                  >
                    Restock (+)
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => handleActionChange('set')}
                  style={[
                    styles.actionTab,
                    action === 'set' && styles.actionTabActiveSet,
                  ]}
                >
                  <Ionicons
                    name="create-outline"
                    size={16}
                    color={action === 'set' ? Colors.white : Colors.textDark}
                  />
                  <Text
                    style={[
                      styles.actionTabText,
                      action === 'set' && styles.actionTabTextActive,
                    ]}
                  >
                    Set Count (=)
                  </Text>
                </Pressable>
              </View>

              {/* Quantity Adjustment Controls */}
              {action === 'set' ? (
                <View style={styles.fieldSection}>
                  <AppInput
                    label="Exact Stock Count (pieces)"
                    placeholder="e.g. 15"
                    value={exactCount}
                    onChangeText={setExactCount}
                    keyboardType="numeric"
                    helperText="New total number of pieces currently in shop"
                  />
                </View>
              ) : (
                <View style={styles.fieldSection}>
                  <Text style={styles.fieldLabel}>
                    {action === 'decrement' ? 'Number of Pieces Sold' : 'Number of Pieces Received'}
                  </Text>

                  {/* Stepper */}
                  <View style={styles.stepperContainer}>
                    <Pressable
                      onPress={() => setQuantity(Math.max(1, quantity - 1))}
                      style={styles.stepperBtn}
                      android_ripple={{ color: 'rgba(112, 45, 67, 0.15)' }}
                    >
                      <Ionicons name="remove" size={20} color={Colors.burgundy} />
                    </Pressable>

                    <View style={styles.stepperValueContainer}>
                      <Text style={styles.stepperValueText}>{quantity}</Text>
                      <Text style={styles.stepperUnitText}>pieces</Text>
                    </View>

                    <Pressable
                      onPress={() => setQuantity(quantity + 1)}
                      style={styles.stepperBtn}
                      android_ripple={{ color: 'rgba(112, 45, 67, 0.15)' }}
                    >
                      <Ionicons name="add" size={20} color={Colors.burgundy} />
                    </Pressable>
                  </View>

                  {/* Quick Presets */}
                  <View style={styles.presetChipsRow}>
                    {(action === 'decrement' ? QUICK_DEC_CHIPS : QUICK_INC_CHIPS).map((num) => (
                      <Pressable
                        key={num}
                        onPress={() => setQuantity(num)}
                        android_ripple={{ color: 'rgba(112, 45, 67, 0.1)' }}
                        style={[
                          styles.presetChip,
                          quantity === num && styles.presetChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.presetChipText,
                            quantity === num && styles.presetChipTextActive,
                          ]}
                        >
                          {action === 'decrement' ? `-${num}` : `+${num}`}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}

              {/* Reason Presets */}
              <View style={styles.fieldSection}>
                <Text style={styles.fieldLabel}>Reason / Notes</Text>
                <View style={styles.reasonPresetsRow}>
                  {REASON_PRESETS[action].map((r) => (
                    <Pressable
                      key={r}
                      onPress={() => setReason(r)}
                      android_ripple={{ color: 'rgba(112, 45, 67, 0.1)' }}
                      style={[
                        styles.reasonChip,
                        reason === r && styles.reasonChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.reasonChipText,
                          reason === r && styles.reasonChipTextActive,
                        ]}
                      >
                        {r}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Projected Stock Preview */}
              <View
                style={[
                  styles.previewBox,
                  willBeOutOfStock
                    ? styles.previewBoxError
                    : willBeLowStock
                    ? styles.previewBoxWarning
                    : styles.previewBoxHealthy,
                ]}
              >
                <View style={styles.previewLeft}>
                  <Text style={styles.previewTitle}>Projected New Stock</Text>
                  <Text style={styles.previewSub}>
                    {willBeOutOfStock
                      ? '⚠️ Product will be out of stock!'
                      : willBeLowStock
                      ? `⚠️ Low stock alert (threshold: ${product.lowStockThreshold})`
                      : 'Healthy inventory level'}
                  </Text>
                </View>

                <View style={styles.previewCountWrapper}>
                  <Text
                    style={[
                      styles.previewCountText,
                      willBeOutOfStock
                        ? styles.previewCountTextError
                        : willBeLowStock
                        ? styles.previewCountTextWarning
                        : styles.previewCountTextHealthy,
                    ]}
                  >
                    {projectedStock}
                  </Text>
                  <Text style={styles.previewUnitText}>pcs</Text>
                </View>
              </View>
            </ScrollView>

            {/* Footer Buttons */}
            <View style={styles.footer}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={onClose}
                style={styles.cancelBtn}
              />
              <AppButton
                title={
                  action === 'decrement'
                    ? `Record Sale (-${quantity})`
                    : action === 'increment'
                    ? `Add Stock (+${quantity})`
                    : `Update to ${projectedStock}`
                }
                variant={action === 'decrement' ? 'primary' : 'secondary'}
                loading={adjustStockMutation.isPending}
                onPress={handleSave}
                style={styles.saveBtn}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(40, 30, 35, 0.55)',
    justifyContent: 'flex-end',
  },
  keyboardContainer: {
    maxHeight: '92%',
  },
  sheetContainer: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Layout.borderRadiusLarge,
    borderTopRightRadius: Layout.borderRadiusLarge,
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? Spacing.xl : Spacing.lg,
    maxHeight: '100%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  titleWrapper: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.burgundyDark,
  },
  modalSubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  currentStockBanner: {
    flexDirection: 'row',
    backgroundColor: Colors.burgundySoft,
    padding: Spacing.md,
    borderRadius: Layout.borderRadiusSmall,
    alignItems: 'center',
    marginBottom: Spacing.md,
    justifyContent: 'space-between',
  },
  currentStockLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  currentStockCount: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.burgundyDark,
    marginTop: 2,
  },
  currentStockUnit: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  stockDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.border,
  },
  currentStockPrice: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.burgundyDark,
    marginTop: 2,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.errorBackground,
    borderWidth: 1,
    borderColor: '#F6C8C8',
    borderRadius: Layout.borderRadiusSmall,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
    gap: 8,
  },
  errorText: {
    fontSize: 13,
    color: Colors.errorText,
    flex: 1,
    fontWeight: '500',
  },
  scrollContent: {
    paddingBottom: Spacing.lg,
  },
  actionTabRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusSmall,
    padding: 4,
    marginBottom: Spacing.md,
    gap: 4,
  },
  actionTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusSmall - 2,
    gap: 4,
  },
  actionTabActiveDecrement: {
    backgroundColor: Colors.burgundy,
  },
  actionTabActiveIncrement: {
    backgroundColor: Colors.success,
  },
  actionTabActiveSet: {
    backgroundColor: Colors.info,
  },
  actionTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textDark,
  },
  actionTabTextActive: {
    color: Colors.white,
    fontWeight: '700',
  },
  fieldSection: {
    marginBottom: Spacing.md,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusSmall,
    borderWidth: 1,
    borderColor: Colors.border,
    height: 52,
    overflow: 'hidden',
  },
  stepperBtn: {
    width: 52,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.champagneSoft,
  },
  stepperValueContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
    gap: 6,
  },
  stepperValueText: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.burgundyDark,
  },
  stepperUnitText: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  presetChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: Spacing.sm,
  },
  presetChip: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: Layout.borderRadiusSmall,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  presetChipActive: {
    backgroundColor: Colors.burgundySoft,
    borderColor: Colors.burgundy,
  },
  presetChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  presetChipTextActive: {
    color: Colors.burgundy,
  },
  reasonPresetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  reasonChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Layout.borderRadiusSmall,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reasonChipActive: {
    backgroundColor: Colors.burgundySoft,
    borderColor: Colors.burgundy,
  },
  reasonChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  reasonChipTextActive: {
    color: Colors.burgundy,
    fontWeight: '700',
  },
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: Layout.borderRadiusSmall,
    borderWidth: 1,
    marginTop: Spacing.xs,
  },
  previewBoxHealthy: {
    backgroundColor: Colors.successBackground,
    borderColor: '#C6E8D5',
  },
  previewBoxWarning: {
    backgroundColor: Colors.warningBackground,
    borderColor: '#F6DFB3',
  },
  previewBoxError: {
    backgroundColor: Colors.errorBackground,
    borderColor: '#F6C8C8',
  },
  previewLeft: {
    flex: 1,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
  },
  previewSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  previewCountWrapper: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginLeft: Spacing.sm,
  },
  previewCountText: {
    fontSize: 26,
    fontWeight: '800',
  },
  previewCountTextHealthy: {
    color: Colors.successText,
  },
  previewCountTextWarning: {
    color: Colors.warningText,
  },
  previewCountTextError: {
    color: Colors.errorText,
  },
  previewUnitText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    gap: Spacing.md,
  },
  cancelBtn: {
    flex: 1,
  },
  saveBtn: {
    flex: 2,
  },
});
