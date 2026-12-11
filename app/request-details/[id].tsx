import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle2, Circle, Clock, UserCheck } from 'lucide-react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  EmptyState,
  ListenButton,
  ScreenContainer,
  getStatusTone,
} from '@/components';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

const PROGRESS_STEPS = [
  { key: 'Submitted', label: 'Submitted' },
  { key: 'Processing', label: 'Processing' },
  { key: 'Review', label: 'Human Review' },
  { key: 'Resolved', label: 'Resolved' },
];

function getStepIndex(status: string): number {
  switch (status) {
    case 'Submitted':
      return 0;
    case 'Processing':
      return 1;
    case 'Under Review':
    case 'Awaiting Human Assistance':
      return 2;
    case 'Resolved':
    case 'Closed':
      return 3;
    default:
      return 0;
  }
}

export default function RequestDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const requests = useAppStore((s) => s.requests);
  const adminUpdateRequest = useAppStore((s) => s.adminUpdateRequest);

  const request = requests.find((r) => r.id === id);

  if (!request) {
    return (
      <ScreenContainer>
        <AppHeader title="Request Details" />
        <EmptyState
          title="Request not found"
          description={`No local request matched ID "${id}".`}
        />
        <Button label="Back to Requests" onPress={() => router.replace('/(tabs)/requests')} />
      </ScreenContainer>
    );
  }

  const activeStep = getStepIndex(request.status);

  const handleSimulateUpdate = async () => {
    const nextStatus =
      request.status === 'Submitted'
        ? 'Processing'
        : request.status === 'Processing' || request.status === 'Awaiting Human Assistance'
          ? 'Under Review'
          : 'Resolved';
    await adminUpdateRequest(request.id, {
      status: nextStatus,
      assignedOfficer: request.assignedOfficer || 'Field Officer (Mock Update)',
      timelineNote: `Simulated status progression to ${nextStatus}.`,
    });
    Alert.alert('Mock Update Applied', `Status is now "${nextStatus}".`);
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Request Details"
        subtitle={request.id}
        listenText={`Request ${request.id}. Status is ${request.status}. ${request.aiSummary}`}
      />

      {/* Visual 4-Step Progress Tracker */}
      <Card variant="tonal">
        <Text style={styles.sectionTitle}>Case Progress</Text>
        <View style={styles.stepperRow}>
          {PROGRESS_STEPS.map((step, idx) => {
            const done = idx <= activeStep;
            return (
              <View key={step.key} style={styles.stepItem}>
                {done ? (
                  <CheckCircle2 size={22} color={COLORS.secondary} />
                ) : (
                  <Circle size={22} color={COLORS.border} />
                )}
                <Text style={[styles.stepLabel, done && styles.stepLabelActive]}>
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>

      <Card>
        <View style={styles.rowBetween}>
          <Badge label={request.category.toUpperCase()} tone="primary" />
          <Badge label={request.status} tone={getStatusTone(request.status)} />
        </View>
        <Text style={styles.title}>{request.title}</Text>
        <Text style={styles.body}>{request.description}</Text>

        <View style={styles.summaryBox}>
          <View style={styles.rowBetween}>
            <Text style={styles.label}>AI Summary</Text>
            <ListenButton compact text={request.aiSummary} />
          </View>
          <Text style={styles.caption}>{request.aiSummary}</Text>
        </View>

        {request.escalationReason ? (
          <>
            <Text style={styles.label}>Escalation Reason</Text>
            <Text style={styles.caption}>{request.escalationReason}</Text>
          </>
        ) : null}

        <View style={styles.metaBox}>
          <View style={styles.row}>
            <UserCheck size={16} color={COLORS.secondary} />
            <Text style={styles.caption}>
              Human Review: {request.humanReviewRequired ? 'Required' : 'Optional'}
              {request.assignedOfficer ? ` • Assigned: ${request.assignedOfficer}` : ''}
            </Text>
          </View>
          <Text style={styles.small}>
            Consent v{request.consentSnapshot.consentVersion} • Sync: {request.syncStatus} •{' '}
            {new Date(request.createdAt).toLocaleString()}
          </Text>
        </View>
      </Card>

      {/* Status Timeline */}
      <Card>
        <View style={styles.row}>
          <Clock size={18} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>Status Timeline</Text>
        </View>
        {request.timeline.map((event) => (
          <View key={event.id} style={styles.timelineItem}>
            <View style={styles.timelineDot} />
            <View style={styles.timelineContent}>
              <View style={styles.rowBetween}>
                <Text style={styles.timelineStatus}>{event.status}</Text>
                <Text style={styles.small}>
                  {new Date(event.timestamp).toLocaleString()}
                </Text>
              </View>
              <Text style={styles.caption}>{event.note}</Text>
              <Text style={styles.small}>Actor: {event.actor}</Text>
            </View>
          </View>
        ))}
      </Card>

      {request.status !== 'Resolved' && request.status !== 'Closed' && (
        <Button
          label="Simulate Mock Status Update"
          variant="outline"
          onPress={handleSimulateUpdate}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: SPACING.xs,
    gap: SPACING.xs,
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  stepLabel: {
    ...TYPOGRAPHY.small,
    textAlign: 'center',
    color: COLORS.textSecondary,
  },
  stepLabelActive: {
    color: COLORS.secondaryDark,
    fontWeight: '700',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.h3,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
  },
  summaryBox: {
    backgroundColor: COLORS.surfaceLow,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  label: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  body: {
    ...TYPOGRAPHY.body,
  },
  caption: {
    ...TYPOGRAPHY.caption,
  },
  small: {
    ...TYPOGRAPHY.small,
  },
  metaBox: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    gap: SPACING.xs,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    marginTop: 5,
  },
  timelineContent: {
    flex: 1,
    gap: 2,
  },
  timelineStatus: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});
