import React, { useState, useEffect } from 'react';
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
import { useUpdateProduct, useDeleteProduct } from '../../hooks/useProducts';
import { AppInput } from '../common/AppInput';
import { AppButton } from '../common/AppButton';
import { ConfirmDialog } from '../feedback/ConfirmDialog';
import { ProductData, ProductCategory } from '../../api/product.api';
import { getCategoryIcon } from './ProductCard';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface ProductDetailModalProps {
  product: ProductData | null;
  visible: boolean;
  onClose: () => void;
  onAdjustStock: (product: ProductData) => void;
  onQuickSell?: (product: ProductData) => void;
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

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  visible,
  onClose,
  onAdjustStock,
  onQuickSell,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Edit form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('kurti');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState(3);
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['Free Size']);
  const [color, setColor] = useState('');
  const [fabric, setFabric] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();

  useEffect(() => {
    if (product) {
      setName(product.name);
      setCategory(product.category);
      setCostPrice(String(product.costPrice || 0));
      setSellingPrice(String(product.sellingPrice));
      setLowStockThreshold(product.lowStockThreshold || 3);
      setSelectedSizes(product.sizes?.length ? product.sizes : ['Free Size']);
      setColor(product.color || '');
      setFabric(product.fabric || '');
      setDescription(product.description || '');
      setIsEditing(false);
      setError(null);
    }
  }, [product]);

  if (!product) return null;

  const isOutOfStock = product.stockQuantity === 0;
  const isLowStock = !isOutOfStock && product.stockQuantity <= product.lowStockThreshold;

  const profitPerPiece = Math.max(0, product.sellingPrice - (product.costPrice || 0));
  const marginPercent =
    product.sellingPrice > 0 ? Math.round((profitPerPiece / product.sellingPrice) * 100) : 0;

  const formattedDate = product.createdAt
    ? new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(product.createdAt))
    : '';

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

  const handleUpdate = async () => {
    setError(null);

    if (!name.trim()) {
      setError('Product name cannot be empty.');
      return;
    }

    const numSelling = parseFloat(sellingPrice);
    if (isNaN(numSelling) || numSelling <= 0) {
      setError('Please enter a valid retail selling price (at least ₹1).');
      return;
    }

    const numCost = parseFloat(costPrice) || 0;

    try {
      await updateProductMutation.mutateAsync({
        id: product._id,
        payload: {
          name: name.trim(),
          category,
          costPrice: numCost,
          sellingPrice: numSelling,
          lowStockThreshold,
          sizes: selectedSizes,
          color: color.trim() || undefined,
          fabric: fabric.trim() || undefined,
          description: description.trim() || undefined,
        },
      });

      setIsEditing(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to update garment details.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteProductMutation.mutateAsync(product._id);
      setShowDeleteConfirm(false);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to remove product.');
    }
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
              <View style={styles.headerLeft}>
                <View style={styles.categoryIconCircle}>
                  <Ionicons
                    name={getCategoryIcon(product.category)}
                    size={22}
                    color={Colors.burgundy}
                  />
                </View>
                <View style={styles.titleWrapper}>
                  <Text style={styles.modalTitle} numberOfLines={1}>
                    {isEditing ? 'Edit Garment' : product.name}
                  </Text>
                  <View style={styles.headerBadgeRow}>
                    <View style={styles.skuBadge}>
                      <Text style={styles.skuText}>{product.sku}</Text>
                    </View>
                    <Text style={styles.modalSubtitle}>• {product.categoryLabel}</Text>
                  </View>
                </View>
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
              {!isEditing ? (
                <>
                  {/* Stock Status Hero Box */}
                  <View style={styles.heroBox}>
                    <View style={styles.heroBoxLeft}>
                      <Text style={styles.heroStockCount}>{product.stockQuantity}</Text>
                      <Text style={styles.heroStockUnit}>pieces in shop</Text>
                      <View
                        style={[
                          styles.stockBadge,
                          isOutOfStock
                            ? styles.stockBadgeOut
                            : isLowStock
                            ? styles.stockBadgeLow
                            : styles.stockBadgeHealthy,
                        ]}
                      >
                        <Text
                          style={[
                            styles.stockBadgeText,
                            isOutOfStock
                              ? styles.stockBadgeTextOut
                              : isLowStock
                              ? styles.stockBadgeTextLow
                              : styles.stockBadgeTextHealthy,
                          ]}
                        >
                          {isOutOfStock
                            ? 'Out of Stock'
                            : isLowStock
                            ? `Low Stock (<= ${product.lowStockThreshold})`
                            : 'Healthy Stock'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.heroBoxRight}>
                      <Pressable
                        onPress={() => {
                          onClose();
                          onAdjustStock(product);
                        }}
                        style={styles.heroAdjustBtn}
                        android_ripple={{ color: 'rgba(112, 45, 67, 0.15)' }}
                      >
                        <Ionicons name="swap-horizontal" size={18} color={Colors.white} />
                        <Text style={styles.heroAdjustBtnText}>Adjust Stock</Text>
                      </Pressable>

                      {onQuickSell && (
                        <Pressable
                          onPress={() => {
                            if (!isOutOfStock) {
                              onQuickSell(product);
                            }
                          }}
                          disabled={isOutOfStock}
                          style={[
                            styles.heroSellBtn,
                            isOutOfStock && styles.heroSellBtnDisabled,
                          ]}
                          android_ripple={{ color: 'rgba(43, 122, 83, 0.15)' }}
                        >
                          <Ionicons
                            name="cart-outline"
                            size={16}
                            color={isOutOfStock ? Colors.textMuted : Colors.successText}
                          />
                          <Text
                            style={[
                              styles.heroSellBtnText,
                              isOutOfStock && styles.heroSellBtnTextDisabled,
                            ]}
                          >
                            Quick Sell (-1)
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  </View>

                  {/* Financial Breakdown Card */}
                  <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>Price & Profit Margins</Text>
                    <View style={styles.financialRow}>
                      <View style={styles.finCol}>
                        <Text style={styles.finLabel}>Selling Price</Text>
                        <Text style={styles.finValuePrimary}>₹{product.sellingPrice}</Text>
                      </View>

                      <View style={styles.finDivider} />

                      <View style={styles.finCol}>
                        <Text style={styles.finLabel}>Cost Price</Text>
                        <Text style={styles.finValue}>₹{product.costPrice || 0}</Text>
                      </View>

                      <View style={styles.finDivider} />

                      <View style={styles.finCol}>
                        <Text style={styles.finLabel}>Profit / Piece</Text>
                        <Text style={styles.finValueSuccess}>
                          ₹{profitPerPiece} ({marginPercent}%)
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Garment Details Card */}
                  <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>Garment Details</Text>

                    {/* Sizes */}
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Available Sizes</Text>
                      <View style={styles.sizesRow}>
                        {product.sizes?.map((size, idx) => (
                          <View key={idx} style={styles.sizeChip}>
                            <Text style={styles.sizeChipText}>{size}</Text>
                          </View>
                        ))}
                      </View>
                    </View>

                    {/* Fabric & Color */}
                    {(product.fabric || product.color) && (
                      <View style={styles.detailRow}>
                        {product.fabric && (
                          <View style={styles.detailCol}>
                            <Text style={styles.detailLabel}>Fabric</Text>
                            <Text style={styles.detailValue}>{product.fabric}</Text>
                          </View>
                        )}
                        {product.color && (
                          <View style={styles.detailCol}>
                            <Text style={styles.detailLabel}>Color</Text>
                            <Text style={styles.detailValue}>{product.color}</Text>
                          </View>
                        )}
                      </View>
                    )}

                    {/* Description / Notes */}
                    {product.description && (
                      <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Shop Notes</Text>
                        <Text style={styles.descriptionText}>{product.description}</Text>
                      </View>
                    )}

                    {/* Low Stock Alert Setting */}
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Low Stock Alert Setting</Text>
                      <Text style={styles.detailValue}>
                        Warning triggers when {product.lowStockThreshold} or fewer pieces remain.
                      </Text>
                    </View>

                    {/* Added Date */}
                    {formattedDate ? (
                      <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Added to Shop</Text>
                        <Text style={styles.detailValue}>{formattedDate}</Text>
                      </View>
                    ) : null}
                  </View>

                  {/* Edit & Remove Actions */}
                  <View style={styles.bottomButtonsRow}>
                    <Pressable
                      onPress={() => setIsEditing(true)}
                      style={styles.editBtn}
                      android_ripple={{ color: 'rgba(112, 45, 67, 0.1)' }}
                    >
                      <Ionicons name="create-outline" size={18} color={Colors.burgundy} />
                      <Text style={styles.editBtnText}>Edit Details</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => setShowDeleteConfirm(true)}
                      style={styles.deleteBtn}
                      android_ripple={{ color: 'rgba(192, 55, 55, 0.1)' }}
                    >
                      <Ionicons name="trash-outline" size={18} color={Colors.error} />
                      <Text style={styles.deleteBtnText}>Remove</Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                /* Edit Mode Form */
                <>
                  <AppInput
                    label="Garment / Product Name *"
                    value={name}
                    onChangeText={setName}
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
                            style={[
                              styles.categoryCard,
                              isSelected && styles.categoryCardSelected,
                            ]}
                          >
                            <Ionicons
                              name={cat.icon}
                              size={16}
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

                  {/* Pricing */}
                  <View style={styles.rowTwoCols}>
                    <View style={styles.col}>
                      <AppInput
                        label="Purchase Cost (₹)"
                        value={costPrice}
                        onChangeText={setCostPrice}
                        keyboardType="numeric"
                        isCurrency
                      />
                    </View>
                    <View style={styles.col}>
                      <AppInput
                        label="Selling Price (₹) *"
                        value={sellingPrice}
                        onChangeText={setSellingPrice}
                        keyboardType="numeric"
                        isCurrency
                      />
                    </View>
                  </View>

                  {/* Low Stock Alert Threshold */}
                  <View style={styles.fieldSection}>
                    <Text style={styles.fieldLabel}>Low Stock Alert Threshold</Text>
                    <View style={styles.stepperContainer}>
                      <Pressable
                        onPress={() => setLowStockThreshold(Math.max(1, lowStockThreshold - 1))}
                        style={styles.stepperBtn}
                      >
                        <Ionicons name="remove" size={20} color={Colors.burgundy} />
                      </Pressable>
                      <View style={styles.stepperValueContainer}>
                        <Text style={styles.stepperValueText}>{lowStockThreshold}</Text>
                        <Text style={styles.stepperUnitText}>pieces</Text>
                      </View>
                      <Pressable
                        onPress={() => setLowStockThreshold(lowStockThreshold + 1)}
                        style={styles.stepperBtn}
                      >
                        <Ionicons name="add" size={20} color={Colors.burgundy} />
                      </Pressable>
                    </View>
                  </View>

                  {/* Sizes */}
                  <View style={styles.fieldSection}>
                    <Text style={styles.fieldLabel}>Available Sizes</Text>
                    <View style={styles.sizesRow}>
                      {STANDARD_SIZES.map((size) => {
                        const isSelected = selectedSizes.includes(size);
                        return (
                          <Pressable
                            key={size}
                            onPress={() => toggleSize(size)}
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
                        label="Color"
                        value={color}
                        onChangeText={setColor}
                      />
                    </View>
                    <View style={styles.col}>
                      <AppInput
                        label="Fabric"
                        value={fabric}
                        onChangeText={setFabric}
                      />
                    </View>
                  </View>

                  {/* Description */}
                  <AppInput
                    label="Description / Notes"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={2}
                  />

                  {/* Edit Actions Footer */}
                  <View style={styles.editActionFooter}>
                    <AppButton
                      title="Cancel"
                      variant="outline"
                      onPress={() => setIsEditing(false)}
                      style={styles.editCancelBtn}
                    />
                    <AppButton
                      title="Save Changes"
                      variant="primary"
                      loading={updateProductMutation.isPending}
                      onPress={handleUpdate}
                      style={styles.editSaveBtn}
                    />
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>

      {/* Delete Confirmation */}
      <ConfirmDialog
        visible={showDeleteConfirm}
        title="Remove Garment from Stock?"
        message={`Are you sure you want to remove "${product.name}" (${product.sku}) from the inventory list?`}
        confirmTitle="Yes, remove"
        cancelTitle="Keep in stock"
        isDestructive
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.burgundySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm + 4,
  },
  titleWrapper: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.burgundyDark,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 6,
  },
  skuBadge: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  skuText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  modalSubtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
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
    paddingBottom: Spacing.xl,
  },
  heroBox: {
    flexDirection: 'row',
    backgroundColor: Colors.burgundySoft,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  heroBoxLeft: {
    alignItems: 'flex-start',
  },
  heroStockCount: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.burgundyDark,
    lineHeight: 36,
  },
  heroStockUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Layout.borderRadiusPill,
  },
  stockBadgeHealthy: {
    backgroundColor: Colors.successBackground,
  },
  stockBadgeLow: {
    backgroundColor: Colors.warningBackground,
  },
  stockBadgeOut: {
    backgroundColor: Colors.errorBackground,
  },
  stockBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  stockBadgeTextHealthy: {
    color: Colors.successText,
  },
  stockBadgeTextLow: {
    color: Colors.warningText,
  },
  stockBadgeTextOut: {
    color: Colors.errorText,
  },
  heroBoxRight: {
    gap: 8,
  },
  heroAdjustBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.burgundy,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusSmall,
    gap: 6,
  },
  heroAdjustBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.white,
  },
  heroSellBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successBackground,
    borderWidth: 1,
    borderColor: '#C6E8D5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Layout.borderRadiusSmall,
    gap: 6,
  },
  heroSellBtnDisabled: {
    backgroundColor: Colors.surfaceMuted,
    borderColor: Colors.border,
  },
  heroSellBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.successText,
  },
  heroSellBtnTextDisabled: {
    color: Colors.textMuted,
  },
  sectionCard: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },
  financialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  finCol: {
    flex: 1,
    alignItems: 'center',
  },
  finLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '600',
    marginBottom: 2,
  },
  finValuePrimary: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.burgundyDark,
  },
  finValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
  },
  finValueSuccess: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.successText,
  },
  finDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.border,
  },
  detailItem: {
    marginTop: Spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    marginTop: Spacing.sm,
    gap: Spacing.md,
  },
  detailCol: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: Colors.textDark,
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: 13,
    color: Colors.textDark,
    lineHeight: 18,
  },
  sizesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  sizeChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sizeChipSelected: {
    backgroundColor: Colors.burgundySoft,
    borderColor: Colors.burgundy,
  },
  sizeChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  sizeChipTextSelected: {
    color: Colors.burgundy,
    fontWeight: '700',
  },
  bottomButtonsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: Layout.borderRadiusSmall,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  editBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.burgundy,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    height: 48,
    borderRadius: Layout.borderRadiusSmall,
    backgroundColor: Colors.errorBackground,
    borderWidth: 1,
    borderColor: '#F6C8C8',
    gap: 6,
  },
  deleteBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.error,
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
    paddingVertical: 10,
    paddingHorizontal: 10,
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
    fontSize: 12,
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
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusSmall,
    borderWidth: 1,
    borderColor: Colors.border,
    height: 50,
    overflow: 'hidden',
  },
  stepperBtn: {
    width: 50,
    height: 50,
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
    fontSize: 18,
    fontWeight: '800',
    color: Colors.burgundyDark,
  },
  stepperUnitText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  editActionFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  editCancelBtn: {
    flex: 1,
  },
  editSaveBtn: {
    flex: 2,
  },
});
