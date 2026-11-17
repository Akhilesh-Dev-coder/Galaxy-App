import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { AppButton, AppInput } from '../../src/components';
import { Colors, Spacing, Typography, Layout } from '../../src/constants';

export default function LoginScreen() {
  const { login, register } = useAuth();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('Galaxy Boutique');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);

    if (!phone.trim()) {
      setError('Please enter your mobile phone number.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    if (isRegisterMode && !name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegisterMode) {
        await register({
          name: name.trim(),
          phone: phone.trim(),
          password,
          businessName: businessName.trim() || 'Galaxy Boutique',
        });
      } else {
        await login(phone.trim(), password);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in. Please check your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Brand Banner */}
          <View style={styles.brandContainer}>
            <View style={styles.brandIconCircle}>
              <Ionicons name="cut" size={36} color={Colors.champagne} />
            </View>
            <Text style={styles.brandTitle}>Galaxy Boutique</Text>
            <Text style={styles.brandSubtitle}>
              Tailoring & Ready-Made Clothing Manager
            </Text>
          </View>

          {/* Form Card */}
          <View style={[styles.card, Layout.cardShadow]}>
            <Text style={styles.formTitle}>
              {isRegisterMode ? 'Create Owner Account' : 'Welcome! Please Sign In'}
            </Text>
            <Text style={styles.formDescription}>
              {isRegisterMode
                ? 'Set up your boutique manager profile to get started.'
                : 'Enter your phone number and password to access your boutique.'}
            </Text>

            {/* Error Banner */}
            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={20} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {isRegisterMode && (
              <>
                <AppInput
                  label="Your Name"
                  placeholder="e.g. Lakshmi Devi"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />

                <AppInput
                  label="Boutique / Shop Name"
                  placeholder="e.g. Galaxy Boutique"
                  value={businessName}
                  onChangeText={setBusinessName}
                  autoCapitalize="words"
                />
              </>
            )}

            <AppInput
              label="Mobile Phone Number"
              placeholder="e.g. 9876543210"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={15}
            />

            <AppInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <AppButton
              title={isRegisterMode ? 'Create Account' : 'Sign In'}
              onPress={handleSubmit}
              loading={isSubmitting}
              variant="primary"
              style={styles.submitBtn}
            />

            {/* Toggle Mode */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                setError(null);
                setIsRegisterMode(!isRegisterMode);
              }}
              style={styles.toggleBtn}
            >
              <Text style={styles.toggleText}>
                {isRegisterMode
                  ? 'Already have an account? Sign In here'
                  : 'First time using the app? Create Owner Account'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.ivory,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    justifyContent: 'center',
    minHeight: '100%',
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  brandIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.burgundy,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  brandTitle: {
    ...Typography.headerLarge,
    color: Colors.burgundyDark,
    textAlign: 'center',
  },
  brandSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  formTitle: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    marginBottom: 4,
  },
  formDescription: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.errorBackground,
    padding: Spacing.md,
    borderRadius: Layout.borderRadiusMedium,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
    gap: Spacing.sm,
  },
  errorText: {
    ...Typography.captionBold,
    color: Colors.errorText,
    flex: 1,
  },
  submitBtn: {
    marginTop: Spacing.sm,
  },
  toggleBtn: {
    marginTop: Spacing.lg,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  toggleText: {
    ...Typography.bodyRegular,
    color: Colors.burgundy,
    fontWeight: '600',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
