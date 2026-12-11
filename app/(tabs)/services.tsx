import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Sprout,
  HeartPulse,
  GraduationCap,
  Landmark,
  UserCheck,
  ChevronRight,
} from 'lucide-react-native';
import { AppHeader, Card, ScreenContainer } from '@/components';
import { CardVariant } from '@/components/Card';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';

const SERVICES: {
  title: string;
  description: string;
  route: string;
  icon: typeof Sprout;
  variant: CardVariant;
}[] = [
  {
    title: 'Healthcare Assistance',
    description:
      'General health guidance, basic symptom intake, human health worker referral, and emergency contacts.',
    route: '/healthcare',
    icon: HeartPulse,
    variant: 'healthcare',
  },
  {
    title: 'Agriculture & Rural Livelihoods',
    description:
      'Crop health, pest info, disease reporting, weather forecast, and water shortage reporting.',
    route: '/agriculture',
    icon: Sprout,
    variant: 'farming',
  },
  {
    title: 'Education Support',
    description:
      'Scholarship information, learning resources, student enquiry form, and tracking.',
    route: '/education',
    icon: GraduationCap,
    variant: 'education',
  },
  {
    title: 'Government Scheme Navigator',
    description:
      'Search and filter curated sample schemes (PM-KISAN, PMFBY, PM-JAY, NSP) with official URLs.',
    route: '/schemes',
    icon: Landmark,
    variant: 'schemes',
  },
  {
    title: 'Human Assistance & Escalation',
    description:
      'Submit an issue directly for human officer review and receive a trackable case ID.',
    route: '/request-details/escalate',
    icon: UserCheck,
    variant: 'tonal',
  },
];

export default function ServicesHubScreen() {
  const router = useRouter();

  return (
    <ScreenContainer>
      <AppHeader
        title="SAARTHI Services"
        subtitle="Select a domain or support channel"
        showBack={false}
        listenText="Choose Healthcare, Agriculture, Education, Government Schemes, or Human Assistance."
      />

      {SERVICES.map((svc) => {
        const Icon = svc.icon;
        return (
          <Pressable
            key={svc.title}
            onPress={() => router.push(svc.route as never)}
            style={({ pressed }) => [pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={svc.title}
          >
            <Card variant={svc.variant}>
              <View style={styles.row}>
                <View style={styles.iconWrap}>
                  <Icon size={24} color={COLORS.textPrimary} />
                </View>
                <View style={styles.textWrap}>
                  <Text style={styles.title}>{svc.title}</Text>
                  <Text style={styles.desc}>{svc.description}</Text>
                </View>
                <ChevronRight size={20} color={COLORS.textPrimary} />
              </View>
            </Card>
          </Pressable>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...TYPOGRAPHY.h3,
  },
  desc: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
});
