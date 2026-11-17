import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ScreenWrapper, EmptyState } from '../../../src/components';
import { Spacing } from '../../../src/constants';

export default function StockScreen() {
  return (
    <ScreenWrapper
      headerTitle="Ready-Made Stock"
      headerSubtitle="Kurtis, dresses, sarees & inventory"
      scrollable
    >
      <View style={styles.container}>
        <EmptyState
          iconName="shirt-outline"
          title="No Stock Items Added Yet"
          description="Track your shop's ready-made kurtis, sarees, nightwear, sizes, and quantities all in one place."
          actionTitle="Add First Product"
          onActionPress={() => {
            // Will navigate to Add Product flow in Phase 3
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
