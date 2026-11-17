import React, { ReactNode } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface ScreenWrapperProps {
  children: ReactNode;
  headerTitle?: string;
  headerSubtitle?: string;
  showBackButton?: boolean;
  rightAction?: ReactNode;
  scrollable?: boolean;
  withTopInset?: boolean;
  contentContainerStyle?: ViewStyle;
}

export const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  headerTitle,
  headerSubtitle,
  showBackButton = false,
  rightAction,
  scrollable = false,
  withTopInset = true,
  contentContainerStyle,
}) => {
  const router = useRouter();

  const renderHeader = () => {
    if (!headerTitle && !showBackButton && !rightAction) return null;

    return (
      <View style={styles.headerContainer}>
        <View style={styles.headerLeft}>
          {showBackButton && (
            <Pressable
              onPress={() => router.back()}
              android_ripple={{ color: 'rgba(112, 45, 67, 0.12)', borderless: true, radius: 24 }}
              style={styles.backButton}
              accessibilityLabel="Go back"
              hitSlop={12}
            >
              <Ionicons name="arrow-back" size={24} color={Colors.burgundy} />
            </Pressable>
          )}
          <View style={styles.titleWrapper}>
            {headerTitle && <Text style={styles.headerTitle}>{headerTitle}</Text>}
            {headerSubtitle && <Text style={styles.headerSubtitle}>{headerSubtitle}</Text>}
          </View>
        </View>
        {rightAction && <View style={styles.headerRight}>{rightAction}</View>}
      </View>
    );
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={withTopInset ? ['top', 'left', 'right'] : ['left', 'right']}
    >
      <StatusBar style="dark" />
      {renderHeader()}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        {scrollable ? (
          <ScrollView
            contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            overScrollMode="never"
            scrollEventThrottle={16}
            removeClippedSubviews={Platform.OS === 'android'}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.staticContent, contentContainerStyle]}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.ivory,
  },
  keyboardView: {
    flex: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    backgroundColor: Colors.ivory,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    minHeight: 58,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.xs,
  },
  titleWrapper: {
    flex: 1,
  },
  headerTitle: {
    ...Typography.headerMedium,
    color: Colors.burgundyDark,
    fontSize: 19,
  },
  headerSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 1,
  },
  headerRight: {
    marginLeft: Spacing.sm,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl + 20,
  },
  staticContent: {
    flex: 1,
    padding: Spacing.md,
  },
});
