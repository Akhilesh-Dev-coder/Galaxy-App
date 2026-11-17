import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ScreenWrapper, EmptyState, AppButton } from '../../../src/components';
import { Spacing } from '../../../src/constants';

export default function StitchingScreen() {
  return (
    <ScreenWrapper
      headerTitle="Stitching Orders"
      headerSubtitle="Tailoring, blouses, dresses & alterations"
      scrollable
    >
      <View style={styles.container}>
        <EmptyState
          iconName="cut-outline"
          title="No Stitching Orders Yet"
          description="When customers bring fabric for blouse, salwar, or dress stitching, their orders and measurements will appear here."
          actionTitle="Create First Stitching Order"
          onActionPress={() => {
            // Will navigate to New Stitching Order flow in Phase 2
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
