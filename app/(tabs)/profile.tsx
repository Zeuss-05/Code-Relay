import React from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Shield, Info, HelpCircle, Wrench } from 'lucide-react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  ChipSelector,
  ScreenContainer,
} from '@/components';
import { SUPPORTED_LANGUAGES } from '@/constants/i18n';
import { COLORS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { apiService } from '@/services/api';
import { LanguageCode } from '@/types';

export default function ProfileScreen() {
  const router = useRouter();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const profile = useAppStore((s) => s.profile);
  const consent = useAppStore((s) => s.consent);
  const withdrawOptionalConsent = useAppStore((s) => s.withdrawOptionalConsent);
  const notificationPrefs = useAppStore((s) => s.notificationPrefs);
  const updateNotificationPrefs = useAppStore((s) => s.updateNotificationPrefs);

  const handleWithdraw = async () => {
    await withdrawOptionalConsent();
    Alert.alert(
      'Optional Consent Withdrawn',
      'Voice recording and SMS alerts have been disabled.'
    );
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Profile & Settings"
        subtitle="Preferences, consent & app information"
        showBack={false}
        listenText="Change your preferred language, review or withdraw consent, and manage notification preferences."
      />

      {/* Synthetic Profile Info */}
      <Card>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>{profile.displayName}</Text>
          <Badge label="Synthetic" tone="info" />
        </View>
        <Text style={styles.caption}>
          ID: {profile.id} • {profile.block}, {profile.district}
        </Text>
      </Card>

      {/* Preferred Language */}
      <Card>
        <ChipSelector<LanguageCode>
          label="Preferred Language"
          options={SUPPORTED_LANGUAGES.map((l) => ({
            value: l.code,
            label: `${l.nativeLabel} (${l.label})`,
          }))}
          selected={language}
          onSelect={(code) => void setLanguage(code)}
        />
      </Card>

      {/* Consent Settings */}
      <Card>
        <View style={styles.iconHeader}>
          <Shield size={18} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Consent & Privacy</Text>
        </View>
        <Text style={styles.caption}>
          Required Storage Consent: {consent.acceptedRequired ? 'Accepted' : 'Pending'}
        </Text>
        <Text style={styles.caption}>
          Voice Recording (Optional): {consent.voiceRecordingOptIn ? 'Enabled' : 'Disabled'}
        </Text>
        <Text style={styles.caption}>
          SMS Updates (Optional): {consent.smsUpdatesOptIn ? 'Enabled' : 'Disabled'}
        </Text>
        <View style={styles.buttonGroup}>
          <Button
            label="Review / Edit Consent"
            variant="outline"
            onPress={() => router.push('/consent')}
          />
          {(consent.voiceRecordingOptIn || consent.smsUpdatesOptIn) && (
            <Button
              label="Withdraw Optional Permissions"
              variant="danger"
              onPress={handleWithdraw}
            />
          )}
        </View>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <Text style={styles.sectionTitle}>Notification Preferences</Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>In-App Request Updates</Text>
          <Switch
            value={notificationPrefs.inAppUpdates}
            onValueChange={(v) => void updateNotificationPrefs({ inAppUpdates: v })}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Scheme Deadline Reminders</Text>
          <Switch
            value={notificationPrefs.schemeReminders}
            onValueChange={(v) => void updateNotificationPrefs({ schemeReminders: v })}
          />
        </View>
      </Card>

      {/* Help & Support */}
      <Card>
        <View style={styles.iconHeader}>
          <HelpCircle size={18} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Help & Support</Text>
        </View>
        <Text style={styles.caption}>
          Need a human officer to review an issue or help you complete a request?
        </Text>
        <Button
          label="Request Human Assistance"
          variant="secondary"
          onPress={() => router.push('/request-details/escalate')}
        />
      </Card>

      {/* Application Information */}
      <Card>
        <View style={styles.iconHeader}>
          <Info size={18} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Application Information</Text>
        </View>
        <Text style={styles.caption}>
          SAARTHI Prototype v1.0.0 • Mode:{' '}
          {apiService.isMockMode ? 'Local Mock Services' : 'Connected to API'}
        </Text>
        <Text style={styles.caption}>
          Round 1 uses synthetic data only. No paid APIs or live telephony.
        </Text>
      </Card>

      {/* Demo-Only Admin Interface Entry (Separated from Citizen Navigation) */}
      <Card>
        <View style={styles.iconHeader}>
          <Wrench size={18} color={COLORS.textSecondary} />
          <Text style={styles.sectionTitle}>Prototype Demo Tools</Text>
        </View>
        <Text style={styles.caption}>
          Demo-only officer dashboard to inspect requests, assign mock officers,
          and test status updates. Not for production authorization.
        </Text>
        <Button
          label="Open Demo Admin Dashboard"
          variant="outline"
          onPress={() => router.push('/request-details/admin-demo')}
        />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
  },
  caption: {
    ...TYPOGRAPHY.caption,
  },
  buttonGroup: {
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  switchLabel: {
    ...TYPOGRAPHY.body,
  },
});
