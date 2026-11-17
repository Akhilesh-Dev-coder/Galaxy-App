export const Colors = {
  // Brand identity
  burgundy: '#702D43',
  burgundyDark: '#561F32',
  burgundyLight: '#8C3B56',
  burgundySoft: '#F6EDF0',

  champagne: '#D9BE91',
  champagneLight: '#F5EEDF',
  champagneDark: '#B89B6C',

  ivory: '#FAF6EF',
  white: '#FFFFFF',

  // Typography
  textDark: '#30262A',
  textMuted: '#796D70',
  textLight: '#FAF6EF',

  // Borders and dividers
  border: '#E8DFD8',
  borderLight: '#F0EAE4',

  // Status feedback
  success: '#397A58',
  successBackground: '#EBF5F0',
  successText: '#20523A',

  warning: '#B7791F',
  warningBackground: '#FDF6E2',
  warningText: '#7D4F0E',

  error: '#B94141',
  errorBackground: '#FBEBEB',
  errorText: '#872121',

  info: '#356B8C',
  infoBackground: '#EDF5F9',
  infoText: '#1E465E',
} as const;

export type ColorName = keyof typeof Colors;
