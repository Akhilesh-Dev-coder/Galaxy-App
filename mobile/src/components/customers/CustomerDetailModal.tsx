import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Linking,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomerData } from '../../api/customer.api';
import { AppButton } from '../common/AppButton';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface CustomerDetailModalProps {
  customer: CustomerData | null;
  visible: boolean;
  onClose: () => void;
  onNewOrder?: (customer: CustomerData) => void;
  onEditMeasurements?: (customer: CustomerData) => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customer,
  visible,
  onClose,
  onNewOrder,
  onEditMeasurements,
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'blouse' | 'churidar'>('details');

  if (!customer) return null;

  const handleCall = () => {
    if (customer.phone) {
      Linking.openURL(`tel:${customer.phone}`);
    }
  };

  const blouse = customer.measurements?.blouse || {};
  const churidar = customer.measurements?.churidar || {};

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.avatar}>
                <Text style={styles.avatarLetter}>
                  {customer.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.titleWrapper}>
                <Text style={styles.customerName}>{customer.name}</Text>
                <Text style={styles.customerPhone}>+91 {customer.phone}</Text>
              </View>
            </View>

            <Pressable
              onPress={onClose}
              android_ripple={{ color: 'rgba(112, 45, 67, 0.1)', borderless: true, radius: 20 }}
              style={styles.closeBtn}
              hitSlop={10}
            >
              <Ionicons name="close" size={24} color={Colors.textDark} />
            </Pressable>
          </View>

          {/* Action Row */}
          <View style={styles.quickActionRow}>
            <Pressable
              onPress={handleCall}
              android_ripple={{ color: 'rgba(43, 122, 83, 0.15)' }}
              style={[styles.actionCapsule, { backgroundColor: Colors.successBackground }]}
            >
              <Ionicons name="call" size={16} color={Colors.success} />
              <Text style={[styles.actionText, { color: Colors.successText }]}>Call</Text>
            </Pressable>

            {onNewOrder && (
              <Pressable
                onPress={() => {
                  onClose();
                  onNewOrder(customer);
                }}
                android_ripple={{ color: 'rgba(112, 45, 67, 0.15)' }}
                style={[styles.actionCapsule, { backgroundColor: Colors.burgundySoft, flex: 1 }]}
              >
                <Ionicons name="cut" size={16} color={Colors.burgundy} />
                <Text style={[styles.actionText, { color: Colors.burgundyDark }]}>
                  New Stitching Order
                </Text>
              </Pressable>
            )}
          </View>

          {/* Segmented Tab Selector */}
          <View style={styles.tabSelector}>
            <Pressable
              onPress={() => setActiveTab('details')}
              style={[styles.tabButton, activeTab === 'details' && styles.tabButtonActive]}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  activeTab === 'details' && styles.tabButtonTextActive,
                ]}
              >
                Overview
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('blouse')}
              style={[styles.tabButton, activeTab === 'blouse' && styles.tabButtonActive]}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  activeTab === 'blouse' && styles.tabButtonTextActive,
                ]}
              >
                Blouse Size
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('churidar')}
              style={[styles.tabButton, activeTab === 'churidar' && styles.tabButtonActive]}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  activeTab === 'churidar' && styles.tabButtonTextActive,
                ]}
              >
                Churidar Size
              </Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.bodyScroll}>
            {/* Tab 1: Overview */}
            {activeTab === 'details' && (
              <View style={styles.sectionContent}>
                {/* Balance Card */}
                {customer.pendingBalance > 0 && (
                  <View style={styles.balanceAlertCard}>
                    <Ionicons name="wallet-outline" size={24} color={Colors.warningText} />
                    <View style={styles.balanceAlertTextWrapper}>
                      <Text style={styles.balanceAlertTitle}>Money Still to Collect</Text>
                      <Text style={styles.balanceAlertNumber}>₹{customer.pendingBalance}</Text>
                    </View>
                  </View>
                )}

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Total Orders Placed</Text>
                  <Text style={styles.infoValue}>{customer.totalOrdersCount} orders</Text>
                </View>

                {customer.address ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Address / Area</Text>
                    <Text style={styles.infoValue}>{customer.address}</Text>
                  </View>
                ) : null}

                {customer.notes ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Customer Notes</Text>
                    <Text style={styles.infoValue}>{customer.notes}</Text>
                  </View>
                ) : null}
              </View>
            )}

            {/* Tab 2: Blouse Measurements */}
            {activeTab === 'blouse' && (
              <View style={styles.sectionContent}>
                <View style={styles.measurementGrid}>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Length</Text>
                    <Text style={styles.mValue}>{blouse.length ? `${blouse.length}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Bust / Chest</Text>
                    <Text style={styles.mValue}>{blouse.chest ? `${blouse.chest}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Waist</Text>
                    <Text style={styles.mValue}>{blouse.waist ? `${blouse.waist}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Shoulder</Text>
                    <Text style={styles.mValue}>{blouse.shoulder ? `${blouse.shoulder}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Sleeve Length</Text>
                    <Text style={styles.mValue}>{blouse.sleeveLength ? `${blouse.sleeveLength}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Sleeve Round</Text>
                    <Text style={styles.mValue}>{blouse.sleeveRound ? `${blouse.sleeveRound}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Front Neck</Text>
                    <Text style={styles.mValue}>{blouse.frontNeck ? `${blouse.frontNeck}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Back Neck</Text>
                    <Text style={styles.mValue}>{blouse.backNeck ? `${blouse.backNeck}"` : '—'}</Text>
                  </View>
                </View>

                {blouse.notes ? (
                  <View style={styles.cutNotesCard}>
                    <Text style={styles.cutNotesTitle}>Style / Cut Notes:</Text>
                    <Text style={styles.cutNotesBody}>{blouse.notes}</Text>
                  </View>
                ) : null}

                {onEditMeasurements && (
                  <AppButton
                    title="Update Blouse Measurements"
                    onPress={() => {
                      onClose();
                      onEditMeasurements(customer);
                    }}
                    variant="secondary"
                    style={{ marginTop: Spacing.md }}
                  />
                )}
              </View>
            )}

            {/* Tab 3: Churidar Measurements */}
            {activeTab === 'churidar' && (
              <View style={styles.sectionContent}>
                <View style={styles.measurementGrid}>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Top Length</Text>
                    <Text style={styles.mValue}>{churidar.topLength ? `${churidar.topLength}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Chest</Text>
                    <Text style={styles.mValue}>{churidar.chest ? `${churidar.chest}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Waist</Text>
                    <Text style={styles.mValue}>{churidar.waist ? `${churidar.waist}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Hip</Text>
                    <Text style={styles.mValue}>{churidar.hip ? `${churidar.hip}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Bottom Length</Text>
                    <Text style={styles.mValue}>{churidar.bottomLength ? `${churidar.bottomLength}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Bottom Waist</Text>
                    <Text style={styles.mValue}>{churidar.bottomWaist ? `${churidar.bottomWaist}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Ankle / Mori</Text>
                    <Text style={styles.mValue}>{churidar.ankleRound ? `${churidar.ankleRound}"` : '—'}</Text>
                  </View>
                  <View style={styles.measurementBox}>
                    <Text style={styles.mLabel}>Shoulder</Text>
                    <Text style={styles.mValue}>{churidar.shoulder ? `${churidar.shoulder}"` : '—'}</Text>
                  </View>
                </View>

                {churidar.notes ? (
                  <View style={styles.cutNotesCard}>
                    <Text style={styles.cutNotesTitle}>Style Notes:</Text>
                    <Text style={styles.cutNotesBody}>{churidar.notes}</Text>
                  </View>
                ) : null}

                {onEditMeasurements && (
                  <AppButton
                    title="Update Churidar Measurements"
                    onPress={() => {
                      onClose();
                      onEditMeasurements(customer);
                    }}
                    variant="secondary"
                    style={{ marginTop: Spacing.md }}
                  />
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(40, 30, 35, 0.65)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Platform.OS === 'android' ? Spacing.xl : Spacing.xxl + 10,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.burgundy,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.champagne,
  },
  avatarLetter: {
    ...Typography.bodyBold,
    color: Colors.champagne,
    fontSize: 20,
  },
  titleWrapper: {
    flex: 1,
  },
  customerName: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 18,
  },
  customerPhone: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
  },
  quickActionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  actionCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    borderRadius: Layout.borderRadiusMedium,
    gap: 6,
  },
  actionText: {
    ...Typography.bodyBold,
    fontSize: 14,
  },
  tabSelector: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusPill,
    padding: 3,
    marginBottom: Spacing.md,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Layout.borderRadiusPill,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: Colors.surface,
  },
  tabButtonText: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontWeight: '600',
    fontSize: 12,
  },
  tabButtonTextActive: {
    color: Colors.burgundyDark,
    fontWeight: '700',
  },
  bodyScroll: {
    paddingBottom: Spacing.lg,
  },
  sectionContent: {
    paddingVertical: Spacing.xs,
  },
  balanceAlertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningBackground,
    borderWidth: 1,
    borderColor: 'rgba(183, 121, 31, 0.3)',
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  balanceAlertTextWrapper: {
    flex: 1,
  },
  balanceAlertTitle: {
    ...Typography.captionBold,
    color: Colors.warningText,
    fontSize: 12,
  },
  balanceAlertNumber: {
    ...Typography.headerSmall,
    color: Colors.warningText,
    fontWeight: '800',
    fontSize: 20,
    marginTop: 2,
  },
  infoRow: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  infoLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
  },
  infoValue: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 15,
    marginTop: 2,
  },
  measurementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  measurementBox: {
    width: '48%',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  mLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  mValue: {
    ...Typography.headerSmall,
    color: Colors.burgundyDark,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
  },
  cutNotesCard: {
    backgroundColor: Colors.champagneLight,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.champagne,
  },
  cutNotesTitle: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 12,
  },
  cutNotesBody: {
    ...Typography.bodyRegular,
    color: Colors.textDark,
    fontSize: 13,
    marginTop: 2,
  },
});
