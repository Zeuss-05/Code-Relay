import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
import {
  AppHeader,
  Button,
  Card,
  DisclaimerBox,
  ScreenContainer,
} from '@/components';
import { COLORS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

export default function ConsentScreen() {
  const router = useRouter();
  const consent = useAppStore((s) => s.consent);
  const saveConsent = useAppStore((s) => s.saveConsent);
  const withdrawOptionalConsent = useAppStore((s) => s.withdrawOptionalConsent);

  const [acceptedRequired, setAcceptedRequired] = useState(consent.acceptedRequired);
  const [voiceOptIn, setVoiceOptIn] = useState(consent.voiceRecordingOptIn);
  const [smsOptIn, setSmsOptIn] = useState(consent.smsUpdatesOptIn);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!acceptedRequired) {
      Alert.alert(
        'Consent Required',
        'Please confirm the required data processing notice to continue creating traceable requests.'
      );
      return;
    }
    setSaving(true);
    try {
      await saveConsent({
        acceptedRequired: true,
        voiceRecordingOptIn: voiceOptIn,
        smsUpdatesOptIn: smsOptIn,
      });
      router.replace('/(tabs)');
    } finally {
      setSaving(false);
    }
  };

  const handleWithdrawOptional = async () => {
    await withdrawOptionalConsent();
    setVoiceOptIn(false);
    setSmsOptIn(false);
    Alert.alert(
      'Optional Permissions Withdrawn',
      'Optional voice recording and SMS updates have been disabled.'
    );
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Privacy & Consent"
        subtitle="Review before creating requests"
        showBack={consent.acceptedRequired}
        listenText="SAARTHI stores your prototype requests locally with a unique Request ID. Voice recording and SMS updates are optional and turned off by default."
      />

      <Card variant="tonal">
        <View style={styles.row}>
          <ShieldCheck size={22} color={COLORS.secondary} />
          <Text style={styles.heading}>How SAARTHI Uses Your Information</Text>
        </View>
        <Text style={styles.body}>
          • Purpose: Your requests receive a unique Request ID so you can track
          status and receive human assistance when needed.
        </Text>
        <Text style={styles.body}>
          • Storage: Consent, language, and prototype requests are stored
          locally on your device. No real patient records or phone numbers are
          collected.
        </Text>
        <Text style={styles.body}>
          • AI Boundary: SAARTHI does not replace a doctor, agricultural
          officer, or government authority.
        </Text>
      </Card>

      <Card>
        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleTitle}>
              1. Required: Request & Local Storage Consent
            </Text>
            <Text style={styles.toggleDesc}>
              I understand I am interacting with an AI prototype and consent to
              storing my non-sensitive requests locally.
            </Text>
          </View>
          <Switch
            value={acceptedRequired}
            onValueChange={setAcceptedRequired}
            trackColor={{ false: COLORS.surfaceHigh, true: COLORS.secondary }}
            accessibilityLabel="Required request and local storage consent"
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleTitle}>
              2. Optional: Voice Recording (Off by default)
            </Text>
            <Text style={styles.toggleDesc}>
              Allow temporary local audio recording in VAANI. You can always use
              text input without enabling this.
            </Text>
          </View>
          <Switch
            value={voiceOptIn}
            onValueChange={setVoiceOptIn}
            trackColor={{ false: COLORS.surfaceHigh, true: COLORS.secondary }}
            accessibilityLabel="Optional voice recording consent"
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.toggleRow}>
          <View style={styles.toggleText}>
            <Text style={styles.toggleTitle}>
              3. Optional: SMS Status Updates (Off by default)
            </Text>
            <Text style={styles.toggleDesc}>
              Allow simulated SMS status alerts (Request ID & status only, no
              sensitive details).
            </Text>
          </View>
          <Switch
            value={smsOptIn}
            onValueChange={setSmsOptIn}
            trackColor={{ false: COLORS.surfaceHigh, true: COLORS.secondary }}
            accessibilityLabel="Optional SMS status updates consent"
          />
        </View>
      </Card>

      {consent.timestamp ? (
        <DisclaimerBox
          title="Recorded Consent Status"
          message={`Version: ${consent.consentVersion} | Updated: ${new Date(consent.timestamp).toLocaleString()}${consent.withdrawnAt ? ` | Withdrawn: ${new Date(consent.withdrawnAt).toLocaleString()}` : ''}`}
          tone="info"
        />
      ) : null}

      <Button
        label="Confirm & Continue"
        onPress={handleSave}
        loading={saving}
        disabled={!acceptedRequired}
      />

      {(voiceOptIn || smsOptIn || consent.voiceRecordingOptIn || consent.smsUpdatesOptIn) && (
        <Button
          label="Withdraw Optional Permissions"
          variant="outline"
          onPress={handleWithdrawOptional}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  heading: {
    ...TYPOGRAPHY.h3,
    flex: 1,
  },
  body: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  toggleText: {
    flex: 1,
    gap: SPACING.xs,
  },
  toggleTitle: {
    ...TYPOGRAPHY.bodyMedium,
  },
  toggleDesc: {
    ...TYPOGRAPHY.caption,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: SPACING.xs,
  },
});
