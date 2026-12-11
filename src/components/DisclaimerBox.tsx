import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';

interface DisclaimerBoxProps {
  title: string;
  message: string;
  tone?: 'info' | 'warning' | 'danger';
}

export function DisclaimerBox({ title, message, tone = 'info' }: DisclaimerBoxProps) {
  const bg =
    tone === 'danger'
      ? COLORS.dangerLight
      : tone === 'warning'
        ? COLORS.warningLight
        : COLORS.infoLight;
  const fg =
    tone === 'danger'
      ? COLORS.danger
      : tone === 'warning'
        ? COLORS.warning
        : COLORS.info;

  const Icon =
    tone === 'danger' ? ShieldAlert : tone === 'warning' ? AlertTriangle : Info;

  return (
    <View style={[styles.box, { backgroundColor: bg }]} accessibilityRole="text">
      <View style={styles.header}>
        <Icon size={18} color={fg} />
        <Text style={[styles.title, { color: fg }]}>{title}</Text>
      </View>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  message: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
  },
});
