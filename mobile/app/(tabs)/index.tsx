import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { useStitchingSummary } from '../../src/hooks/useStitching';
import { useProductSummary } from '../../src/hooks/useProducts';
import { ConfirmDialog } from '../../src/components';
import { NewOrderModal } from '../../src/components/stitching/NewOrderModal';
import { AddCustomerModal } from '../../src/components/customers/AddCustomerModal';
import { RecordExpenseModal } from '../../src/components/money/RecordExpenseModal';
import { Colors, Spacing, Typography, Layout } from '../../src/constants';

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout, isOfflineMode } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Live Stitching & Financial Summary from Backend
  const { data: summaryData } = useStitchingSummary();
  const summary = summaryData?.summary || {
    stitchingIncomeToday: 0,
    inProgressCount: 0,
    readyForCollectionCount: 0,
    pendingBalanceTotal: 0,
    overdueCount: 0,
    activeOrdersCount: 0,
  };

  // Live Ready-Made Stock Summary from Backend
  const { data: stockSummaryData } = useProductSummary();
  const stockSummary = stockSummaryData?.summary || {
    totalProductsCount: 0,
    totalPiecesInStock: 0,
    totalCostValuation: 0,
    totalRetailValuation: 0,
    potentialProfit: 0,
    lowStockCount: 0,
  };

  // Friendly date formatted in Indian style
  const todayDateString = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date());

  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? 'Good morning'
      : currentHour < 17
      ? 'Good afternoon'
      : 'Good evening';

  const ownerFirstName = user?.name ? user.name.split(' ')[0] : 'there';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      {/* Symmetric Top Header Bar */}
      <View style={styles.headerBar}>
        <View style={styles.headerLeft}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarLetter}>
              {ownerFirstName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.greetingText}>
              {greeting}, {ownerFirstName}
            </Text>
            <View style={styles.businessRow}>
              <Text style={styles.businessNameText} numberOfLines={1}>
                {user?.businessName || 'Galaxy Boutique'}
              </Text>
              {isOfflineMode ? (
                <View style={styles.standalonePill}>
                  <Text style={styles.standalonePillText}>Offline Mode</Text>
                </View>
              ) : (
                <View style={styles.connectedPill}>
                  <View style={styles.connectedDot} />
                  <Text style={styles.connectedPillText}>Shop Live</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.datePill}>
            <Ionicons name="calendar-outline" size={13} color={Colors.burgundyDark} />
            <Text style={styles.datePillText}>{todayDateString}</Text>
          </View>

          <Pressable
            onPress={() => setShowLogoutConfirm(true)}
            android_ripple={{ color: 'rgba(112, 45, 67, 0.15)', borderless: true, radius: 20 }}
            style={styles.logoutButton}
            hitSlop={8}
            accessibilityLabel="Sign out"
          >
            <Ionicons name="log-out-outline" size={20} color={Colors.burgundy} />
          </Pressable>
        </View>
      </View>

      {/* Main Scroll Content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        scrollEventThrottle={16}
        removeClippedSubviews={Platform.OS === 'android'}
      >
        {/* 1. Self-Contained Burgundy Hero Card (Live Real-Time Data) */}
        <View style={[styles.heroCard, Layout.cardShadow]}>
          <View style={styles.heroCardHeader}>
            <View style={styles.liveBadge}>
              <View style={styles.liveIndicatorDot} />
              <Text style={styles.liveBadgeText}>TODAY'S COLLECTIONS</Text>
            </View>
            <View style={styles.rupeePill}>
              <Text style={styles.rupeePillText}>INR (₹)</Text>
            </View>
          </View>

          <View style={styles.heroAmountRow}>
            <Text style={styles.heroAmountText}>
              ₹{summary.stitchingIncomeToday}
            </Text>
          </View>

          <View style={styles.heroCardDivider} />

          <View style={styles.heroBreakdownRow}>
            <View style={styles.breakdownItem}>
              <View style={styles.breakdownHeader}>
                <Ionicons name="cut" size={14} color={Colors.champagne} />
                <Text style={styles.breakdownTitle}>Stitching</Text>
              </View>
              <Text style={styles.breakdownNumber}>
                ₹{summary.stitchingIncomeToday}
              </Text>
            </View>

            <View style={styles.breakdownDivider} />

            <View style={styles.breakdownItem}>
              <View style={styles.breakdownHeader}>
                <Ionicons name="shirt-outline" size={14} color={Colors.champagne} />
                <Text style={styles.breakdownTitle}>Ready-Made Stock</Text>
              </View>
              <Text style={styles.breakdownNumber}>
                {stockSummary.totalPiecesInStock} pcs
              </Text>
            </View>
          </View>
        </View>

        {/* 2. Quick Actions Header */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <Text style={styles.sectionHint}>Tap to start</Text>
        </View>

        {/* Symmetric 2x2 Action Grid */}
        <View style={styles.gridContainer}>
          {/* Row 1 */}
          <View style={styles.gridRow}>
            <View style={[styles.gridCardWrapper, Layout.cardShadow]}>
              <Pressable
                onPress={() => setIsNewOrderOpen(true)}
                android_ripple={{ color: 'rgba(112, 45, 67, 0.1)' }}
                style={styles.gridCard}
              >
                <View style={[styles.iconCapsule, { backgroundColor: Colors.burgundySoft }]}>
                  <Ionicons name="cut" size={24} color={Colors.burgundy} />
                </View>
                <Text style={styles.cardMainTitle}>New Stitching</Text>
                <Text style={styles.cardSubTitle}>Measurements & order</Text>
                <View style={styles.arrowContainer}>
                  <Ionicons name="arrow-forward" size={14} color={Colors.burgundy} />
                </View>
              </Pressable>
            </View>

            <View style={[styles.gridCardWrapper, Layout.cardShadow]}>
              <Pressable
                onPress={() => router.push('/(tabs)/stock')}
                android_ripple={{ color: 'rgba(183, 121, 31, 0.1)' }}
                style={styles.gridCard}
              >
                <View style={[styles.iconCapsule, { backgroundColor: Colors.champagneSoft }]}>
                  <Ionicons name="bag-check" size={24} color={Colors.burgundyDark} />
                </View>
                <Text style={styles.cardMainTitle}>Record Sale</Text>
                <Text style={styles.cardSubTitle}>Dress, kurti or saree</Text>
                <View style={styles.arrowContainer}>
                  <Ionicons name="arrow-forward" size={14} color={Colors.burgundyDark} />
                </View>
              </Pressable>
            </View>
          </View>

          {/* Row 2 */}
          <View style={styles.gridRow}>
            <View style={[styles.gridCardWrapper, Layout.cardShadow]}>
              <Pressable
                onPress={() => setIsAddCustomerOpen(true)}
                android_ripple={{ color: 'rgba(45, 107, 143, 0.1)' }}
                style={styles.gridCard}
              >
                <View style={[styles.iconCapsule, { backgroundColor: Colors.infoBackground }]}>
                  <Ionicons name="person-add" size={24} color={Colors.infoText} />
                </View>
                <Text style={styles.cardMainTitle}>Add Customer</Text>
                <Text style={styles.cardSubTitle}>Save phone & size</Text>
                <View style={styles.arrowContainer}>
                  <Ionicons name="arrow-forward" size={14} color={Colors.infoText} />
                </View>
              </Pressable>
            </View>

            <View style={[styles.gridCardWrapper, Layout.cardShadow]}>
              <Pressable
                onPress={() => setIsExpenseModalOpen(true)}
                android_ripple={{ color: 'rgba(183, 121, 31, 0.1)' }}
                style={styles.gridCard}
              >
                <View style={[styles.iconCapsule, { backgroundColor: Colors.warningBackground }]}>
                  <Ionicons name="receipt" size={24} color={Colors.warningText} />
                </View>
                <Text style={styles.cardMainTitle}>Record Expense</Text>
                <Text style={styles.cardSubTitle}>Threads, bills, costs</Text>
                <View style={styles.arrowContainer}>
                  <Ionicons name="arrow-forward" size={14} color={Colors.warningText} />
                </View>
              </Pressable>
            </View>
          </View>
        </View>

        {/* 3. Shop Operations Overview */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Shop Activity</Text>
          <Text style={styles.sectionHint}>Live status</Text>
        </View>

        <View style={[styles.activityContainer, Layout.cardShadow]}>
          {/* In Progress */}
          <Pressable
            onPress={() => router.push('/(tabs)/stitching')}
            android_ripple={{ color: 'rgba(112, 45, 67, 0.08)' }}
            style={styles.activityItem}
          >
            <View style={styles.activityItemLeft}>
              <View style={[styles.statusCapsule, { backgroundColor: Colors.infoBackground }]}>
                <Ionicons name="hourglass-outline" size={18} color={Colors.infoText} />
              </View>
              <View>
                <Text style={styles.activityItemTitle}>Stitching in progress</Text>
                <Text style={styles.activityItemSub}>Orders being worked on</Text>
              </View>
            </View>
            <View style={styles.badgePill}>
              <Text style={styles.badgePillText}>{summary.inProgressCount}</Text>
            </View>
          </Pressable>

          <View style={styles.itemDivider} />

          {/* Ready for Collection */}
          <Pressable
            onPress={() => router.push('/(tabs)/stitching')}
            android_ripple={{ color: 'rgba(43, 122, 83, 0.1)' }}
            style={styles.activityItem}
          >
            <View style={styles.activityItemLeft}>
              <View style={[styles.statusCapsule, { backgroundColor: Colors.successBackground }]}>
                <Ionicons name="checkmark-done" size={18} color={Colors.successText} />
              </View>
              <View>
                <Text style={styles.activityItemTitle}>Ready for collection</Text>
                <Text style={styles.activityItemSub}>Ready for customer pickup</Text>
              </View>
            </View>
            <View style={[styles.badgePill, { backgroundColor: Colors.successBackground }]}>
              <Text style={[styles.badgePillText, { color: Colors.successText }]}>
                {summary.readyForCollectionCount}
              </Text>
            </View>
          </Pressable>

          <View style={styles.itemDivider} />

          {/* Money to Collect */}
          <Pressable
            onPress={() => router.push('/(tabs)/customers')}
            android_ripple={{ color: 'rgba(183, 121, 31, 0.1)' }}
            style={styles.activityItem}
          >
            <View style={styles.activityItemLeft}>
              <View style={[styles.statusCapsule, { backgroundColor: Colors.warningBackground }]}>
                <Ionicons name="wallet-outline" size={18} color={Colors.warningText} />
              </View>
              <View>
                <Text style={styles.activityItemTitle}>Money still to collect</Text>
                <Text style={styles.activityItemSub}>Pending balance on orders</Text>
              </View>
            </View>
            <View style={[styles.badgePill, { backgroundColor: Colors.warningBackground }]}>
              <Text style={[styles.badgePillText, { color: Colors.warningText }]}>
                ₹{summary.pendingBalanceTotal}
              </Text>
            </View>
          </Pressable>

          {/* Low Stock Alert */}
          {stockSummary.lowStockCount > 0 && (
            <>
              <View style={styles.itemDivider} />
              <Pressable
                onPress={() => router.push('/(tabs)/stock')}
                android_ripple={{ color: 'rgba(183, 121, 31, 0.1)' }}
                style={styles.activityItem}
              >
                <View style={styles.activityItemLeft}>
                  <View style={[styles.statusCapsule, { backgroundColor: Colors.warningBackground }]}>
                    <Ionicons name="warning-outline" size={18} color={Colors.warningText} />
                  </View>
                  <View>
                    <Text style={styles.activityItemTitle}>Garments low in stock</Text>
                    <Text style={styles.activityItemSub}>Need wholesale reorder</Text>
                  </View>
                </View>
                <View style={[styles.badgePill, { backgroundColor: Colors.warningBackground }]}>
                  <Text style={[styles.badgePillText, { color: Colors.warningText }]}>
                    {stockSummary.lowStockCount}
                  </Text>
                </View>
              </Pressable>
            </>
          )}
        </View>

        {/* 4. Ready Status Banner */}
        <View style={styles.statusBanner}>
          <Ionicons name="sparkles" size={20} color={Colors.burgundy} />
          <View style={styles.statusBannerTextWrapper}>
            <Text style={styles.statusBannerTitle}>
              {summary.activeOrdersCount > 0
                ? `${summary.activeOrdersCount} Active Tailoring Orders`
                : 'Ready for Business'}
            </Text>
            <Text style={styles.statusBannerDesc}>
              {summary.activeOrdersCount > 0
                ? `${summary.readyForCollectionCount} ready for pickup, ₹${summary.pendingBalanceTotal} to collect.`
                : 'Tap "New Stitching" to take your first order or "Record Sale" for ready-made clothes.'}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* New Stitching Order Wizard */}
      <NewOrderModal
        visible={isNewOrderOpen}
        onClose={() => setIsNewOrderOpen(false)}
      />

      {/* Add Customer Modal */}
      <AddCustomerModal
        visible={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
      />

      {/* Record Expense Modal */}
      <RecordExpenseModal
        visible={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
      />

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        visible={showLogoutConfirm}
        title="Sign Out of Boutique?"
        message="Are you sure you want to sign out? You will need your password to log back in."
        confirmTitle="Yes, sign out"
        cancelTitle="Stay signed in"
        onConfirm={async () => {
          setShowLogoutConfirm(false);
          await logout();
        }}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.ivory,
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    backgroundColor: Colors.ivory,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.burgundy,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.champagne,
  },
  avatarLetter: {
    ...Typography.bodyBold,
    color: Colors.champagne,
    fontSize: 18,
  },
  headerTextContainer: {
    flex: 1,
  },
  greetingText: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 16,
  },
  businessNameText: {
    ...Typography.caption,
    color: Colors.burgundy,
    fontWeight: '600',
    fontSize: 13,
  },
  businessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 1,
  },
  standalonePill: {
    backgroundColor: Colors.champagneSoft,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: Colors.champagne,
  },
  standalonePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.burgundyDark,
  },
  connectedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successBackground,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: Layout.borderRadiusPill,
  },
  connectedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  connectedPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.successText,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.champagneSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Layout.borderRadiusPill,
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.champagne,
  },
  datePillText: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 12,
  },
  logoutButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl + 24,
  },
  heroCard: {
    backgroundColor: Colors.burgundy,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.burgundyDark,
    marginBottom: Spacing.xl,
  },
  heroCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3DD598',
  },
  liveBadgeText: {
    ...Typography.overline,
    color: Colors.champagne,
    fontSize: 11,
  },
  rupeePill: {
    backgroundColor: 'rgba(217, 190, 145, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Layout.borderRadiusPill,
  },
  rupeePillText: {
    ...Typography.captionBold,
    color: Colors.champagne,
    fontSize: 11,
  },
  heroAmountRow: {
    marginVertical: 4,
  },
  heroAmountText: {
    ...Typography.hero,
    color: Colors.textWhite,
    fontSize: 36,
  },
  heroCardDivider: {
    height: 1,
    backgroundColor: 'rgba(217, 190, 145, 0.25)',
    marginVertical: Spacing.md,
  },
  heroBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownItem: {
    flex: 1,
  },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  breakdownTitle: {
    ...Typography.caption,
    color: Colors.champagne,
    fontSize: 12,
  },
  breakdownNumber: {
    ...Typography.headerSmall,
    color: Colors.textWhite,
    fontSize: 18,
    marginTop: 2,
  },
  breakdownDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(217, 190, 145, 0.25)',
    marginHorizontal: Spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: Spacing.sm + 2,
  },
  sectionTitle: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 18,
  },
  sectionHint: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
  },
  gridContainer: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  gridRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  gridCardWrapper: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
  },
  gridCard: {
    padding: Spacing.md,
    minHeight: 124,
    justifyContent: 'space-between',
  },
  iconCapsule: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  cardMainTitle: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 15,
  },
  cardSubTitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  arrowContainer: {
    alignSelf: 'flex-end',
  },
  activityContainer: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.lg,
  },
  activityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  activityItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  statusCapsule: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityItemTitle: {
    ...Typography.bodyBold,
    fontSize: 15,
    color: Colors.textDark,
  },
  activityItemSub: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 1,
  },
  badgePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Layout.borderRadiusPill,
    backgroundColor: Colors.surfaceMuted,
  },
  badgePillText: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.textDark,
  },
  itemDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.sm + 2,
  },
  statusBanner: {
    flexDirection: 'row',
    backgroundColor: Colors.champagneLight,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.champagne,
    gap: Spacing.md,
    alignItems: 'center',
  },
  statusBannerTextWrapper: {
    flex: 1,
  },
  statusBannerTitle: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
    fontSize: 14,
  },
  statusBannerDesc: {
    ...Typography.caption,
    color: Colors.textDark,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },
});
