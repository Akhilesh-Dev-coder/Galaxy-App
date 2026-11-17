export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export const Layout = {
  // Minimum touch target size for comfortable finger tapping (48dp+)
  minTouchTarget: 48,
  buttonHeight: 52,
  inputHeight: 52,
  borderRadiusSmall: 8,
  borderRadiusMedium: 14,
  borderRadiusLarge: 20,
  borderRadiusPill: 9999,

  // Soft shadows for cards
  cardShadow: {
    shadowColor: '#30262A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2, // Android shadow
  },
} as const;
