import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AudioWaveform,
  Mic,
  Sprout,
  HeartPulse,
  GraduationCap,
  Landmark,
  ClipboardList,
  UserCheck,
  ArrowRight,
  Globe,
  Volume2,
  User,
} from 'lucide-react-native';
import {
  Badge,
  Card,
  ScreenContainer,
  VoiceWaveIndicator,
  getStatusTone,
} from '@/components';
import { SUPPORTED_LANGUAGES, t } from '@/constants/i18n';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { speechService } from '@/services/speech';

export default function CitizenHomeScreen() {
  const router = useRouter();
  const language = useAppStore((s) => s.language);
  const profile = useAppStore((s) => s.profile);
  const requests = useAppStore((s) => s.requests);

  const langLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === language)?.nativeLabel ?? 'English';
  const recentRequests = requests.slice(0, 3);

  const handleReadAloud = () => {
    void speechService.speak(
      `${t(language, 'homeGreeting')} Tap Talk to VAANI, or choose Healthcare, Agriculture, Education, or Government Schemes.`,
      language
    );
  };

  return (
    <ScreenContainer>
      {/* Top Navigation Bar (Stitch Design System) */}
      <View style={styles.topNav}>
        <View style={styles.brandRow}>
          <View style={styles.brandIcon}>
            <AudioWaveform size={20} color={COLORS.textInverse} />
          </View>
          <View>
            <Text style={styles.brandTitle}>{t(language, 'appName')}</Text>
            <Text style={styles.brandSub}>RURAL AI COMPANION</Text>
          </View>
        </View>

        <View style={styles.topActions}>
          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            style={({ pressed }) => [styles.langChip, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`Change language, currently ${langLabel}`}
          >
            <Globe size={15} color={COLORS.textPrimary} />
            <Text style={styles.langChipText}>{langLabel}</Text>
          </Pressable>

          <Pressable
            onPress={handleReadAloud}
            style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Listen to page guide"
          >
            <Volume2 size={18} color={COLORS.primary} />
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            style={({ pressed }) => [styles.profileCircle, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Profile and settings"
          >
            <User size={18} color={COLORS.textInverse} />
          </Pressable>
        </View>
      </View>

      {/* Greeting */}
      <View style={styles.greetingBlock}>
        <Text style={styles.greetingTitle}>{t(language, 'homeGreeting')}</Text>
        <Text style={styles.greetingSub}>{t(language, 'homeSubGreeting')}</Text>
      </View>

      {/* Hero Terracotta VAANI Voice Card */}
      <Pressable
        onPress={() => router.push('/(tabs)/vaani')}
        style={({ pressed }) => [styles.vaaniHero, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Talk to VAANI voice assistant"
      >
        <View style={styles.vaaniLeft}>
          <View style={styles.vaaniMicCircle}>
            <Mic size={26} color={COLORS.primary} />
          </View>
          <View style={styles.vaaniText}>
            <Text style={styles.vaaniTitle}>{t(language, 'vaaniTitle')}</Text>
            <Text style={styles.vaaniSubtitle}>{t(language, 'vaaniSubtitle')}</Text>
          </View>
        </View>
        <VoiceWaveIndicator active color={COLORS.textInverse} />
      </Pressable>

      {/* Asymmetric Pictorial Bento Grid */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionHeading}>{t(language, 'howCanWeHelp')}</Text>
        <Pressable
          onPress={handleReadAloud}
          style={({ pressed }) => [styles.readAloudBtn, pressed && styles.pressed]}
        >
          <Volume2 size={15} color={COLORS.textPrimary} />
          <Text style={styles.readAloudText}>{t(language, 'readAloud')}</Text>
        </Pressable>
      </View>

      {/* Full-Width Healthcare Feature Bento (Muted Peach #EBC1AA) */}
      <Pressable
        onPress={() => router.push('/healthcare')}
        style={({ pressed }) => [styles.bentoFull, styles.healthcareBg, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={t(language, 'healthcare')}
      >
        <View style={styles.bentoFullIconBox}>
          <HeartPulse size={34} color={COLORS.primary} />
        </View>
        <View style={styles.bentoFullBody}>
          <Text style={styles.bentoTitle}>{t(language, 'healthcare')}</Text>
          <Text style={styles.bentoSmall}>{t(language, 'healthcareSub')}</Text>
          <View style={styles.openRow}>
            <Text style={styles.openText}>{t(language, 'open')}</Text>
            <ArrowRight size={16} color={COLORS.textPrimary} />
          </View>
        </View>
      </Pressable>

      {/* 2-Column Bento Row: Agriculture (Sage) + Education (Dusty Blue) */}
      <View style={styles.bentoRow}>
        <Pressable
          onPress={() => router.push('/agriculture')}
          style={({ pressed }) => [styles.bentoHalf, styles.farmingBg, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t(language, 'agriculture')}
        >
          <View style={styles.bentoIconPill}>
            <Sprout size={24} color={COLORS.secondary} />
          </View>
          <View style={styles.bentoHalfFooter}>
            <Text style={styles.bentoTitle}>{t(language, 'agriculture')}</Text>
            <Text style={styles.bentoSmall}>{t(language, 'agricultureSub')}</Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => router.push('/education')}
          style={({ pressed }) => [styles.bentoHalf, styles.educationBg, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t(language, 'education')}
        >
          <View style={styles.bentoIconPill}>
            <GraduationCap size={24} color={COLORS.secondary} />
          </View>
          <View style={styles.bentoHalfFooter}>
            <Text style={styles.bentoTitle}>{t(language, 'education')}</Text>
            <Text style={styles.bentoSmall}>{t(language, 'educationSub')}</Text>
          </View>
        </Pressable>
      </View>

      {/* 2-Column Bento Row: Gov Schemes (Mustard) + Human Assistance (Teal Container) */}
      <View style={styles.bentoRow}>
        <Pressable
          onPress={() => router.push('/schemes')}
          style={({ pressed }) => [styles.bentoHalf, styles.schemesBg, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t(language, 'schemes')}
        >
          <View style={styles.bentoIconPill}>
            <Landmark size={24} color={COLORS.primary} />
          </View>
          <View style={styles.bentoHalfFooter}>
            <Text style={styles.bentoTitle}>{t(language, 'schemes')}</Text>
            <Text style={styles.bentoSmall}>{t(language, 'schemesSub')}</Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => router.push('/request-details/escalate')}
          style={({ pressed }) => [styles.bentoHalf, styles.humanBg, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t(language, 'humanAssistance')}
        >
          <View style={styles.bentoIconPill}>
            <UserCheck size={24} color={COLORS.secondaryDark} />
          </View>
          <View style={styles.bentoHalfFooter}>
            <Text style={styles.bentoTitle}>{t(language, 'humanAssistance')}</Text>
            <Text style={styles.bentoSmall}>{t(language, 'humanAssistanceSub')}</Text>
          </View>
        </Pressable>
      </View>

      {/* My Requests Quick Banner */}
      <Pressable
        onPress={() => router.push('/(tabs)/requests')}
        style={({ pressed }) => [pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Card variant="tonal" style={styles.requestsBanner}>
          <View style={styles.requestsLeft}>
            <ClipboardList size={20} color={COLORS.primary} />
            <View>
              <Text style={styles.bentoTitle}>{t(language, 'myRequests')}</Text>
              <Text style={styles.bentoSmall}>{requests.length} tracked case(s)</Text>
            </View>
          </View>
          <ArrowRight size={18} color={COLORS.textPrimary} />
        </Card>
      </Pressable>

      {/* Recent Activity */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionHeading}>{t(language, 'recentActivity')}</Text>
        <Pressable onPress={() => router.push('/(tabs)/requests')}>
          <Text style={styles.viewAll}>{t(language, 'viewAll')}</Text>
        </Pressable>
      </View>

      {recentRequests.map((req) => (
        <Pressable
          key={req.id}
          onPress={() => router.push(`/request-details/${req.id}`)}
          style={({ pressed }) => [pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`Inspect request ${req.id}`}
        >
          <Card>
            <View style={styles.reqTop}>
              <Text style={styles.reqId}>{req.id}</Text>
              <Badge label={req.status} tone={getStatusTone(req.status)} />
            </View>
            <Text style={styles.reqTitle}>{req.title}</Text>
            <Text style={styles.reqMeta}>
              {req.category.toUpperCase()} • {new Date(req.createdAt).toLocaleDateString()}
            </Text>
          </Card>
        </Pressable>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    gap: SPACING.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    ...TYPOGRAPHY.h3,
    lineHeight: 20,
  },
  brandSub: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: COLORS.primary,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  langChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 40,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  langChipText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingBlock: {
    gap: 2,
  },
  greetingTitle: {
    ...TYPOGRAPHY.display,
  },
  greetingSub: {
    ...TYPOGRAPHY.caption,
  },
  vaaniHero: {
    minHeight: 88,
    borderRadius: RADIUS.xxl,
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  vaaniLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
  },
  vaaniMicCircle: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vaaniText: {
    flex: 1,
    gap: 2,
  },
  vaaniTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textInverse,
  },
  vaaniSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.surfaceLow,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeading: {
    ...TYPOGRAPHY.h3,
  },
  readAloudBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    minHeight: 38,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceMuted,
  },
  readAloudText: {
    ...TYPOGRAPHY.small,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  bentoFull: {
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  bentoFullIconBox: {
    width: 84,
    height: 84,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoFullBody: {
    flex: 1,
    gap: SPACING.xs,
  },
  openRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: SPACING.xs,
  },
  openText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  bentoRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  bentoHalf: {
    flex: 1,
    minHeight: 148,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  bentoIconPill: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoHalfFooter: {
    gap: 2,
  },
  bentoTitle: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '700',
  },
  bentoSmall: {
    ...TYPOGRAPHY.small,
  },
  healthcareBg: {
    backgroundColor: COLORS.healthcare,
  },
  farmingBg: {
    backgroundColor: COLORS.farming,
  },
  educationBg: {
    backgroundColor: COLORS.education,
  },
  schemesBg: {
    backgroundColor: COLORS.schemes,
  },
  humanBg: {
    backgroundColor: COLORS.secondaryLight,
  },
  requestsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  requestsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  viewAll: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontWeight: '700',
  },
  reqTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  reqId: {
    ...TYPOGRAPHY.mono,
  },
  reqTitle: {
    ...TYPOGRAPHY.bodyMedium,
  },
  reqMeta: {
    ...TYPOGRAPHY.small,
  },
});
