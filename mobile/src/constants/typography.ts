import { TextStyle } from 'react-native';
import { Colors } from './colors';

export const Typography = {
  // Heading styles
  headerLarge: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    color: Colors.textDark,
  } as TextStyle,

  headerMedium: {
    fontSize: 22,
    lineHeight: 28,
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
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
    color: Colors.textMuted,
  } as TextStyle,

  // Captions & badges
  caption: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '500',
    color: Colors.textMuted,
  } as TextStyle,

  captionBold: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    color: Colors.textDark,
  } as TextStyle,

  // Button text
  buttonText: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    color: Colors.white,
    textAlign: 'center',
  } as TextStyle,
} as const;
