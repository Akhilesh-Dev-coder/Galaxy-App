import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, Layout } from '../../constants';
import { AppButton } from '../common/AppButton';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmTitle?: string;
  cancelTitle?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  visible,
  title,
  message,
  confirmTitle = 'Yes, continue',
  cancelTitle = 'No, go back',
  isDestructive = false,
  onConfirm,
  onCancel,
  loading = false,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <TouchableWithoutFeedback onPress={onCancel}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.dialogCard, Layout.cardShadow]}>
              <View
                style={[
                  styles.iconCircle,
                  isDestructive ? styles.iconCircleDestructive : styles.iconCircleNeutral,
                ]}
              >
                <Ionicons
                  name={isDestructive ? 'alert-circle' : 'help-circle'}
                  size={38}
                  color={isDestructive ? Colors.error : Colors.burgundy}
                />
              </View>

              <Text style={styles.title}>{title}</Text>
              <Text style={styles.message}>{message}</Text>

              <View style={styles.buttonGroup}>
                <AppButton
                  title={confirmTitle}
                  onPress={onConfirm}
                  variant={isDestructive ? 'danger' : 'primary'}
                  loading={loading}
                  style={styles.actionBtn}
                />
                <AppButton
                  title={cancelTitle}
                  onPress={onCancel}
                  variant="outline"
                  disabled={loading}
                  style={styles.cancelBtn}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(48, 38, 42, 0.65)', // High-contrast dimming
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.white,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  iconCircleDestructive: {
    backgroundColor: Colors.errorBackground,
  },
  iconCircleNeutral: {
    backgroundColor: Colors.champagneLight,
  },
  title: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  message: {
    ...Typography.bodyRegular,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  buttonGroup: {
    width: '100%',
    gap: Spacing.sm,
  },
  actionBtn: {
    width: '100%',
  },
  cancelBtn: {
    width: '100%',
  },
});
