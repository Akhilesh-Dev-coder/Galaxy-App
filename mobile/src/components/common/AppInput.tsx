import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface AppInputProps extends TextInputProps {
  label: string;
  error?: string;
  helperText?: string;
  isCurrency?: boolean;
  containerStyle?: ViewStyle;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  helperText,
  isCurrency = false,
  containerStyle,
  ...inputProps
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputWrapperFocused,
          !!error && styles.inputWrapperError,
        ]}
      >
        {isCurrency && (
          <View style={styles.currencyBadge}>
            <Text style={styles.currencyText}>₹</Text>
          </View>
        )}

        <TextInput
          placeholderTextColor={Colors.textMuted}
          style={[styles.input, isCurrency && styles.inputWithCurrency]}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...inputProps}
        />
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    ...Typography.bodyBold,
    marginBottom: Spacing.xs,
    color: Colors.textDark,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadiusMedium,
    minHeight: Layout.inputHeight,
    overflow: 'hidden',
  },
  inputWrapperFocused: {
    borderColor: Colors.burgundy,
  },
  inputWrapperError: {
    borderColor: Colors.error,
    backgroundColor: Colors.errorBackground,
  },
  currencyBadge: {
    backgroundColor: Colors.champagneLight,
    paddingHorizontal: Spacing.md,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: Colors.champagne,
  },
  currencyText: {
    ...Typography.headerSmall,
    color: Colors.burgundyDark,
    fontWeight: '700',
  },
  input: {
    flex: 1,
    height: Layout.inputHeight,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
    color: Colors.textDark,
  },
  inputWithCurrency: {
    paddingLeft: Spacing.sm,
  },
  helperText: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 4,
    paddingHorizontal: 2,
  },
  errorText: {
    ...Typography.captionBold,
    color: Colors.errorText,
    marginTop: 4,
    paddingHorizontal: 2,
  },
});
