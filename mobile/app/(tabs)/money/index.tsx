import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ScreenWrapper, EmptyState } from '../../../src/components';
import { Spacing } from '../../../src/constants';

export default function MoneyScreen() {
  return (
    <ScreenWrapper
      headerTitle="Money & Accounts"
      headerSubtitle="Cash, UPI, advances, pending & expenses"
      scrollable
    >
      <View style={styles.container}>
        <EmptyState
          iconName="wallet-outline"
          title="No Transactions Recorded Today"
          description="Every cash, UPI payment, stitching advance, and shop expense will be calculated automatically."
          actionTitle="Record an Expense"
          onActionPress={() => {
            // Will navigate to Record Expense flow in Phase 4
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
