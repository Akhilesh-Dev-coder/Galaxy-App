export const Colors = {
  // Luxury Burgundy
  burgundy: '#702D43',
  burgundyDark: '#4F1D2E',
  burgundyDeep: '#38121F',
  burgundyLight: '#8C3B56',
  burgundySoft: '#F8EEF1',
  burgundyHover: '#63253A',

  // Champagne & Gold Accents
  champagne: '#D9BE91',
  champagneLight: '#FBF7F0',
  champagneDark: '#B39460',
  champagneSoft: '#F6EEDB',
  gold: '#C59A45',

  // Backgrounds & Surfaces
  ivory: '#FBF9F5',
  surface: '#FFFFFF',
  surfaceMuted: '#F6F2EC',
  white: '#FFFFFF',

  // High-contrast Typography
  textDark: '#281E23',
  textSecondary: '#5C4E53',
  textMuted: '#8A7A80',
  textLight: '#FBF9F5',
  textWhite: '#FFFFFF',

  // Clean Micro-Borders
  border: '#E8DFD8',
  borderLight: '#F0E9E3',
  borderDark: '#D4C6BC',

  // Status Colors (Vibrant yet refined)
  success: '#2B7A53',
  successBackground: '#EDF7F1',
  successText: '#185437',

  warning: '#B7791F',
  warningBackground: '#FEF8EA',
  warningText: '#7A4D0E',

  error: '#C03737',
  errorBackground: '#FDF1F1',
  errorText: '#871D1D',

  info: '#2D6B8F',
  infoBackground: '#EEF6FB',
  infoText: '#184964',
} as const;

export type ColorName = keyof typeof Colors;
