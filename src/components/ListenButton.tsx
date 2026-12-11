import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Volume2, Square } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { t } from '@/constants/i18n';
import { speechService } from '@/services/speech';
import { useAppStore } from '@/store/useAppStore';

interface ListenButtonProps {
  text: string;
  compact?: boolean;
}

/**
 * Calm, accessible audio playback pill ("Listen" / "Stop")
 * for guidance cards, scheme details, and request summaries.
 */
export function ListenButton({ text, compact = false }: ListenButtonProps) {
  const language = useAppStore((s) => s.language);
  const [speaking, setSpeaking] = useState(false);

  const handlePress = async () => {
    if (speaking) {
      await speechService.stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    await speechService.speak(text, language);
    // Reset visual indicator after a reasonable speaking window
    setTimeout(() => setSpeaking(false), Math.min(12000, Math.max(2500, text.length * 65)));
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.pill,
        compact && styles.compact,
        speaking && styles.pillActive,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={speaking ? t(language, 'stop') : t(language, 'listen')}
    >
      {speaking ? (
        <Square size={14} color={COLORS.textInverse} />
      ) : (
        <Volume2 size={15} color={COLORS.secondary} />
      )}
      <Text style={[styles.label, speaking && styles.labelActive]}>
        {speaking ? t(language, 'stop') : t(language, 'listen')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACING.xs,
    minHeight: 38,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondaryLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  compact: {
    minHeight: 34,
    paddingHorizontal: SPACING.sm,
  },
  pillActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  label: {
    ...TYPOGRAPHY.small,
    fontWeight: '700',
    color: COLORS.secondaryDark,
  },
  labelActive: {
    color: COLORS.textInverse,
  },
});
