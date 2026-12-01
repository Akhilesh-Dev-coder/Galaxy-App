import React, { useState } from 'react';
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
import { useCreateProduct } from '../../hooks/useProducts';
import { AppInput } from '../common/AppInput';
import { AppButton } from '../common/AppButton';
import { ProductData, ProductCategory } from '../../api/product.api';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface AddProductModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: (newProduct: ProductData) => void;
}

const CATEGORY_OPTIONS: { key: ProductCategory; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'kurti', label: 'Kurti / Top', icon: 'shirt-outline' },
  { key: 'saree', label: 'Saree', icon: 'sparkles-outline' },
  { key: 'dress', label: 'Dress / Gown', icon: 'ribbon-outline' },
  { key: 'nightwear', label: 'Nightwear', icon: 'moon-outline' },
  { key: 'bottoms', label: 'Bottoms', icon: 'layers-outline' },
  { key: 'dupatta', label: 'Dupatta', icon: 'color-palette-outline' },
  { key: 'accessory', label: 'Accessory', icon: 'watch-outline' },
  { key: 'other', label: 'Other', icon: 'pricetag-outline' },
];

const STANDARD_SIZES = ['Free Size', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

export const AddProductModal: React.FC<AddProductModalProps> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('kurti');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState(1);
  const [lowStockThreshold, setLowStockThreshold] = useState(3);
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['Free Size']);
  const [color, setColor] = useState('');
  const [fabric, setFabric] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const createProductMutation = useCreateProduct();

  // Financial calculations
  const numCost = parseFloat(costPrice) || 0;
  const numSelling = parseFloat(sellingPrice) || 0;
  const profitPerPiece = Math.max(0, numSelling - numCost);
  const marginPercent = numSelling > 0 ? Math.round((profitPerPiece / numSelling) * 100) : 0;

  const toggleSize = (size: string) => {
    if (size === 'Free Size') {
      setSelectedSizes(['Free Size']);
      return;
    }

    const withoutFree = selectedSizes.filter((s) => s !== 'Free Size');
    if (withoutFree.includes(size)) {
      const next = withoutFree.filter((s) => s !== size);
      setSelectedSizes(next.length > 0 ? next : ['Free Size']);
    } else {
      setSelectedSizes([...withoutFree, size]);
    }
  };

  const handleSave = async () => {
    setError(null);

    if (!name.trim()) {
      setError('Please enter a product or garment name.');
      return;
    }

    if (!sellingPrice || isNaN(numSelling) || numSelling <= 0) {
      setError('Please enter a valid retail selling price (at least ₹1).');
      return;
    }

    if (numCost < 0) {
      setError('Cost price cannot be negative.');
      return;
    }

    try {
      const res = await createProductMutation.mutateAsync({
        name: name.trim(),
        category,
        costPrice: numCost,
        sellingPrice: numSelling,
        stockQuantity,
        lowStockThreshold,
        sizes: selectedSizes,
        color: color.trim() || undefined,
        fabric: fabric.trim() || undefined,
        description: description.trim() || undefined,
      });

      // Reset form
      setName('');
      setCategory('kurti');
      setCostPrice('');
      setSellingPrice('');
      setStockQuantity(1);
      setLowStockThreshold(3);
      setSelectedSizes(['Free Size']);
      setColor('');
      setFabric('');
      setDescription('');
      setError(null);

      if (onSuccess && res.product) {
        onSuccess(res.product);
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save product. Please try again.');
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <View style={styles.sheetContainer}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Add Ready-Made Garment</Text>
                <Text style={styles.modalSubtitle}>Kurti, dress, saree & inventory</Text>
              </View>

              <Pressable
                onPress={handleClose}
                android_ripple={{ color: 'rgba(112, 45, 67, 0.15)', borderless: true, radius: 20 }}
                style={styles.closeBtn}
                hitSlop={8}
                accessibilityLabel="Close modal"
              >
                <Ionicons name="close" size={24} color={Colors.textDark} />
              </Pressable>
            </View>

            {/* Error Banner */}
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
              {/* Garment Name */}
              <AppInput
                label="Garment / Product Name *"
                placeholder="e.g. Cotton Floral Daily Kurti"
                value={name}
                onChangeText={setName}
                autoFocus
              />

              {/* Category Picker */}
              <View style={styles.fieldSection}>
                <Text style={styles.fieldLabel}>Category</Text>
                <View style={styles.categoryGrid}>
                  {CATEGORY_OPTIONS.map((cat) => {
                    const isSelected = category === cat.key;
                    return (
                      <Pressable
                        key={cat.key}
                        onPress={() => setCategory(cat.key)}
                        android_ripple={{ color: 'rgba(112, 45, 67, 0.1)' }}
                        style={[
                          styles.categoryCard,
                          isSelected && styles.categoryCardSelected,
                        ]}
                      >
                        <Ionicons
                          name={cat.icon}
                          size={18}
                          color={isSelected ? Colors.white : Colors.burgundy}
                        />
                        <Text
                          style={[
                            styles.categoryCardText,
                            isSelected && styles.categoryCardTextSelected,
                          ]}
                          numberOfLines={1}
                        >
                          {cat.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Pricing Row */}
              <View style={styles.rowTwoCols}>
                <View style={styles.col}>
                  <AppInput
                    label="Purchase Cost (₹)"
                    placeholder="0"
                    value={costPrice}
                    onChangeText={setCostPrice}
                    keyboardType="numeric"
                    isCurrency
                    helperText="Wholesale buy price"
                  />
                </View>
                <View style={styles.col}>
                  <AppInput
                    label="Selling Price (₹) *"
                    placeholder="e.g. 550"
                    value={sellingPrice}
                    onChangeText={setSellingPrice}
                    keyboardType="numeric"
                    isCurrency
                    helperText="Customer retail price"
                  />
                </View>
              </View>

              {/* Live Profit Preview Banner */}
              {numSelling > 0 && (
                <View style={styles.profitBanner}>
                  <Ionicons name="trending-up" size={18} color={Colors.success} />
                  <View style={styles.profitBannerText}>
                    <Text style={styles.profitTitle}>
                      Profit per piece: ₹{profitPerPiece}
                    </Text>
                    <Text style={styles.profitSub}>
                      {marginPercent}% profit margin on each sale
                    </Text>
                  </View>
                </View>
              )}

              {/* Initial Stock Stepper */}
              <View style={styles.fieldSection}>
                <Text style={styles.fieldLabel}>Initial Pieces in Shop</Text>
                <View style={styles.stepperContainer}>
                  <Pressable
                    onPress={() => setStockQuantity(Math.max(0, stockQuantity - 1))}
                    style={styles.stepperBtn}
                    android_ripple={{ color: 'rgba(112, 45, 67, 0.15)' }}
                  >
                    <Ionicons name="remove" size={20} color={Colors.burgundy} />
                  </Pressable>

                  <View style={styles.stepperValueContainer}>
                    <Text style={styles.stepperValueText}>{stockQuantity}</Text>
                    <Text style={styles.stepperUnitText}>pieces</Text>
                  </View>

                  <Pressable
                    onPress={() => setStockQuantity(stockQuantity + 1)}
                    style={styles.stepperBtn}
                    android_ripple={{ color: 'rgba(112, 45, 67, 0.15)' }}
                  >
                    <Ionicons name="add" size={20} color={Colors.burgundy} />
                  </Pressable>
                </View>
              </View>

              {/* Low Stock Alert Stepper */}
              <View style={styles.fieldSection}>
                <Text style={styles.fieldLabel}>Alert when stock reaches</Text>
                <View style={styles.stepperContainer}>
                  <Pressable
                    onPress={() => setLowStockThreshold(Math.max(1, lowStockThreshold - 1))}
                    style={styles.stepperBtn}
                    android_ripple={{ color: 'rgba(112, 45, 67, 0.15)' }}
                  >
                    <Ionicons name="remove" size={20} color={Colors.burgundy} />
                  </Pressable>

                  <View style={styles.stepperValueContainer}>
                    <Text style={styles.stepperValueText}>{lowStockThreshold}</Text>
                    <Text style={styles.stepperUnitText}>or fewer pieces left</Text>
                  </View>

                  <Pressable
                    onPress={() => setLowStockThreshold(lowStockThreshold + 1)}
                    style={styles.stepperBtn}
                    android_ripple={{ color: 'rgba(112, 45, 67, 0.15)' }}
                  >
                    <Ionicons name="add" size={20} color={Colors.burgundy} />
                  </Pressable>
                </View>
              </View>

              {/* Sizes Available */}
              <View style={styles.fieldSection}>
                <Text style={styles.fieldLabel}>Available Sizes</Text>
                <View style={styles.sizesRow}>
                  {STANDARD_SIZES.map((size) => {
                    const isSelected = selectedSizes.includes(size);
                    return (
                      <Pressable
                        key={size}
                        onPress={() => toggleSize(size)}
                        android_ripple={{ color: 'rgba(112, 45, 67, 0.15)' }}
                        style={[
                          styles.sizeChip,
                          isSelected && styles.sizeChipSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.sizeChipText,
                            isSelected && styles.sizeChipTextSelected,
                          ]}
                        >
                          {size}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Fabric & Color */}
              <View style={styles.rowTwoCols}>
                <View style={styles.col}>
                  <AppInput
                    label="Color (Optional)"
                    placeholder="e.g. Navy Blue"
                    value={color}
                    onChangeText={setColor}
                  />
                </View>
                <View style={styles.col}>
                  <AppInput
                    label="Fabric (Optional)"
                    placeholder="e.g. Pure Cotton"
                    value={fabric}
                    onChangeText={setFabric}
                  />
                </View>
              </View>

              {/* Notes / Description */}
              <AppInput
                label="Garment Description / Notes (Optional)"
                placeholder="e.g. Bought from Chikpet market, comes with matching dupatta"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={2}
              />
            </ScrollView>

            {/* Modal Footer Buttons */}
            <View style={styles.footer}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={handleClose}
                style={styles.cancelBtn}
              />
              <AppButton
                title="+ Save to Stock"
                variant="primary"
                loading={createProductMutation.isPending}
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
  fieldSection: {
    marginBottom: Spacing.md,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: Layout.borderRadiusSmall,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
  },
  categoryCardSelected: {
    backgroundColor: Colors.burgundy,
    borderColor: Colors.burgundy,
  },
  categoryCardText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
    flex: 1,
  },
  categoryCardTextSelected: {
    color: Colors.white,
    fontWeight: '700',
  },
  rowTwoCols: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  col: {
    flex: 1,
  },
  profitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successBackground,
    borderWidth: 1,
    borderColor: '#C6E8D5',
    borderRadius: Layout.borderRadiusSmall,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  profitBannerText: {
    flex: 1,
  },
  profitTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.successText,
  },
  profitSub: {
    fontSize: 12,
    color: Colors.successText,
    marginTop: 1,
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
    fontSize: 20,
    fontWeight: '800',
    color: Colors.burgundyDark,
  },
  stepperUnitText: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  sizesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sizeChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusSmall,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sizeChipSelected: {
    backgroundColor: Colors.burgundySoft,
    borderColor: Colors.burgundy,
  },
  sizeChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  sizeChipTextSelected: {
    color: Colors.burgundy,
    fontWeight: '800',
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
