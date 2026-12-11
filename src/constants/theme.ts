/**
 * SAARTHI Design System Tokens
 * Grounded in the Warm Ivory, Soft Sand, Terracotta & Deep Teal palette
 * from the uploaded Stitch design system (janvaani_222_design_system.md).
 */

export const COLORS = {
  // Warm Ivory & Sand Surfaces (tonal layering, no heavy shadows)
  background: '#FAF7F0',
  surface: '#FFFDF8',
  surfaceLow: '#F3ECE0',
  surfaceMuted: '#EDE3D3',
  surfaceHigh: '#E5D9C6',
  border: '#8C8476',
  borderLight: '#DDD2C0',

  // High-contrast Charcoal Typography
  textPrimary: '#262521',
  textSecondary: '#59554C',
  textMuted: '#59554C',
  textInverse: '#FFFFFF',

  // Primary Terracotta (Voice & Primary Actions)
  primary: '#9E472D',
  primaryLight: '#F3ECE0',
  primaryContainer: '#B65B40',
  primaryDark: '#7C3520',

  // Secondary Deep Teal (Verification, Camera/Lens, Secondary Actions)
  secondary: '#284F4C',
  secondaryLight: '#D6E5E3',
  secondaryDark: '#183331',

  // Domain Pastel Identities (paired with #262521 Charcoal text)
  healthcare: '#EBC1AA',
  education: '#B3C8CE',
  farming: '#BFC8A5',
  schemes: '#E5C579',

  // Semantic Statuses
  success: '#2D6A4F',
  successLight: '#D6E5E3',
  warning: '#9A6700',
  warningLight: '#F5E7C4',
  danger: '#B3261E',
  dangerLight: '#F9DEDC',
  info: '#284F4C',
  infoLight: '#D6E5E3',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
} as const;

export const TYPOGRAPHY = {
  display: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 34,
    letterSpacing: -0.25,
    color: COLORS.textPrimary,
  },
  h1: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 30,
    letterSpacing: -0.2,
    color: COLORS.textPrimary,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700' as const,
    lineHeight: 26,
    letterSpacing: -0.1,
    color: COLORS.textPrimary,
  },
  h3: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
    color: COLORS.textPrimary,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
    color: COLORS.textPrimary,
  },
  bodyMedium: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 22,
    color: COLORS.textPrimary,
  },
  caption: {
    fontSize: 13,
    fontWeight: '400' as const,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  small: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },
  mono: {
    fontSize: 13,
    fontWeight: '600' as const,
    lineHeight: 18,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
    color: COLORS.primary,
  },
} as const;

export const HIT_SLOP = {
  top: 8,
  bottom: 8,
  left: 8,
  right: 8,
} as const;
