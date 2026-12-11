import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Localization from 'expo-localization';
import {
  AudioWaveform,
  Globe,
  CheckCircle2,
  ArrowRight,
  Volume2,
} from 'lucide-react-native';
import { Button, Card, DisclaimerBox, ScreenContainer } from '@/components';
import { SUPPORTED_LANGUAGES, t } from '@/constants/i18n';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { speechService } from '@/services/speech';
import { LanguageCode } from '@/types';

export default function OnboardingScreen() {
  const router = useRouter();
  const storedLang = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const acceptedRequired = useAppStore((s) => s.consent.acceptedRequired);

  const [selected, setSelected] = useState<LanguageCode>(storedLang);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const locales = Localization.getLocales();
    const deviceCode = locales[0]?.languageCode;
    if (deviceCode === 'mr' || deviceCode === 'hi' || deviceCode === 'en') {
      setSelected(deviceCode);
    }
  }, []);

  const handleListen = () => {
    void speechService.speak(
      `${t(selected, 'welcome')}. ${t(selected, 'selectLanguage')}.`,
      selected
    );
  };

  const handleContinue = async () => {
    setSaving(true);
    try {
      await setLanguage(selected);
      await completeOnboarding();
      if (!acceptedRequired) {
        router.replace('/consent');
      } else {
        router.replace('/(tabs)');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      {/* Top Brand Header */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.logoMark}>
            <AudioWaveform size={22} color={COLORS.textInverse} />
          </View>
          <View>
            <Text style={styles.brand}>{t(selected, 'appName')}</Text>
            <Text style={styles.tagline}>{t(selected, 'tagline')}</Text>
          </View>
        </View>
        <Pressable
          onPress={handleListen}
          style={({ pressed }) => [styles.listenPill, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Listen to welcome message"
        >
          <Volume2 size={18} color={COLORS.primary} />
          <Text style={styles.listenText}>Listen</Text>
        </Pressable>
      </View>

      {/* Warm Welcome Card */}
      <Card variant="tonal">
        <Text style={styles.welcomeTitle}>{t(selected, 'welcome')}</Text>
        <Text style={styles.body}>
          Your calm, voice-first companion for Healthcare, Agriculture,
          Education, Government Schemes, and Human Assistance.
        </Text>
      </Card>

      {/* Language Selection */}
      <Card>
        <View style={styles.langHeader}>
          <Globe size={20} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>{t(selected, 'selectLanguage')}</Text>
        </View>

        <View style={styles.langList}>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = lang.code === selected;
            return (
              <Pressable
                key={lang.code}
                onPress={() => setSelected(lang.code)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                style={({ pressed }) => [
                  styles.langItem,
                  isSelected && styles.langItemSelected,
                  pressed && styles.pressed,
                ]}
              >
                <View>
                  <Text style={styles.langNative}>{lang.nativeLabel}</Text>
                  <Text style={styles.langEnglish}>{lang.label}</Text>
                </View>
                {isSelected && <CheckCircle2 size={22} color={COLORS.secondary} />}
              </Pressable>
            );
          })}
        </View>
      </Card>

      <DisclaimerBox
        title="Prototype Notice"
        message="This Round 1 prototype uses synthetic data and simulated AI/voice responses. You can change your language anytime."
        tone="info"
      />

      <Button
        label={t(selected, 'continue')}
        onPress={handleContinue}
        loading={saving}
        icon={<ArrowRight size={18} color={COLORS.textInverse} />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
  },
  logoMark: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
  },
  tagline: {
    ...TYPOGRAPHY.small,
  },
  listenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    minHeight: 44,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  listenText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    color: COLORS.primary,
  },
  welcomeTitle: {
    ...TYPOGRAPHY.h1,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
  },
  body: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  langHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  langList: {
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  langItem: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surfaceLow,
  },
  langItemSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    backgroundColor: COLORS.surface,
  },
  pressed: {
    opacity: 0.85,
  },
  langNative: {
    ...TYPOGRAPHY.h3,
  },
  langEnglish: {
    ...TYPOGRAPHY.caption,
  },
});
