import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { UserCheck, Send } from 'lucide-react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  ChipSelector,
  DisclaimerBox,
  Input,
  ScreenContainer,
} from '@/components';
import { COLORS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { apiService } from '@/services/api';
import { escalationSchema, getFirstZodError } from '@/utils/validation';
import { ServiceCategory } from '@/types';

const CATEGORIES: { value: ServiceCategory; label: string }[] = [
  { value: 'agriculture', label: 'Agriculture' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'education', label: 'Education' },
  { value: 'schemes', label: 'Schemes' },
  { value: 'general', label: 'General' },
];

const REASONS = [
  'Need local officer callback',
  'AI answer was uncertain',
  'Urgent crop or water issue',
  'Scheme document clarification',
];

export default function HumanEscalationScreen() {
  const router = useRouter();
  const language = useAppStore((s) => s.language);
  const consent = useAppStore((s) => s.consent);
  const submitRequest = useAppStore((s) => s.submitRequest);

  const [category, setCategory] = useState<ServiceCategory>('agriculture');
  const [reason, setReason] = useState(REASONS[0]);
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const handleSubmit = async () => {
    const parsed = escalationSchema.safeParse({
      category,
      reason,
      description,
    });
    if (!parsed.success) {
      setFormError(getFirstZodError(parsed.error));
      return;
    }
    setFormError(undefined);
    setSubmitting(true);

    try {
      await apiService.submitEscalation({
        category,
        reason,
        description,
        language,
        consentSnapshot: consent,
      });

      const { request } = await submitRequest({
        category,
        title: `Human Assistance: ${reason}`,
        description,
        aiSummary:
          'Citizen requested human assistance. Case packet prepared with consent snapshot and escalation reason.',
        escalationReason: reason,
        humanReviewRequired: true,
        metadata: { escalationType: 'citizen_requested' },
      });

      setCreatedId(request.id);
      setDescription('');
      Alert.alert(
        'Human Assistance Requested',
        `Your Request ID is ${request.id}. Status: ${request.status}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Human Assistance"
        subtitle="Escalate to an officer for review"
        listenText="Select a service category, choose a reason, and explain your issue to request human officer review."
      />

      <DisclaimerBox
        title="Human Handoff Policy (Prototype)"
        message="In Round 1, escalations create a structured local case packet visible in the Demo Officer Dashboard. No live callback time is promised without operational staffing."
        tone="info"
      />

      <Card>
        <View style={styles.row}>
          <UserCheck size={20} color={COLORS.secondary} />
          <Text style={styles.sectionTitle}>Request Officer Review</Text>
        </View>

        <ChipSelector<ServiceCategory>
          label="Service Category"
          options={CATEGORIES}
          selected={category}
          onSelect={setCategory}
        />

        <ChipSelector<string>
          label="Escalation Reason"
          options={REASONS.map((r) => ({ value: r, label: r }))}
          selected={reason}
          onSelect={setReason}
        />

        <Input
          label="Explain Your Issue"
          placeholder="Describe what help you need from a human officer..."
          value={description}
          onChangeText={setDescription}
          multiline
        />

        {formError ? <Text style={styles.error}>{formError}</Text> : null}

        <Button
          label="Submit Human Assistance Request"
          onPress={handleSubmit}
          loading={submitting}
          icon={<Send size={16} color={COLORS.textInverse} />}
        />
      </Card>

      {createdId ? (
        <Card>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Case Packet Created</Text>
            <Badge label={createdId} tone="warning" />
          </View>
          <Text style={styles.caption}>
            Status: Awaiting Human Assistance. You can track updates anytime in My Requests.
          </Text>
          <Button
            label="View Escalation Status"
            variant="secondary"
            onPress={() => router.push(`/request-details/${createdId}`)}
          />
        </Card>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
  },
  caption: {
    ...TYPOGRAPHY.caption,
  },
  error: {
    ...TYPOGRAPHY.caption,
    color: COLORS.danger,
  },
});
