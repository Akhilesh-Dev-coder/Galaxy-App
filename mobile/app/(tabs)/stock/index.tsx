import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useProducts,
  useProductSummary,
  useAdjustStock,
} from '../../../src/hooks/useProducts';
import { ProductData, ProductCategory } from '../../../src/api/product.api';
import {
  ScreenWrapper,
  EmptyState,
  AppButton,
  ProductCard,
  AddProductModal,
  AdjustStockModal,
  ProductDetailModal,
  ConfirmDialog,
} from '../../../src/components';
import { Colors, Spacing, Typography, Layout } from '../../../src/constants';

interface CategoryTab {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const CATEGORY_TABS: CategoryTab[] = [
  { key: 'all', label: 'All Items', icon: 'apps-outline' },
  { key: 'kurti', label: 'Kurtis', icon: 'shirt-outline' },
  { key: 'saree', label: 'Sarees', icon: 'sparkles-outline' },
  { key: 'dress', label: 'Dresses', icon: 'ribbon-outline' },
  { key: 'nightwear', label: 'Nightwear', icon: 'moon-outline' },
  { key: 'bottoms', label: 'Bottoms', icon: 'layers-outline' },
  { key: 'dupatta', label: 'Dupattas', icon: 'color-palette-outline' },
  { key: 'accessory', label: 'Accessories', icon: 'watch-outline' },
  { key: 'other', label: 'Other', icon: 'pricetag-outline' },
];

export default function StockScreen() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showOnlyLowStock, setShowOnlyLowStock] = useState<boolean>(false);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [adjustTargetProduct, setAdjustTargetProduct] = useState<ProductData | null>(null);
  const [detailTargetProduct, setDetailTargetProduct] = useState<ProductData | null>(null);
  const [quickSellProduct, setQuickSellProduct] = useState<ProductData | null>(null);

  // Fetch summary and products list
  const { data: summaryData } = useProductSummary();
  const summary = summaryData?.summary || {
    totalProductsCount: 0,
    totalPiecesInStock: 0,
    totalCostValuation: 0,
    totalRetailValuation: 0,
    potentialProfit: 0,
    lowStockCount: 0,
  };

  const queryParams: { category?: string; search?: string; isLowStock?: string } = {};
  if (selectedCategory !== 'all') {
    queryParams.category = selectedCategory;
  }
  if (search.trim()) {
    queryParams.search = search.trim();
  }
  if (showOnlyLowStock) {
    queryParams.isLowStock = 'true';
  }

  const { data, isLoading, refetch } = useProducts(queryParams);
  const products = data?.products || [];

  const adjustStockMutation = useAdjustStock();

  const handleQuickSell = async (product: ProductData) => {
    if (product.stockQuantity <= 0) return;
    try {
      await adjustStockMutation.mutateAsync({
        id: product._id,
        payload: {
          action: 'decrement',
          quantity: 1,
          reason: 'Sold to walk-in customer',
        },
      });
      setQuickSellProduct(null);
    } catch (err) {
      console.error('Quick sell error:', err);
    }
  };

  const getEmptyStateConfig = () => {
    if (search.trim()) {
      return {
        iconName: 'search-outline' as keyof typeof Ionicons.glyphMap,
        title: 'No Matching Garments',
        description: `No items matched "${search}". Try searching another name, fabric, or color.`,
        actionTitle: 'Clear Search',
        onAction: () => setSearch(''),
      };
    }
    if (showOnlyLowStock) {
      return {
        iconName: 'checkmark-circle-outline' as keyof typeof Ionicons.glyphMap,
        title: 'No Low Stock Garments! 🎉',
        description: 'Every product currently has healthy inventory above its warning threshold.',
        actionTitle: 'View All Stock',
        onAction: () => setShowOnlyLowStock(false),
      };
    }
    if (selectedCategory !== 'all') {
      const activeLabel = CATEGORY_TABS.find((t) => t.key === selectedCategory)?.label || 'category';
      return {
        iconName: 'shirt-outline' as keyof typeof Ionicons.glyphMap,
        title: `No ${activeLabel} in Stock`,
        description: `You have not added any ${activeLabel.toLowerCase()} to your ready-made inventory yet.`,
        actionTitle: `Add ${activeLabel}`,
        onAction: () => setIsAddModalOpen(true),
      };
    }
    return {
      iconName: 'shirt-outline' as keyof typeof Ionicons.glyphMap,
      title: 'Ready-Made Stock is Empty',
      description:
        "Track your boutique's ready-made kurtis, sarees, nightwear, sizes, and quantities all in one place.",
      actionTitle: '+ Add First Garment',
      onAction: () => setIsAddModalOpen(true),
    };
  };

  const emptyConfig = getEmptyStateConfig();

  return (
    <ScreenWrapper
      headerTitle="Ready-Made Stock"
      headerSubtitle={`${summary.totalPiecesInStock} pieces in shop • ₹${summary.totalRetailValuation.toLocaleString('en-IN')} retail value`}
    >
      {/* Top Search & Add Row */}
      <View style={styles.topContainer}>
        <View style={[styles.searchWrapper, Layout.cardShadow]}>
          <Ionicons name="search" size={20} color={Colors.textMuted} style={styles.searchIcon} />
          <TextInput
            placeholder="Search kurtis, SKU, fabric, color..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable
              onPress={() => setSearch('')}
              android_ripple={{ color: 'rgba(112, 45, 67, 0.15)', borderless: true, radius: 16 }}
              style={styles.clearBtn}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </Pressable>
          )}
        </View>

        <AppButton
          title="+ Add Garment"
          onPress={() => setIsAddModalOpen(true)}
          variant="primary"
          style={styles.addBtn}
        />
      </View>

      {/* Hero Financial & Stock Metrics Bar */}
      <View style={styles.metricsBarContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.metricsScrollContent}
        >
          {/* Metric 1: Total Pieces */}
          <View style={[styles.metricCard, Layout.cardShadow]}>
            <View style={styles.metricHeader}>
              <Ionicons name="cube-outline" size={14} color={Colors.burgundy} />
              <Text style={styles.metricLabel}>Total Pieces</Text>
            </View>
            <Text style={styles.metricValue}>{summary.totalPiecesInStock}</Text>
          </View>

          {/* Metric 2: Styles / Varieties */}
          <View style={[styles.metricCard, Layout.cardShadow]}>
            <View style={styles.metricHeader}>
              <Ionicons name="shirt-outline" size={14} color={Colors.burgundy} />
              <Text style={styles.metricLabel}>Garment Styles</Text>
            </View>
            <Text style={styles.metricValue}>{summary.totalProductsCount}</Text>
          </View>

          {/* Metric 3: Retail Valuation */}
          <View style={[styles.metricCard, Layout.cardShadow]}>
            <View style={styles.metricHeader}>
              <Ionicons name="cash-outline" size={14} color={Colors.burgundy} />
              <Text style={styles.metricLabel}>Total Retail Value</Text>
            </View>
            <Text style={styles.metricValue}>
              ₹{summary.totalRetailValuation.toLocaleString('en-IN')}
            </Text>
          </View>

          {/* Metric 4: Potential Profit */}
          <View style={[styles.metricCard, Layout.cardShadow]}>
            <View style={styles.metricHeader}>
              <Ionicons name="trending-up-outline" size={14} color={Colors.success} />
              <Text style={styles.metricLabel}>Potential Profit</Text>
            </View>
            <Text style={[styles.metricValue, { color: Colors.successText }]}>
              ₹{summary.potentialProfit.toLocaleString('en-IN')}
            </Text>
          </View>
        </ScrollView>
      </View>

      {/* Low Stock Warning Alert Banner (if any) */}
      {summary.lowStockCount > 0 && (
        <Pressable
          onPress={() => setShowOnlyLowStock(!showOnlyLowStock)}
          android_ripple={{ color: 'rgba(183, 121, 31, 0.15)' }}
          style={[
            styles.lowStockBanner,
            showOnlyLowStock && styles.lowStockBannerActive,
          ]}
        >
          <View style={styles.lowStockIconCircle}>
            <Ionicons name="warning" size={16} color={Colors.warningText} />
          </View>
          <View style={styles.lowStockTextContainer}>
            <Text style={styles.lowStockTitle}>
              {summary.lowStockCount} {summary.lowStockCount === 1 ? 'garment is' : 'garments are'} low in stock!
            </Text>
            <Text style={styles.lowStockSubtitle}>
              {showOnlyLowStock ? 'Showing low stock items only (Tap to see all)' : 'Tap to filter and reorder'}
            </Text>
          </View>
          <Ionicons
            name={showOnlyLowStock ? 'checkbox' : 'chevron-forward'}
            size={18}
            color={Colors.warningText}
          />
        </Pressable>
      )}

      {/* Category Tabs Carousel */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScrollContent}
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = selectedCategory === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setSelectedCategory(tab.key)}
                android_ripple={{ color: 'rgba(112, 45, 67, 0.1)' }}
                style={[
                  styles.tabChip,
                  isActive && styles.tabChipActive,
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={14}
                  color={isActive ? Colors.white : Colors.textDark}
                />
                <Text
                  style={[
                    styles.tabChipText,
                    isActive && styles.tabChipTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Product List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.burgundy} />
          <Text style={styles.loadingText}>Loading ready-made stock...</Text>
        </View>
      ) : products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <EmptyState
            iconName={emptyConfig.iconName}
            title={emptyConfig.title}
            description={emptyConfig.description}
            actionTitle={emptyConfig.actionTitle}
            onActionPress={emptyConfig.onAction}
          />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={(prod) => setDetailTargetProduct(prod)}
              onAdjustStock={(prod) => setAdjustTargetProduct(prod)}
              onQuickSell={(prod) => setQuickSellProduct(prod)}
              isSelling={adjustStockMutation.isPending && quickSellProduct?._id === item._id}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={isLoading}
          onRefresh={refetch}
        />
      )}

      {/* Modals */}
      <AddProductModal
        visible={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => refetch()}
      />

      <AdjustStockModal
        product={adjustTargetProduct}
        visible={!!adjustTargetProduct}
        onClose={() => setAdjustTargetProduct(null)}
        onSuccess={() => {
          refetch();
          setAdjustTargetProduct(null);
        }}
      />

      <ProductDetailModal
        product={detailTargetProduct}
        visible={!!detailTargetProduct}
        onClose={() => setDetailTargetProduct(null)}
        onAdjustStock={(prod) => {
          setDetailTargetProduct(null);
          setAdjustTargetProduct(prod);
        }}
        onQuickSell={(prod) => setQuickSellProduct(prod)}
      />

      {/* Quick Sell Confirmation Dialog */}
      <ConfirmDialog
        visible={!!quickSellProduct}
        title="Record Sale (-1 Piece)?"
        message={`Confirm sale of 1 piece of "${quickSellProduct?.name}" for ₹${quickSellProduct?.sellingPrice}? Shop stock will become ${Math.max(0, (quickSellProduct?.stockQuantity || 1) - 1)} pieces.`}
        confirmTitle="Yes, record sale"
        cancelTitle="Cancel"
        onConfirm={() => {
          if (quickSellProduct) {
            handleQuickSell(quickSellProduct);
          }
        }}
        onCancel={() => setQuickSellProduct(null)}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusSmall,
    paddingHorizontal: Spacing.sm + 4,
    height: 50,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.textDark,
    height: '100%',
  },
  clearBtn: {
    padding: 4,
  },
  addBtn: {
    height: 50,
    paddingHorizontal: 16,
  },
  metricsBarContainer: {
    marginVertical: Spacing.xs,
  },
  metricsScrollContent: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    paddingBottom: 4,
  },
  metricCard: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusSmall,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    minWidth: 110,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.burgundyDark,
  },
  lowStockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningBackground,
    borderWidth: 1,
    borderColor: '#F6DFB3',
    borderRadius: Layout.borderRadiusSmall,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
    padding: Spacing.sm + 2,
    gap: Spacing.sm,
  },
  lowStockBannerActive: {
    backgroundColor: '#FDECC8',
    borderColor: Colors.warning,
  },
  lowStockIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FBE6BE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lowStockTextContainer: {
    flex: 1,
  },
  lowStockTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.warningText,
  },
  lowStockSubtitle: {
    fontSize: 11,
    color: Colors.warningText,
    marginTop: 1,
  },
  tabsWrapper: {
    marginVertical: Spacing.xs,
  },
  tabsScrollContent: {
    paddingHorizontal: Spacing.md,
    gap: 6,
    paddingVertical: Spacing.xs,
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 5,
  },
  tabChipActive: {
    backgroundColor: Colors.burgundy,
    borderColor: Colors.burgundy,
  },
  tabChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textDark,
  },
  tabChipTextActive: {
    color: Colors.white,
    fontWeight: '700',
  },
  loadingContainer: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: Spacing.sm,
    fontSize: 14,
    color: Colors.textMuted,
  },
  emptyContainer: {
    paddingVertical: Spacing.xl,
  },
  listContent: {
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.xxl + 20,
  },
});
