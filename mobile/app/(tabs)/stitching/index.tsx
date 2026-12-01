import React, { useState, useEffect } from 'react';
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
import { useLocalSearchParams } from 'expo-router';
import {
  useStitchingOrders,
  useUpdateOrderStatus,
  useStitchingSummary,
} from '../../../src/hooks/useStitching';
import { StitchingOrderData, OrderStatus } from '../../../src/api/stitching.api';
import { ScreenWrapper, EmptyState, AppButton } from '../../../src/components';
import { StitchingOrderCard } from '../../../src/components/stitching/StitchingOrderCard';
import { CollectPaymentModal } from '../../../src/components/stitching/CollectPaymentModal';
import { RescheduleDeliveryModal } from '../../../src/components/stitching/RescheduleDeliveryModal';
import { NewOrderModal } from '../../../src/components/stitching/NewOrderModal';
import { Colors, Spacing, Typography, Layout } from '../../../src/constants';

type TabFilter = 'in_progress' | 'ready_for_collection' | 'all' | 'overdue';

export default function StitchingScreen() {
  const params = useLocalSearchParams<{ customerId?: string; customerName?: string }>();
  const [activeTab, setActiveTab] = useState<TabFilter>('in_progress');
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [collectOrder, setCollectOrder] = useState<StitchingOrderData | null>(null);
  const [rescheduleTargetOrder, setRescheduleTargetOrder] = useState<StitchingOrderData | null>(null);

  // Auto-open modal if navigated with pre-selected customer from customer book
  useEffect(() => {
    if (params.customerId && params.customerName) {
      setIsNewOrderOpen(true);
    }
  }, [params.customerId, params.customerName]);

  // Build query params based on active tab
  const getQueryParams = (): Record<string, string> => {
    switch (activeTab) {
      case 'in_progress':
        return { status: 'stitching_in_progress' };
      case 'ready_for_collection':
        return { status: 'ready_for_collection' };
      case 'overdue':
        return { isOverdue: 'true' };
      case 'all':
      default:
        return {};
    }
  };

  const { data, isLoading, refetch } = useStitchingOrders(getQueryParams());
  const { data: summaryData, refetch: refetchSummary } = useStitchingSummary();
  const summary = summaryData?.summary;
  const updateStatusMutation = useUpdateOrderStatus();

  const orders = data?.orders || [];

  const handleUpdateStatus = (order: StitchingOrderData, newStatus: OrderStatus) => {
    updateStatusMutation.mutate({ id: order._id, status: newStatus });
  };

  const getEmptyStateConfig = () => {
    switch (activeTab) {
      case 'in_progress':
        return {
          title: 'No Orders in Progress',
          description: 'All tailor-made garments are either ready for pickup or delivered.',
          actionTitle: 'Create Stitching Order',
        };
      case 'ready_for_collection':
        return {
          title: 'No Orders Ready for Pickup',
          description: 'When you finish stitching, mark an order as "Ready for Collection" to alert customers.',
          actionTitle: undefined,
        };
      case 'overdue':
        return {
          title: 'No Overdue Orders! 🎉',
          description: 'Every order is delivered or within its scheduled delivery date.',
          actionTitle: undefined,
        };
      case 'all':
      default:
        return {
          title: 'No Stitching Orders Recorded',
          description: 'Tap below to book your first blouse, churidar, or dress stitching order.',
          actionTitle: 'Book First Order',
        };
    }
  };

  const emptyConfig = getEmptyStateConfig();

  return (
    <ScreenWrapper
      headerTitle="Stitching Center"
      headerSubtitle="Tailoring, blouses, dresses & alterations"
    >
      <View style={styles.topContainer}>
        {/* "+ New Stitching Order" Button */}
        <AppButton
          title="+ New Stitching Order"
          onPress={() => setIsNewOrderOpen(true)}
          variant="primary"
          style={styles.newOrderBtn}
        />

        {/* Filter Tabs */}
        <View style={styles.tabBar}>
          <Pressable
            onPress={() => setActiveTab('in_progress')}
            style={[styles.tabItem, activeTab === 'in_progress' && styles.tabItemActive]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'in_progress' && styles.tabTextActive,
              ]}
            >
              In Progress {summary?.inProgressCount !== undefined ? `(${summary.inProgressCount})` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('ready_for_collection')}
            style={[styles.tabItem, activeTab === 'ready_for_collection' && styles.tabItemActive]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'ready_for_collection' && styles.tabTextActive,
              ]}
            >
              Ready for Pickup {summary?.readyForCollectionCount !== undefined ? `(${summary.readyForCollectionCount})` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('overdue')}
            style={[styles.tabItem, activeTab === 'overdue' && styles.tabItemActive]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'overdue' && styles.tabTextActive,
              ]}
            >
              Overdue {summary?.overdueCount !== undefined ? `(${summary.overdueCount})` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('all')}
            style={[styles.tabItem, activeTab === 'all' && styles.tabItemActive]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'all' && styles.tabTextActive,
              ]}
            >
              All {summary?.activeOrdersCount !== undefined ? `(${summary.activeOrdersCount})` : ''}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Orders List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.burgundy} />
          <Text style={styles.loadingText}>Loading orders...</Text>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <EmptyState
            iconName="cut-outline"
            title={emptyConfig.title}
            description={emptyConfig.description}
            actionTitle={emptyConfig.actionTitle}
            onActionPress={() => setIsNewOrderOpen(true)}
          />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <StitchingOrderCard
              order={item}
              onUpdateStatus={handleUpdateStatus}
              onCollectPayment={(ord) => setCollectOrder(ord)}
              onReschedule={(ord) => setRescheduleTargetOrder(ord)}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          overScrollMode="never"
          removeClippedSubviews={Platform.OS === 'android'}
          onRefresh={refetch}
          refreshing={isLoading}
        />
      )}

      {/* New Order Modal */}
      <NewOrderModal
        visible={isNewOrderOpen}
        onClose={() => setIsNewOrderOpen(false)}
        initialCustomer={
          params.customerId && params.customerName
            ? { id: params.customerId, name: params.customerName }
            : null
        }
      />

      {/* Collect Payment / Delivery Modal */}
      <CollectPaymentModal
        order={collectOrder}
        visible={!!collectOrder}
        onClose={() => setCollectOrder(null)}
      />

      {/* Reschedule Delivery Date Modal */}
      <RescheduleDeliveryModal
        order={rescheduleTargetOrder}
        visible={!!rescheduleTargetOrder}
        onClose={() => setRescheduleTargetOrder(null)}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topContainer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  newOrderBtn: {
    marginBottom: Spacing.sm,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusPill,
    padding: 3,
    marginBottom: Spacing.xs,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Layout.borderRadiusPill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItemActive: {
    backgroundColor: Colors.surface,
  },
  tabText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontWeight: '600',
    fontSize: 12,
  },
  tabTextActive: {
    color: Colors.burgundyDark,
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  loadingText: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl + 20,
  },
});
