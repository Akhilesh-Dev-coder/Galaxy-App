import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import {
  ScreenWrapper,
  AppCard,
  AppButton,
  StatusBadge,
  ConfirmDialog,
} from '../../src/components';
import { Colors, Spacing, Typography, Layout } from '../../src/constants';

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Format today's date in friendly Indian English (e.g. "Tuesday, 17 November")
  const todayDateString = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  // Greeting based on time of day
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? 'Good morning'
      : currentHour < 17
      ? 'Good afternoon'
      : 'Good evening';

  const ownerFirstName = user?.name ? user.name.split(' ')[0] : 'there';

  return (
    <ScreenWrapper scrollable>
      {/* Top Greeting & Business Bar */}
      <View style={styles.topBar}>
        <View style={styles.greetingWrapper}>
          <Text style={styles.greetingText}>
            {greeting}, {ownerFirstName} 👋
          </Text>
          <Text style={styles.businessText}>
            {user?.businessName || 'Galaxy Boutique'}
          </Text>
          <Text style={styles.dateText}>{todayDateString}</Text>
        </View>

        <TouchableOpacity
          onPress={() => setShowLogoutConfirm(true)}
          style={styles.logoutButton}
          accessibilityLabel="Sign out"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="log-out-outline" size={24} color={Colors.burgundy} />
        </TouchableOpacity>
      </View>

      {/* Quick Actions (4 Large, Clear Buttons) */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
      </View>

      <View style={styles.quickActionGrid}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push('/(tabs)/stitching')}
          style={[styles.actionCard, Layout.cardShadow]}
        >
          <View style={[styles.actionIconCircle, { backgroundColor: Colors.burgundySoft }]}>
            <Ionicons name="cut" size={26} color={Colors.burgundy} />
          </View>
          <Text style={styles.actionCardTitle}>New Stitching Order</Text>
          <Text style={styles.actionCardSubtitle}>Measurements & order</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push('/(tabs)/stock')}
          style={[styles.actionCard, Layout.cardShadow]}
        >
          <View style={[styles.actionIconCircle, { backgroundColor: Colors.champagneLight }]}>
            <Ionicons name="bag-check" size={26} color={Colors.burgundyDark} />
          </View>
          <Text style={styles.actionCardTitle}>Record a Sale</Text>
          <Text style={styles.actionCardSubtitle}>Ready-made dress / kurti</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push('/(tabs)/customers')}
          style={[styles.actionCard, Layout.cardShadow]}
        >
          <View style={[styles.actionIconCircle, { backgroundColor: Colors.infoBackground }]}>
            <Ionicons name="person-add" size={26} color={Colors.infoText} />
          </View>
          <Text style={styles.actionCardTitle}>Add Customer</Text>
          <Text style={styles.actionCardSubtitle}>Save phone & size</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push('/(tabs)/money')}
          style={[styles.actionCard, Layout.cardShadow]}
        >
          <View style={[styles.actionIconCircle, { backgroundColor: Colors.warningBackground }]}>
            <Ionicons name="receipt" size={26} color={Colors.warningText} />
          </View>
          <Text style={styles.actionCardTitle}>Record Expense</Text>
          <Text style={styles.actionCardSubtitle}>Thread, bills, supplies</Text>
        </TouchableOpacity>
      </View>

      {/* Today's Income Overview */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Today's Business</Text>
      </View>

      <View style={styles.summaryRow}>
        {/* Stitching Income */}
        <AppCard style={styles.summaryCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardLabel}>Stitching Income</Text>
            <Ionicons name="cut-outline" size={18} color={Colors.burgundy} />
          </View>
          <Text style={styles.cardAmount}>₹0</Text>
          <Text style={styles.cardSubtext}>From tailoring advances & deliveries</Text>
        </AppCard>

        {/* Ready-made Sales */}
        <AppCard style={styles.summaryCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardLabel}>Ready-made Sales</Text>
            <Ionicons name="shirt-outline" size={18} color={Colors.burgundy} />
          </View>
          <Text style={styles.cardAmount}>₹0</Text>
          <Text style={styles.cardSubtext}>From dresses, kurtis & sarees</Text>
        </AppCard>
      </View>

      {/* Operational Highlights */}
      <View style={styles.operationalSection}>
        <AppCard variant="default">
          <View style={styles.operationalItem}>
            <View style={styles.operationalLeft}>
              <View style={[styles.miniCircle, { backgroundColor: Colors.infoBackground }]}>
                <Ionicons name="hourglass-outline" size={20} color={Colors.infoText} />
              </View>
              <View>
                <Text style={styles.operationalTitle}>Stitching in progress</Text>
                <Text style={styles.operationalDesc}>Orders currently being stitched</Text>
              </View>
            </View>
            <Text style={styles.operationalCount}>0</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.operationalItem}>
            <View style={styles.operationalLeft}>
              <View style={[styles.miniCircle, { backgroundColor: Colors.successBackground }]}>
                <Ionicons name="checkmark-done" size={20} color={Colors.successText} />
              </View>
              <View>
                <Text style={styles.operationalTitle}>Ready for collection</Text>
                <Text style={styles.operationalDesc}>Customers can pick these up</Text>
              </View>
            </View>
            <Text style={styles.operationalCount}>0</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.operationalItem}>
            <View style={styles.operationalLeft}>
              <View style={[styles.miniCircle, { backgroundColor: Colors.warningBackground }]}>
                <Ionicons name="wallet-outline" size={20} color={Colors.warningText} />
              </View>
              <View>
                <Text style={styles.operationalTitle}>Money still to collect</Text>
                <Text style={styles.operationalDesc}>Pending balances on orders</Text>
              </View>
            </View>
            <Text style={[styles.operationalCount, { color: Colors.warningText }]}>₹0</Text>
          </View>
        </AppCard>
      </View>

      {/* Realistic Empty State / Activity Notice */}
      <View style={styles.emptyNoticeCard}>
        <View style={styles.emptyNoticeHeader}>
          <Ionicons name="sparkles" size={22} color={Colors.burgundy} />
          <Text style={styles.emptyNoticeTitle}>Today's Status</Text>
        </View>
        <Text style={styles.emptyNoticeBody}>
          No orders or sales have been recorded yet today. Tap "New Stitching Order" or "Record a Sale" above to get started.
        </Text>
      </View>

      {/* Logout Confirmation Dialog to prevent accidental tap */}
      <ConfirmDialog
        visible={showLogoutConfirm}
        title="Sign Out of Boutique?"
        message="Are you sure you want to sign out? You will need to enter your password again next time."
        confirmTitle="Yes, sign out"
        cancelTitle="Stay signed in"
        isDestructive={false}
        onConfirm={async () => {
          setShowLogoutConfirm(false);
          await logout();
        }}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  greetingWrapper: {
    flex: 1,
  },
  greetingText: {
    ...Typography.headerSmall,
    color: Colors.burgundyDark,
  },
  businessText: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    marginTop: 2,
  },
  dateText: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  logoutButton: {
    width: Layout.minTouchTarget,
    height: Layout.minTouchTarget,
    borderRadius: Layout.borderRadiusMedium,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing.sm,
  },
  sectionHeader: {
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 18,
  },
  quickActionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  actionCard: {
    width: '48%',
    backgroundColor: Colors.white,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  actionIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  actionCardTitle: {
    ...Typography.bodyBold,
    fontSize: 15,
    color: Colors.textDark,
  },
  actionCardSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  summaryCard: {
    flex: 1,
    padding: Spacing.md,
    marginBottom: 0,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  cardLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  cardAmount: {
    ...Typography.headerMedium,
    color: Colors.burgundyDark,
    marginVertical: 4,
  },
  cardSubtext: {
    ...Typography.caption,
    fontSize: 11,
    color: Colors.textMuted,
    lineHeight: 15,
  },
  operationalSection: {
    marginBottom: Spacing.md,
  },
  operationalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  operationalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  miniCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  operationalTitle: {
    ...Typography.bodyBold,
    fontSize: 15,
    color: Colors.textDark,
  },
  operationalDesc: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 1,
  },
  operationalCount: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontWeight: '700',
    marginLeft: Spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.sm,
  },
  emptyNoticeCard: {
    backgroundColor: Colors.champagneLight,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.champagne,
    marginBottom: Spacing.lg,
  },
  emptyNoticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  emptyNoticeTitle: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
  },
  emptyNoticeBody: {
    ...Typography.caption,
    color: Colors.textDark,
    lineHeight: 20,
  },
});
