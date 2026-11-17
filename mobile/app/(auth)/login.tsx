import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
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
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Top Luxury Hero Section */}
      <View style={styles.heroSection}>
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.heroSafeArea}>
          <View style={styles.brandBadge}>
            <Ionicons name="sparkles" size={14} color={Colors.champagne} />
            <Text style={styles.brandBadgeText}>BOUTIQUE MANAGER</Text>
          </View>

          <View style={styles.emblemContainer}>
            <View style={styles.emblemCircle}>
              <Ionicons name="cut" size={32} color={Colors.champagne} />
            </View>
          </View>

          <Text style={styles.heroTitle}>Galaxy Boutique</Text>
          <Text style={styles.heroTagline}>
            Crafted for Elegance • Tailoring & Ready-Made
          </Text>
        </SafeAreaView>
      </View>

      {/* Form Content */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          overScrollMode="never"
        >
          <View style={[styles.card, Layout.floatingShadow]}>
            <View style={styles.cardHeader}>
              <Text style={styles.formTitle}>
                {isRegisterMode ? 'Create Owner Account' : 'Welcome Back'}
              </Text>
              <Text style={styles.formSubtitle}>
                {isRegisterMode
                  ? 'Set up your boutique profile in 30 seconds'
                  : 'Enter your credentials to manage your boutique'}
              </Text>
            </View>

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
                  label="Your Full Name"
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
              title={isRegisterMode ? 'Create Owner Account' : 'Sign In to Boutique'}
              onPress={handleSubmit}
              loading={isSubmitting}
              variant="primary"
              style={styles.submitBtn}
            />

            {/* Mode Switcher */}
            <Pressable
              onPress={() => {
                setError(null);
                setIsRegisterMode(!isRegisterMode);
              }}
              android_ripple={{ color: 'rgba(112, 45, 67, 0.08)' }}
              style={styles.toggleBtn}
            >
              <Text style={styles.toggleText}>
                {isRegisterMode
                  ? 'Already have an account? Sign In'
                  : 'First time here? Create Owner Account'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.ivory,
  },
  heroSection: {
    backgroundColor: Colors.burgundy,
    paddingBottom: Spacing.xl + 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroSafeArea: {
    alignItems: 'center',
    paddingTop: Spacing.md,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(217, 190, 145, 0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Layout.borderRadiusPill,
    gap: 6,
    marginBottom: Spacing.md,
  },
  brandBadgeText: {
    ...Typography.overline,
    color: Colors.champagne,
    fontSize: 11,
  },
  emblemContainer: {
    marginBottom: Spacing.sm,
  },
  emblemCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.burgundyDark,
    borderWidth: 2,
    borderColor: Colors.champagne,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    ...Typography.headerLarge,
    color: Colors.textWhite,
    fontSize: 26,
    textAlign: 'center',
  },
  heroTagline: {
    ...Typography.caption,
    color: Colors.champagne,
    fontSize: 13,
    marginTop: 4,
  },
  keyboardContainer: {
    flex: 1,
    marginTop: -28, // Overlaps the curved hero section elegantly
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLarge,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  cardHeader: {
    marginBottom: Spacing.lg,
  },
  formTitle: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 20,
  },
  formSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 4,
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
    borderRadius: Layout.borderRadiusMedium,
  },
  toggleText: {
    ...Typography.bodyRegular,
    color: Colors.burgundy,
    fontWeight: '600',
    fontSize: 14,
  },
});
