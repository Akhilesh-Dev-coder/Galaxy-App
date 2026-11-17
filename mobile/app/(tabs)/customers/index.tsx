import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ScreenWrapper, EmptyState } from '../../../src/components';
import { Spacing } from '../../../src/constants';

export default function CustomersScreen() {
  return (
    <ScreenWrapper
      headerTitle="Customer Book"
      headerSubtitle="Unified contacts, measurements & balances"
      scrollable
    >
      <View style={styles.container}>
        <EmptyState
          iconName="people-outline"
          title="Customer Book is Empty"
          description="Save customer names, mobile numbers, and body measurements so you never need to measure twice."
          actionTitle="Add New Customer"
          onActionPress={() => {
            // Will navigate to Add Customer flow in Phase 2
          }}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.xl,
  },
});
