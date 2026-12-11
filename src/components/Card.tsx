import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

export type CardVariant =
  | 'elevated'
  | 'tonal'
  | 'healthcare'
  | 'farming'
  | 'education'
  | 'schemes';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  style?: ViewStyle;
}

const VARIANT_BG: Record<CardVariant, string> = {
  elevated: COLORS.surface,
  tonal: COLORS.surfaceMuted,
  healthcare: COLORS.healthcare,
  farming: COLORS.farming,
  education: COLORS.education,
  schemes: COLORS.schemes,
};

export function Card({ children, variant = 'elevated', style }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: VARIANT_BG[variant] },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
});
