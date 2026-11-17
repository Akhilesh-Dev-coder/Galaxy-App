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
import { ConfirmDialog } from '../../src/components';
import { Colors, Spacing, Typography, Layout } from '../../src/constants';

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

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
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Top Luxury Hero Section */}
      <View style={styles.heroSection}>
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.heroSafeArea}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroProfileWrapper}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarLetter}>
                  {ownerFirstName.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View>
                <Text style={styles.heroGreeting}>
                  {greeting}, {ownerFirstName}
                </Text>
                <Text style={styles.heroBusiness}>
                  {user?.businessName || 'Galaxy Boutique'}
                </Text>
              </View>
            </View>

            <View style={styles.heroRightActions}>
              <View style={styles.dateBadge}>
                <Ionicons name="calendar-outline" size={13} color={Colors.champagne} />
                <Text style={styles.dateBadgeText}>{todayDateString}</Text>
              </View>

              <Pressable
                onPress={() => setShowLogoutConfirm(true)}
                android_ripple={{ color: 'rgba(255, 255, 255, 0.2)', borderless: true, radius: 20 }}
                style={styles.logoutBtn}
                hitSlop={8}
                accessibilityLabel="Sign out"
              >
                <Ionicons name="log-out-outline" size={20} color={Colors.champagne} />
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </View>

      {/* Main Scrollable Body */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        scrollEventThrottle={16}
        removeClippedSubviews={Platform.OS === 'android'}
      >
        {/* Floating "Today's Business Pulse" Card */}
        <View style={[styles.pulseCard, Layout.floatingShadow]}>
          <View style={styles.pulseHeader}>
            <View style={styles.pulseLiveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.pulseTitle}>TODAY'S COLLECTIONS</Text>
            </View>
            <Text style={styles.pulseSubtext}>Stitching & Retail</Text>
          </View>

          <View style={styles.pulseMainRow}>
            <Text style={styles.totalRevenueNumber}>₹0</Text>
            <View style={styles.currencyBadge}>
              <Text style={styles.currencyBadgeText}>INR</Text>
            </View>
          </View>

          <View style={styles.pulseDivider} />

          <View style={styles.pulseBreakdownRow}>
            <View style={styles.pulseBreakdownCol}>
              <View style={styles.breakdownLabelRow}>
                <View style={[styles.miniDot, { backgroundColor: Colors.burgundy }]} />
                <Text style={styles.breakdownLabel}>Stitching</Text>
              </View>
              <Text style={styles.breakdownValue}>₹0</Text>
            </View>

            <View style={styles.verticalDivider} />

            <View style={styles.pulseBreakdownCol}>
              <View style={styles.breakdownLabelRow}>
                <View style={[styles.miniDot, { backgroundColor: Colors.gold }]} />
                <Text style={styles.breakdownLabel}>Ready-made</Text>
              </View>
              <Text style={styles.breakdownValue}>₹0</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <Text style={styles.sectionSubtitle}>Tap to start an activity</Text>
        </View>

        {/* 2x2 Quick Action Cards with Native Android Ripple */}
        <View style={styles.actionGrid}>
          {/* Action 1: New Stitching Order */}
          <View style={[styles.actionCardWrapper, Layout.cardShadow]}>
            <Pressable
              onPress={() => router.push('/(tabs)/stitching')}
              android_ripple={{ color: 'rgba(112, 45, 67, 0.1)' }}
              style={styles.actionCard}
            >
              <View style={[styles.actionIconCapsule, { backgroundColor: Colors.burgundySoft }]}>
                <Ionicons name="cut" size={24} color={Colors.burgundy} />
              </View>
              <Text style={styles.actionTitle}>New Stitching</Text>
              <Text style={styles.actionDesc}>Measurements & order</Text>
              <View style={styles.actionArrow}>
                <Ionicons name="arrow-forward" size={14} color={Colors.burgundy} />
              </View>
            </Pressable>
          </View>

          {/* Action 2: Record a Sale */}
          <View style={[styles.actionCardWrapper, Layout.cardShadow]}>
            <Pressable
              onPress={() => router.push('/(tabs)/stock')}
              android_ripple={{ color: 'rgba(183, 121, 31, 0.1)' }}
              style={styles.actionCard}
            >
              <View style={[styles.actionIconCapsule, { backgroundColor: Colors.champagneSoft }]}>
                <Ionicons name="bag-check" size={24} color={Colors.burgundyDark} />
              </View>
              <Text style={styles.actionTitle}>Record Sale</Text>
              <Text style={styles.actionDesc}>Dress, kurti or saree</Text>
              <View style={styles.actionArrow}>
                <Ionicons name="arrow-forward" size={14} color={Colors.burgundy} />
              </View>
            </Pressable>
          </View>

          {/* Action 3: Add Customer */}
          <View style={[styles.actionCardWrapper, Layout.cardShadow]}>
            <Pressable
              onPress={() => router.push('/(tabs)/customers')}
              android_ripple={{ color: 'rgba(45, 107, 143, 0.1)' }}
              style={styles.actionCard}
            >
              <View style={[styles.actionIconCapsule, { backgroundColor: Colors.infoBackground }]}>
                <Ionicons name="person-add" size={24} color={Colors.infoText} />
              </View>
              <Text style={styles.actionTitle}>Add Customer</Text>
              <Text style={styles.actionDesc}>Save phone & size</Text>
              <View style={styles.actionArrow}>
                <Ionicons name="arrow-forward" size={14} color={Colors.infoText} />
              </View>
            </Pressable>
          </View>

          {/* Action 4: Record Expense */}
          <View style={[styles.actionCardWrapper, Layout.cardShadow]}>
            <Pressable
              onPress={() => router.push('/(tabs)/money')}
              android_ripple={{ color: 'rgba(183, 121, 31, 0.1)' }}
              style={styles.actionCard}
            >
              <View style={[styles.actionIconCapsule, { backgroundColor: Colors.warningBackground }]}>
                <Ionicons name="receipt" size={24} color={Colors.warningText} />
              </View>
              <Text style={styles.actionTitle}>Record Expense</Text>
              <Text style={styles.actionDesc}>Threads, bills, costs</Text>
              <View style={styles.actionArrow}>
                <Ionicons name="arrow-forward" size={14} color={Colors.warningText} />
              </View>
            </Pressable>
          </View>
        </View>

        {/* Operational Overview Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shop Activity</Text>
          <Text style={styles.sectionSubtitle}>Current orders & pending money</Text>
        </View>

        <View style={[styles.activityCard, Layout.cardShadow]}>
          {/* In Progress */}
          <View style={styles.activityRow}>
            <View style={styles.activityLeft}>
              <View style={[styles.statusIconCapsule, { backgroundColor: Colors.infoBackground }]}>
                <Ionicons name="hourglass-outline" size={18} color={Colors.infoText} />
              </View>
              <View>
                <Text style={styles.activityLabel}>Stitching in progress</Text>
                <Text style={styles.activitySublabel}>Orders being worked on</Text>
              </View>
            </View>
            <View style={styles.countPill}>
              <Text style={styles.countText}>0</Text>
            </View>
          </View>

          <View style={styles.cardItemDivider} />

          {/* Ready for Collection */}
          <View style={styles.activityRow}>
            <View style={styles.activityLeft}>
              <View style={[styles.statusIconCapsule, { backgroundColor: Colors.successBackground }]}>
                <Ionicons name="checkmark-done" size={18} color={Colors.successText} />
              </View>
              <View>
                <Text style={styles.activityLabel}>Ready for collection</Text>
                <Text style={styles.activitySublabel}>Ready for customer pickup</Text>
              </View>
            </View>
            <View style={[styles.countPill, { backgroundColor: Colors.successBackground }]}>
              <Text style={[styles.countText, { color: Colors.successText }]}>0</Text>
            </View>
          </View>

          <View style={styles.cardItemDivider} />

          {/* Money to Collect */}
          <View style={styles.activityRow}>
            <View style={styles.activityLeft}>
              <View style={[styles.statusIconCapsule, { backgroundColor: Colors.warningBackground }]}>
                <Ionicons name="wallet-outline" size={18} color={Colors.warningText} />
              </View>
              <View>
                <Text style={styles.activityLabel}>Money still to collect</Text>
                <Text style={styles.activitySublabel}>Pending balance on orders</Text>
              </View>
            </View>
            <View style={[styles.countPill, { backgroundColor: Colors.warningBackground }]}>
              <Text style={[styles.countText, { color: Colors.warningText }]}>₹0</Text>
            </View>
          </View>
        </View>

        {/* Ready Banner */}
        <View style={styles.readyCard}>
          <Ionicons name="sparkles" size={20} color={Colors.champagneDark} />
          <View style={styles.readyTextWrapper}>
            <Text style={styles.readyTitle}>Ready for Business</Text>
            <Text style={styles.readyBody}>
              All systems active. Create your first stitching order or retail sale to begin tracking.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Logout Confirmation */}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.ivory,
  },
  heroSection: {
    backgroundColor: Colors.burgundy,
    paddingBottom: 40,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroSafeArea: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroProfileWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.burgundyDark,
    borderWidth: 2,
    borderColor: Colors.champagne,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLetter: {
    ...Typography.bodyBold,
    color: Colors.champagne,
    fontSize: 18,
  },
  heroGreeting: {
    ...Typography.headerSmall,
    color: Colors.textWhite,
    fontSize: 18,
  },
  heroBusiness: {
    ...Typography.caption,
    color: Colors.champagne,
    fontSize: 13,
  },
  heroRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(217, 190, 145, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Layout.borderRadiusPill,
    gap: 5,
  },
  dateBadgeText: {
    ...Typography.captionBold,
    color: Colors.champagne,
    fontSize: 12,
  },
  logoutBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl + 24,
  },
  pulseCard: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.lg,
    marginTop: -26,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.xl,
  },
  pulseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  pulseLiveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  pulseTitle: {
    ...Typography.overline,
    color: Colors.textMuted,
    fontSize: 11,
  },
  pulseSubtext: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 11,
  },
  pulseMainRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.xs,
    marginVertical: 4,
  },
  totalRevenueNumber: {
    ...Typography.hero,
    color: Colors.burgundyDark,
    fontSize: 36,
  },
  currencyBadge: {
    backgroundColor: Colors.champagneSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Layout.borderRadiusPill,
  },
  currencyBadgeText: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 11,
  },
  pulseDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.md,
  },
  pulseBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pulseBreakdownCol: {
    flex: 1,
  },
  breakdownLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  miniDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  breakdownLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
  },
  breakdownValue: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 16,
    marginTop: 1,
  },
  verticalDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.borderLight,
    marginHorizontal: Spacing.md,
  },
  sectionHeader: {
    marginBottom: Spacing.sm + 2,
  },
  sectionTitle: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 18,
  },
  sectionSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  actionCardWrapper: {
    width: '48%',
    borderRadius: Layout.borderRadiusMedium,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
  },
  actionCard: {
    padding: Spacing.md,
    minHeight: 128,
    justifyContent: 'space-between',
  },
  actionIconCapsule: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  actionTitle: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 15,
  },
  actionDesc: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  actionArrow: {
    alignSelf: 'flex-end',
  },
  activityCard: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.lg,
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  activityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  statusIconCapsule: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityLabel: {
    ...Typography.bodyBold,
    fontSize: 15,
    color: Colors.textDark,
  },
  activitySublabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 1,
  },
  countPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Layout.borderRadiusPill,
    backgroundColor: Colors.surfaceMuted,
  },
  countText: {
    ...Typography.bodyBold,
    fontSize: 14,
    color: Colors.textDark,
  },
  cardItemDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.sm + 2,
  },
  readyCard: {
    flexDirection: 'row',
    backgroundColor: Colors.champagneLight,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.champagne,
    gap: Spacing.md,
    alignItems: 'center',
  },
  readyTextWrapper: {
    flex: 1,
  },
  readyTitle: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
    fontSize: 14,
  },
  readyBody: {
    ...Typography.caption,
    color: Colors.textDark,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },
});
