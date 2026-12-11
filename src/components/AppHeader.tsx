import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Volume2 } from 'lucide-react-native';
import { COLORS, HIT_SLOP, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { speechService } from '@/services/speech';
import { useAppStore } from '@/store/useAppStore';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  listenText?: string;
  rightElement?: React.ReactNode;
}

export function AppHeader({
  title,
  subtitle,
  showBack = true,
  listenText,
  rightElement,
}: AppHeaderProps) {
  const router = useRouter();
  const language = useAppStore((s) => s.language);

  return (
    <View style={styles.container}>
      <View style={styles.leftRow}>
        {showBack && (
          <Pressable
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(tabs)');
              }
            }}
            hitSlop={HIT_SLOP}
            style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </Pressable>
        )}
        <View style={styles.titleBlock}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.rightRow}>
        {listenText ? (
          <Pressable
            onPress={() => void speechService.speak(listenText, language)}
            hitSlop={HIT_SLOP}
            style={({ pressed }) => [styles.listenBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Listen to page summary"
          >
            <Volume2 size={18} color={COLORS.primary} />
          </Pressable>
        ) : null}
        {rightElement}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    gap: SPACING.sm,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SPACING.md,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listenBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.h2,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
  },
});
