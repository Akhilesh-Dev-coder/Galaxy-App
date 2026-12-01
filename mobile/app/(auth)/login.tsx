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
  const { login, register, loginAsDemo } = useAuth();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [businessName, setBusinessName] = useState('Galaxy Boutique');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);

    if (!phone.trim()) {
      setError('Please enter your username or mobile number.');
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
      setError(err?.message || 'Unable to sign in. Please verify your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await loginAsDemo();
    } catch (err: any) {
      setError('Quick access failed. Please try signing in manually.');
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
            <Ionicons name="sparkles" size={13} color={Colors.champagne} />
            <Text style={styles.brandBadgeText}>BOUTIQUE MANAGER</Text>
          </View>

          <View style={styles.emblemContainer}>
            <View style={styles.emblemCircle}>
              <Ionicons name="cut" size={30} color={Colors.champagne} />
            </View>
          </View>

          <Text style={styles.heroTitle}>Galaxy Boutique</Text>
          <Text style={styles.heroTagline}>
            Tailoring Elegance • Stitching & Ready-Made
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
                  ? 'Set up your boutique in seconds'
                  : 'Sign in to manage customers, orders & stock'}
              </Text>
            </View>

            {/* Error Banner */}
            {error && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {isRegisterMode && (
              <>
                <AppInput
                  label="Your Full Name"
                  placeholder="e.g. Anu"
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
              label={isRegisterMode ? 'Mobile Phone Number' : 'Username or Mobile Number'}
              placeholder={isRegisterMode ? 'e.g. 9876543210' : 'Enter username or mobile'}
              value={phone}
              onChangeText={setPhone}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={30}
            />

            <View style={styles.passwordWrapper}>
              <AppInput
                label="Password"
                placeholder="Enter password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
                hitSlop={12}
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={Colors.textMuted}
                />
              </Pressable>
            </View>

            <AppButton
              title={isRegisterMode ? 'Create Owner Account' : 'Sign In to Boutique'}
              onPress={handleSubmit}
              loading={isSubmitting}
              variant="primary"
              style={styles.submitBtn}
            />

            {/* 1-Tap Quick Demo Access for instant preview without typing */}
            {!isRegisterMode && (
              <Pressable
                onPress={handleQuickDemo}
                android_ripple={{ color: 'rgba(217, 190, 145, 0.2)' }}
                style={styles.quickAccessBtn}
              >
                <Ionicons name="sparkles" size={15} color={Colors.gold} />
                <Text style={styles.quickAccessText}>Instant Owner Access (1-Tap)</Text>
              </Pressable>
            )}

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
                  : 'New boutique? Create Owner Account'}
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
    paddingBottom: Spacing.xl + 24,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  heroSafeArea: {
    alignItems: 'center',
    paddingTop: Spacing.sm,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(217, 190, 145, 0.18)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Layout.borderRadiusPill,
    gap: 6,
    marginBottom: Spacing.sm,
  },
  brandBadgeText: {
    ...Typography.overline,
    color: Colors.champagne,
    fontSize: 11,
    letterSpacing: 1.2,
  },
  emblemContainer: {
    marginBottom: Spacing.xs,
  },
  emblemCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.burgundyDark,
    borderWidth: 2,
    borderColor: Colors.champagne,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    ...Typography.headerLarge,
    color: Colors.textWhite,
    fontSize: 24,
    textAlign: 'center',
  },
  heroTagline: {
    ...Typography.caption,
    color: Colors.champagne,
    fontSize: 12,
    marginTop: 3,
  },
  keyboardContainer: {
    flex: 1,
    marginTop: -24,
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
    marginBottom: Spacing.md,
  },
  formTitle: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 20,
    fontWeight: '700',
  },
  formSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 3,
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
    fontSize: 13,
  },
  passwordWrapper: {
    position: 'relative',
  },
  eyeBtn: {
    position: 'absolute',
    right: 14,
    top: 38,
    padding: 6,
  },
  submitBtn: {
    marginTop: Spacing.xs,
  },
  quickAccessBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.champagneLight,
    borderWidth: 1,
    borderColor: Colors.champagne,
    borderRadius: Layout.borderRadiusMedium,
    paddingVertical: 12,
    marginTop: Spacing.sm,
  },
  quickAccessText: {
    ...Typography.bodyRegular,
    color: Colors.burgundyDark,
    fontWeight: '700',
    fontSize: 13,
  },
  toggleBtn: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.xs,
    alignItems: 'center',
  },
  toggleText: {
    ...Typography.bodyRegular,
    color: Colors.burgundy,
    fontWeight: '600',
    fontSize: 13,
  },
});
