import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProductData, ProductCategory } from '../../api/product.api';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface ProductCardProps {
  product: ProductData;
  onPress: (product: ProductData) => void;
  onAdjustStock: (product: ProductData) => void;
  onQuickSell?: (product: ProductData) => void;
  isSelling?: boolean;
}

export const getCategoryIcon = (category: ProductCategory): keyof typeof Ionicons.glyphMap => {
  switch (category) {
    case 'kurti':
      return 'shirt-outline';
    case 'saree':
      return 'sparkles-outline';
    case 'dress':
      return 'ribbon-outline';
    case 'nightwear':
      return 'moon-outline';
    case 'bottoms':
      return 'layers-outline';
    case 'dupatta':
      return 'color-palette-outline';
    case 'accessory':
      return 'watch-outline';
    case 'other':
    default:
      return 'pricetag-outline';
  }
};

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onAdjustStock,
  onQuickSell,
  isSelling = false,
}) => {
  const isOutOfStock = product.stockQuantity === 0;
  const isLowStock = !isOutOfStock && product.stockQuantity <= product.lowStockThreshold;

  const profitPerPiece = Math.max(0, product.sellingPrice - (product.costPrice || 0));
  const marginPercent =
    product.sellingPrice > 0 ? Math.round((profitPerPiece / product.sellingPrice) * 100) : 0;

  return (
    <View style={[styles.cardWrapper, Layout.cardShadow]}>
      <Pressable
        onPress={() => onPress(product)}
        android_ripple={{ color: 'rgba(112, 45, 67, 0.08)' }}
        style={styles.cardContent}
      >
        {/* Top Header Row */}
        <View style={styles.topRow}>
          <View style={styles.leftInfo}>
            <View style={styles.categoryIconCircle}>
              <Ionicons
                name={getCategoryIcon(product.category)}
                size={20}
                color={Colors.burgundy}
              />
            </View>

            <View style={styles.titleWrapper}>
              <View style={styles.nameSkuRow}>
                <Text style={styles.nameText} numberOfLines={1}>
                  {product.name}
                </Text>
              </View>
              <View style={styles.skuCategoryRow}>
                <View style={styles.skuBadge}>
                  <Text style={styles.skuText}>{product.sku}</Text>
                </View>
                <Text style={styles.categoryLabelText}>• {product.categoryLabel}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Financial & Stock Details */}
        <View style={styles.detailsRow}>
          <View style={styles.priceContainer}>
            <Text style={styles.sellingPriceText}>₹{product.sellingPrice}</Text>
            {product.costPrice > 0 && (
              <Text style={styles.costProfitText}>
                Cost: ₹{product.costPrice} • Profit: ₹{profitPerPiece} ({marginPercent}%)
              </Text>
            )}
          </View>

          {/* Stock Status Badge */}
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
            <Ionicons
              name={
                isOutOfStock
                  ? 'alert-circle'
                  : isLowStock
                  ? 'warning-outline'
                  : 'cube-outline'
              }
              size={13}
              color={
                isOutOfStock
                  ? Colors.errorText
                  : isLowStock
                  ? Colors.warningText
                  : Colors.successText
              }
            />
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
                ? `Low Stock (${product.stockQuantity})`
                : `${product.stockQuantity} in stock`}
            </Text>
          </View>
        </View>

        {/* Sizes and Details Pills */}
        <View style={styles.chipsRow}>
          {product.sizes && product.sizes.length > 0 && (
            <View style={styles.sizesPillsWrapper}>
              {product.sizes.map((size, idx) => (
                <View key={idx} style={styles.sizePill}>
                  <Text style={styles.sizePillText}>{size}</Text>
                </View>
              ))}
            </View>
          )}

          {!!product.fabric && (
            <View style={styles.fabricPill}>
              <Ionicons name="sparkles-outline" size={11} color={Colors.textSecondary} />
              <Text style={styles.attributePillText}>{product.fabric}</Text>
            </View>
          )}

          {!!product.color && (
            <View style={styles.colorPill}>
              <View style={[styles.colorDot, { backgroundColor: Colors.burgundy }]} />
              <Text style={styles.attributePillText}>{product.color}</Text>
            </View>
          )}
        </View>

        <View style={styles.divider} />

        {/* Quick Action Footer Buttons */}
        <View style={styles.actionFooter}>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onAdjustStock(product);
            }}
            android_ripple={{ color: 'rgba(112, 45, 67, 0.12)' }}
            style={styles.adjustButton}
          >
            <Ionicons name="swap-horizontal" size={16} color={Colors.burgundy} />
            <Text style={styles.adjustButtonText}>Adjust Stock</Text>
          </Pressable>

          {onQuickSell && (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                if (!isOutOfStock && !isSelling) {
                  onQuickSell(product);
                }
              }}
              disabled={isOutOfStock || isSelling}
              android_ripple={{ color: 'rgba(43, 122, 83, 0.2)' }}
              style={[
                styles.quickSellButton,
                isOutOfStock && styles.quickSellButtonDisabled,
              ]}
            >
              {isSelling ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <>
                  <Ionicons
                    name="cart-outline"
                    size={16}
                    color={isOutOfStock ? Colors.textMuted : Colors.white}
                  />
                  <Text
                    style={[
                      styles.quickSellButtonText,
                      isOutOfStock && styles.quickSellButtonTextDisabled,
                    ]}
                  >
                    -1 Sold
                  </Text>
                </>
              )}
            </Pressable>
          )}
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusMedium,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  cardContent: {
    padding: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.burgundySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm + 4,
  },
  titleWrapper: {
    flex: 1,
  },
  nameSkuRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nameText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
    flex: 1,
  },
  skuCategoryRow: {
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
    letterSpacing: 0.5,
  },
  categoryLabelText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: Spacing.sm + 4,
  },
  priceContainer: {
    flex: 1,
  },
  sellingPriceText: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.burgundyDark,
    letterSpacing: 0.3,
  },
  costProfitText: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: Layout.borderRadiusPill,
    gap: 4,
  },
  stockBadgeHealthy: {
    backgroundColor: Colors.successBackground,
    borderWidth: 1,
    borderColor: '#C6E8D5',
  },
  stockBadgeLow: {
    backgroundColor: Colors.warningBackground,
    borderWidth: 1,
    borderColor: '#F6DFB3',
  },
  stockBadgeOut: {
    backgroundColor: Colors.errorBackground,
    borderWidth: 1,
    borderColor: '#F6C8C8',
  },
  stockBadgeText: {
    fontSize: 12,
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
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: Spacing.sm + 2,
    alignItems: 'center',
  },
  sizesPillsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  sizePill: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  sizePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  fabricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.champagneLight,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.champagne,
    gap: 3,
  },
  colorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  colorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  attributePillText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.sm + 4,
  },
  actionFooter: {
    flexDirection: 'row',
    gap: Spacing.sm + 2,
    alignItems: 'center',
  },
  adjustButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: Layout.borderRadiusSmall,
    backgroundColor: Colors.burgundySoft,
    gap: 6,
  },
  adjustButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.burgundy,
  },
  quickSellButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    paddingHorizontal: 16,
    borderRadius: Layout.borderRadiusSmall,
    backgroundColor: Colors.success,
    gap: 6,
  },
  quickSellButtonDisabled: {
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickSellButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.white,
  },
  quickSellButtonTextDisabled: {
    color: Colors.textMuted,
  },
});
