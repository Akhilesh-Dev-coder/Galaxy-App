import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useExpenses, useFinancialSummary } from '../../../src/hooks/useMoney';
import { useStitchingOrders } from '../../../src/hooks/useStitching';
import { ScreenWrapper, EmptyState, AppButton } from '../../../src/components';
import { RecordExpenseModal } from '../../../src/components/money/RecordExpenseModal';
import { ExpenseRecord } from '../../../src/utils/localStore';
import { Colors, Spacing, Typography, Layout } from '../../../src/constants';

type TransactionTab = 'all' | 'income' | 'expense';

interface UnifiedTransaction {
  id: string;
  type: 'income' | 'expense';
  title: string;
  subtitle: string;
  amount: number;
  paymentMethod: 'cash' | 'upi';
  date: string;
}

export default function MoneyScreen() {
  const [activeTab, setActiveTab] = useState<TransactionTab>('all');
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Queries
  const { data: summary, isLoading: isSummaryLoading, refetch: refetchSummary } = useFinancialSummary();
  const { data: expenses = [], isLoading: isExpensesLoading, refetch: refetchExpenses } = useExpenses();
  const { data: ordersData, refetch: refetchOrders } = useStitchingOrders();

  const handleRefresh = async () => {
    await Promise.all([refetchSummary(), refetchExpenses(), refetchOrders()]);
  };

  // Build unified transactions list from stitching advances/payments and recorded expenses
  const transactions: UnifiedTransaction[] = [];

  // 1. Add order payments as income
  if (ordersData?.orders) {
    for (const order of ordersData.orders) {
      if (order.advancePaid > 0) {
        transactions.push({
          id: `inc_adv_${order._id}`,
          type: 'income',
          title: `Advance: ${order.customerName}`,
          subtitle: `${order.garmentLabel || order.garmentType} • Advance Booking`,
          amount: order.advancePaid,
          paymentMethod: 'cash',
          date: order.createdAt || order.orderDate,
        });
      }
      if (order.status === 'delivered' && order.pendingBalance === 0 && order.stitchingCharge > order.advancePaid) {
        transactions.push({
          id: `inc_bal_${order._id}`,
          type: 'income',
          title: `Balance Paid: ${order.customerName}`,
          subtitle: `${order.garmentLabel || order.garmentType} • Final Delivery`,
          amount: order.stitchingCharge - order.advancePaid,
          paymentMethod: 'upi',
          date: order.updatedAt || order.createdAt,
        });
      }
    }
  }

  // 2. Add expenses
  for (const exp of expenses) {
    transactions.push({
      id: exp.id,
      type: 'expense',
      title: exp.categoryLabel,
      subtitle: exp.notes ? `${exp.notes} • ${exp.paymentMethod.toUpperCase()}` : exp.paymentMethod.toUpperCase(),
      amount: exp.amount,
      paymentMethod: exp.paymentMethod,
      date: exp.date,
    });
  }

  // Sort latest first
  transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Filter based on tab
  const filteredTransactions = transactions.filter((t) => {
    if (activeTab === 'income') return t.type === 'income';
    if (activeTab === 'expense') return t.type === 'expense';
    return true;
  });

  const isLoading = isSummaryLoading || isExpensesLoading;

  const formatRupee = (val: number = 0) => `₹${val.toLocaleString('en-IN')}`;

  const formatTimeOrDate = (isoString: string) => {
    const d = new Date(isoString);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <ScreenWrapper
      headerTitle="Money & Accounts"
      headerSubtitle="Cash, UPI, advances, pending & expenses"
    >
      <View style={styles.container}>
        {/* Financial Overview Card */}
        <View style={[styles.heroCard, Layout.floatingShadow]}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={styles.heroSubText}>ESTIMATED CASH IN DRAWER</Text>
              <Text style={styles.heroMainAmount}>
                {formatRupee(summary?.netCashInHand ?? 0)}
              </Text>
            </View>
            <View style={styles.walletIconCircle}>
              <Ionicons name="wallet" size={26} color={Colors.champagne} />
            </View>
          </View>

          <View style={styles.heroDivider} />

          {/* 3 Metric Pills */}
          <View style={styles.metricGrid}>
            <View style={styles.metricCol}>
              <Text style={styles.metricLabel}>Today's Income</Text>
              <Text style={[styles.metricVal, { color: '#68D391' }]}>
                +{formatRupee(summary?.todayCollections ?? 0)}
              </Text>
            </View>

            <View style={styles.metricSeparator} />

            <View style={styles.metricCol}>
              <Text style={styles.metricLabel}>Shop Expenses</Text>
              <Text style={[styles.metricVal, { color: '#FC8181' }]}>
                -{formatRupee(summary?.todayExpenses ?? 0)}
              </Text>
            </View>

            <View style={styles.metricSeparator} />

            <View style={styles.metricCol}>
              <Text style={styles.metricLabel}>To Collect</Text>
              <Text style={[styles.metricVal, { color: Colors.champagne }]}>
                {formatRupee(summary?.moneyToCollect ?? 0)}
              </Text>
            </View>
          </View>
        </View>

        {/* Action Button Row */}
        <View style={styles.actionRow}>
          <AppButton
            title="+ Record Shop Expense"
            onPress={() => setIsExpenseModalOpen(true)}
            variant="primary"
            style={styles.recordBtn}
          />
        </View>

        {/* Filter Segmented Pills */}
        <View style={styles.tabContainer}>
          <Pressable
            onPress={() => setActiveTab('all')}
            style={[styles.tabBtn, activeTab === 'all' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabBtnText, activeTab === 'all' && styles.tabBtnTextActive]}>
              All ({transactions.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('income')}
            style={[styles.tabBtn, activeTab === 'income' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabBtnText, activeTab === 'income' && styles.tabBtnTextActive]}>
              Collections (+)
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('expense')}
            style={[styles.tabBtn, activeTab === 'expense' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabBtnText, activeTab === 'expense' && styles.tabBtnTextActive]}>
              Expenses (-)
            </Text>
          </Pressable>
        </View>

        {/* Transactions List */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.burgundy} />
            <Text style={styles.loadingText}>Updating accounts...</Text>
          </View>
        ) : filteredTransactions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <EmptyState
              iconName="receipt-outline"
              title={
                activeTab === 'expense'
                  ? 'No Expenses Recorded'
                  : activeTab === 'income'
                  ? 'No Collections Recorded Yet'
                  : 'No Transactions Today'
              }
              description={
                activeTab === 'expense'
                  ? 'Tap "+ Record Shop Expense" to log threads, needles, machine repairs, or tea.'
                  : 'Cash advances and delivery payments will automatically appear here.'
              }
              actionTitle={activeTab === 'expense' ? '+ Record Expense' : undefined}
              onActionPress={() => setIsExpenseModalOpen(true)}
            />
          </View>
        ) : (
          <FlatList
            data={filteredTransactions}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const isIncome = item.type === 'income';
              return (
                <View style={[styles.txCard, Layout.cardShadow]}>
                  <View style={styles.txLeft}>
                    <View
                      style={[
                        styles.txIconCapsule,
                        {
                          backgroundColor: isIncome
                            ? Colors.successBackground
                            : Colors.errorBackground,
                        },
                      ]}
                    >
                      <Ionicons
                        name={isIncome ? 'arrow-down' : 'arrow-up'}
                        size={18}
                        color={isIncome ? Colors.success : Colors.error}
                      />
                    </View>
                    <View style={styles.txDetails}>
                      <Text style={styles.txTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.txSubtitle} numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.txRight}>
                    <Text
                      style={[
                        styles.txAmount,
                        { color: isIncome ? Colors.successText : Colors.errorText },
                      ]}
                    >
                      {isIncome ? `+${formatRupee(item.amount)}` : `-${formatRupee(item.amount)}`}
                    </Text>
                    <Text style={styles.txDate}>{formatTimeOrDate(item.date)}</Text>
                  </View>
                </View>
              );
            }}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            overScrollMode="never"
            refreshing={isLoading}
            onRefresh={handleRefresh}
          />
        )}
      </View>

      {/* Record Expense Modal */}
      <RecordExpenseModal
        visible={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  heroCard: {
    backgroundColor: Colors.burgundy,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.lg,
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroSubText: {
    ...Typography.overline,
    color: Colors.champagne,
    letterSpacing: 1.2,
    fontSize: 11,
  },
  heroMainAmount: {
    ...Typography.headerLarge,
    color: Colors.textWhite,
    fontSize: 30,
    fontWeight: '800',
    marginTop: 4,
  },
  walletIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.burgundyDark,
    borderWidth: 1.5,
    borderColor: Colors.champagne,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(217, 190, 145, 0.25)',
    marginVertical: Spacing.md,
  },
  metricGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    ...Typography.caption,
    color: Colors.champagne,
    fontSize: 11,
    marginBottom: 2,
  },
  metricVal: {
    ...Typography.bodyRegular,
    fontWeight: '700',
    fontSize: 14,
  },
  metricSeparator: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  actionRow: {
    marginBottom: Spacing.md,
  },
  recordBtn: {
    width: '100%',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusPill,
    padding: 3,
    marginBottom: Spacing.md,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Layout.borderRadiusPill,
  },
  tabBtnActive: {
    backgroundColor: Colors.surface,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tabBtnText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '600',
    fontSize: 12,
  },
  tabBtnTextActive: {
    color: Colors.burgundy,
    fontWeight: '700',
  },
  loadingContainer: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
  },
  loadingText: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
  emptyContainer: {
    paddingVertical: Spacing.lg,
  },
  listContent: {
    paddingBottom: Spacing.xxl,
  },
  txCard: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: Spacing.sm,
  },
  txIconCapsule: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  txDetails: {
    flex: 1,
  },
  txTitle: {
    ...Typography.bodyRegular,
    color: Colors.textDark,
    fontWeight: '700',
    fontSize: 14,
  },
  txSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
  },
  txAmount: {
    ...Typography.bodyRegular,
    fontWeight: '800',
    fontSize: 15,
  },
  txDate: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
});
