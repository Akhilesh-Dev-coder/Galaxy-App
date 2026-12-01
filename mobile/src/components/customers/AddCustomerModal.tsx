import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCreateCustomer } from '../../hooks/useCustomers';
import { AppInput } from '../common/AppInput';
import { AppButton } from '../common/AppButton';
import { CustomerData } from '../../api/customer.api';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface AddCustomerModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: (newCustomer: CustomerData) => void;
}

export const AddCustomerModal: React.FC<AddCustomerModalProps> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const createCustomerMutation = useCreateCustomer();

  const handleSave = async () => {
    setError(null);

    if (!name.trim()) {
      setError('Please enter the customer name.');
      return;
    }

    const cleanedPhone = phone.replace(/[\s\-\+]/g, '');
    if (!cleanedPhone || cleanedPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      const res = await createCustomerMutation.mutateAsync({
        name: name.trim(),
        phone: cleanedPhone,
        address: address.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      // Reset form
      setName('');
      setPhone('');
      setAddress('');
      setNotes('');
      setError(null);

      if (onSuccess && res.customer) {
        onSuccess(res.customer);
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save customer. Please try again.');
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <View style={styles.sheetContainer}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Add New Customer</Text>
                <Text style={styles.modalSubtitle}>Save name, phone & address</Text>
              </View>

              <Pressable
                onPress={handleClose}
                android_ripple={{ color: 'rgba(112, 45, 67, 0.1)', borderless: true, radius: 20 }}
                style={styles.closeBtn}
                hitSlop={10}
              >
                <Ionicons name="close" size={24} color={Colors.textDark} />
              </Pressable>
            </View>

            {/* Error Banner */}
            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={20} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.formScroll}
            >
              <AppInput
                label="Customer Full Name *"
                placeholder="e.g. Ananya Sharma"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />

              <AppInput
                label="Mobile Phone Number *"
                placeholder="e.g. 9845012345"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={15}
                helperText="10-digit mobile number for order updates"
              />

              <AppInput
                label="Address / Area (Optional)"
                placeholder="e.g. 14, Temple Road, Indiranagar"
                value={address}
                onChangeText={setAddress}
              />

              <AppInput
                label="Special Notes (Optional)"
                placeholder="e.g. Prefers loose fit, likes cotton fabrics"
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={2}
                style={{ height: 72, textAlignVertical: 'top' }}
              />

              <AppButton
                title="Save Customer"
                onPress={handleSave}
                loading={createCustomerMutation.isPending}
                variant="primary"
                style={styles.saveBtn}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(40, 30, 35, 0.6)',
    justifyContent: 'flex-end',
  },
  keyboardContainer: {
    width: '100%',
  },
  sheetContainer: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Platform.OS === 'android' ? Spacing.xl : Spacing.xxl + 10,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  modalTitle: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 19,
  },
  modalSubtitle: {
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.errorBackground,
    padding: Spacing.md,
    borderRadius: Layout.borderRadiusMedium,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  errorText: {
    ...Typography.captionBold,
    color: Colors.errorText,
    flex: 1,
  },
  formScroll: {
    paddingBottom: Spacing.lg,
  },
  saveBtn: {
    marginTop: Spacing.sm,
  },
});
