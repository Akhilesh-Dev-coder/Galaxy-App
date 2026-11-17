import { Platform } from 'react-native';

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  hero: 44,
} as const;

export const Layout = {
  minTouchTarget: 52,
  buttonHeight: 54,
  inputHeight: 54,
  borderRadiusSmall: 10,
  borderRadiusMedium: 16,
  borderRadiusLarge: 22,
  borderRadiusPill: 9999,

  // Hardware-optimized lightweight card elevation
  cardShadow: Platform.select({
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#30262A',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.05,
      shadowRadius: 10,
    },
  }) as any,

  // Slightly more prominent shadow for floating hero cards
  floatingShadow: Platform.select({
    android: {
      elevation: 4,
    },
    default: {
      shadowColor: '#4F1D2E',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
    },
  }) as any,
} as const;
