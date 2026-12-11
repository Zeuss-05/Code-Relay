import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';

type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

const TONE_MAP: Record<BadgeTone, { bg: string; fg: string }> = {
  neutral: { bg: COLORS.surfaceMuted, fg: COLORS.textSecondary },
  primary: { bg: COLORS.primaryLight, fg: COLORS.primary },
  success: { bg: COLORS.successLight, fg: COLORS.success },
  warning: { bg: COLORS.warningLight, fg: COLORS.warning },
  danger: { bg: COLORS.dangerLight, fg: COLORS.danger },
  info: { bg: COLORS.secondaryLight, fg: COLORS.secondaryDark },
};

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const palette = TONE_MAP[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.text, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

export function getStatusTone(status: string): BadgeTone {
  switch (status) {
    case 'Resolved':
    case 'Closed':
      return 'success';
    case 'Awaiting Human Assistance':
      return 'warning';
    case 'Under Review':
    case 'Processing':
      return 'info';
    default:
      return 'primary';
  }
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  text: {
    ...TYPOGRAPHY.small,
    fontWeight: '600',
  },
});
