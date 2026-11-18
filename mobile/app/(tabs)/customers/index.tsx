import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCustomers } from '../../../src/hooks/useCustomers';
import { CustomerData } from '../../../src/api/customer.api';
import { ScreenWrapper, EmptyState, AppButton } from '../../../src/components';
import { CustomerCard } from '../../../src/components/customers/CustomerCard';
import { AddCustomerModal } from '../../../src/components/customers/AddCustomerModal';
import { CustomerDetailModal } from '../../../src/components/customers/CustomerDetailModal';
import { Colors, Spacing, Typography, Layout } from '../../../src/constants';

export default function CustomersScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerData | null>(null);

  const { data, isLoading, refetch } = useCustomers(search);
  const customers = data?.customers || [];

  const handleNewOrder = (customer: CustomerData) => {
    // Navigate to stitching tab with pre-selected customer
    router.push({
      pathname: '/(tabs)/stitching',
      params: { customerId: customer._id, customerName: customer.name },
    });
  };

  return (
    <ScreenWrapper
      headerTitle="Customer Book"
      headerSubtitle={`${data?.total || 0} registered ${data?.total === 1 ? 'customer' : 'customers'}`}
    >
      {/* Top Search Bar & Add Button */}
      <View style={styles.topContainer}>
        <View style={[styles.searchWrapper, Layout.cardShadow]}>
          <Ionicons name="search" size={20} color={Colors.textMuted} style={styles.searchIcon} />
          <TextInput
            placeholder="Search by name or mobile number..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            returnKeyType="search"
            keyboardType="default"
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
          title="+ Add Customer"
          onPress={() => setIsAddModalOpen(true)}
          variant="primary"
          style={styles.addBtn}
        />
      </View>

      {/* Customer List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.burgundy} />
          <Text style={styles.loadingText}>Loading customers...</Text>
        </View>
      ) : customers.length === 0 ? (
        <View style={styles.emptyContainer}>
          {search ? (
            <EmptyState
              iconName="search-outline"
              title="No Customers Found"
              description={`No customer matches "${search}". You can add them as a new customer.`}
              actionTitle="Add This Customer"
              onActionPress={() => setIsAddModalOpen(true)}
            />
          ) : (
            <EmptyState
              iconName="people-outline"
              title="Customer Book is Empty"
              description="Save your customers once with their mobile number and measurements so you never need to ask again."
              actionTitle="Add First Customer"
              onActionPress={() => setIsAddModalOpen(true)}
            />
          )}
        </View>
      ) : (
        <FlatList
          data={customers}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <CustomerCard
              customer={item}
              onPress={() => setSelectedCustomer(item)}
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

      {/* Add Customer Modal */}
      <AddCustomerModal
        visible={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={(newCustomer) => {
          setSelectedCustomer(newCustomer);
        }}
      />

      {/* Customer Detail & Measurements Modal */}
      <CustomerDetailModal
        customer={selectedCustomer}
        visible={!!selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        onNewOrder={handleNewOrder}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topContainer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingHorizontal: Spacing.md,
    minHeight: Layout.inputHeight,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: Layout.inputHeight,
    fontSize: 15,
    color: Colors.textDark,
  },
  clearBtn: {
    padding: 4,
  },
  addBtn: {
    marginBottom: Spacing.xs,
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
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.xxl + 20,
  },
});
