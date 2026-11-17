import { TextStyle } from 'react-native';
import { Colors } from './colors';

export const Typography = {
  // Heading styles
  hero: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    color: Colors.textDark,
    letterSpacing: -0.5,
  } as TextStyle,

  headerLarge: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
    color: Colors.textDark,
    letterSpacing: -0.3,
  } as TextStyle,

  headerMedium: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    color: Colors.textDark,
  } as TextStyle,

  headerSmall: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    color: Colors.textDark,
  } as TextStyle,

  // Body text styles
  bodyRegular: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
    color: Colors.textDark,
  } as TextStyle,

  bodyBold: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: Colors.textDark,
  } as TextStyle,

  bodyMuted: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400',
    color: Colors.textMuted,
  } as TextStyle,

  // Captions & badges
  caption: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '500',
    color: Colors.textMuted,
  } as TextStyle,

  captionBold: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '700',
    color: Colors.textDark,
  } as TextStyle,

  overline: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: Colors.champagneDark,
  } as TextStyle,

  // Button text
  buttonText: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    color: Colors.textWhite,
    textAlign: 'center',
    letterSpacing: 0.2,
  } as TextStyle,
} as const;
