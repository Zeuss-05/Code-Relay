import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  ChipSelector,
  DisclaimerBox,
  EmptyState,
  Input,
  ScreenContainer,
  getStatusTone,
} from '@/components';
import { COLORS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { RequestStatus, ServiceCategory } from '@/types';

type CatFilter = 'all' | ServiceCategory;
type StatusFilter = 'all' | RequestStatus;

const STATUS_OPTIONS: RequestStatus[] = [
  'Submitted',
  'Processing',
  'Under Review',
  'Awaiting Human Assistance',
  'Resolved',
  'Closed',
];

const MOCK_OFFICERS = [
  'Agri Extension Officer (Demo)',
  'ASHA / Health Coordinator (Demo)',
  'Education Helpdesk (Demo)',
];

export default function AdminDemoScreen() {
  const requests = useAppStore((s) => s.requests);
  const auditEvents = useAppStore((s) => s.auditEvents);
  const adminUpdateRequest = useAppStore((s) => s.adminUpdateRequest);

  const [catFilter, setCatFilter] = useState<CatFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(
    requests[0]?.id ?? null
  );
  const [noteInput, setNoteInput] = useState('');
  const [showAudit, setShowAudit] = useState(false);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (catFilter !== 'all' && r.category !== catFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      return true;
    });
  }, [requests, catFilter, statusFilter]);

  const selectedRequest = requests.find((r) => r.id === selectedId) ?? null;

  const handleAssignOfficer = async (officer: string) => {
    if (!selectedRequest) return;
    await adminUpdateRequest(selectedRequest.id, {
      assignedOfficer: officer,
      timelineNote: `Assigned to ${officer} via Admin Demo.`,
    });
    Alert.alert('Officer Assigned', `${selectedRequest.id} assigned to ${officer}.`);
  };

  const handleStatusChange = async (status: RequestStatus) => {
    if (!selectedRequest) return;
    await adminUpdateRequest(selectedRequest.id, {
      status,
      timelineNote: `Status changed to ${status} via Admin Demo.`,
    });
  };

  const handleSaveNote = async () => {
    if (!selectedRequest || !noteInput.trim()) return;
    await adminUpdateRequest(selectedRequest.id, {
      internalNotes: noteInput.trim(),
      timelineNote: 'Internal officer note added.',
    });
    setNoteInput('');
    Alert.alert('Note Saved', 'Internal note updated on case packet.');
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Admin Dashboard (Demo)"
        subtitle="Prototype officer triage & audit view"
        rightElement={
          <Button
            label={showAudit ? 'Cases' : 'Audit Log'}
            variant="outline"
            onPress={() => setShowAudit((v) => !v)}
            style={styles.toggleBtn}
          />
        }
      />

      <DisclaimerBox
        title="Demo-Only Administrative Interface"
        message="This screen is for Round 1 demonstration only and does not implement production role-based authentication. Real access control belongs in the FastAPI backend."
        tone="warning"
      />

      {showAudit ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Audit Events ({auditEvents.length})</Text>
          {auditEvents.map((ev) => (
            <Card key={ev.id}>
              <View style={styles.rowBetween}>
                <Badge label={ev.action} tone="info" />
                <Text style={styles.small}>
                  {new Date(ev.timestamp).toLocaleString()}
                </Text>
              </View>
              <Text style={styles.caption}>
                Actor: {ev.actor} {ev.requestId ? `• Case: ${ev.requestId}` : ''}
              </Text>
              <Text style={styles.body}>{ev.details}</Text>
            </Card>
          ))}
        </View>
      ) : (
        <>
          <ChipSelector<CatFilter>
            label="Filter by Category"
            options={[
              { value: 'all', label: 'All' },
              { value: 'agriculture', label: 'Agriculture' },
              { value: 'healthcare', label: 'Healthcare' },
              { value: 'education', label: 'Education' },
              { value: 'general', label: 'General' },
            ]}
            selected={catFilter}
            onSelect={setCatFilter}
          />

          <ChipSelector<StatusFilter>
            label="Filter by Status"
            options={[
              { value: 'all', label: 'All' },
              ...STATUS_OPTIONS.map((s) => ({ value: s, label: s })),
            ]}
            selected={statusFilter}
            onSelect={setStatusFilter}
          />

          <Text style={styles.sectionTitle}>
            Incoming Requests ({filteredRequests.length})
          </Text>

          {filteredRequests.length === 0 ? (
            <EmptyState
              title="No matching cases"
              description="Adjust category or status filters."
            />
          ) : (
            filteredRequests.map((req) => {
              const isSelected = req.id === selectedId;
              return (
                <Pressable
                  key={req.id}
                  onPress={() => setSelectedId(req.id)}
                  accessibilityRole="button"
                >
                  <Card style={isSelected ? styles.selectedCard : undefined}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.reqId}>{req.id}</Text>
                      <Badge label={req.status} tone={getStatusTone(req.status)} />
                    </View>
                    <Text style={styles.reqTitle}>{req.title}</Text>
                    <Text style={styles.small}>
                      {req.category.toUpperCase()} • Officer:{' '}
                      {req.assignedOfficer ?? 'Unassigned'}
                    </Text>
                  </Card>
                </Pressable>
              );
            })
          )}

          {selectedRequest ? (
            <Card>
              <Text style={styles.sectionTitle}>
                Manage Case: {selectedRequest.id}
              </Text>
              <Text style={styles.body}>{selectedRequest.description}</Text>
              <Text style={styles.caption}>
                AI Summary: {selectedRequest.aiSummary}
              </Text>
              {selectedRequest.internalNotes ? (
                <Text style={styles.caption}>
                  Internal Note: {selectedRequest.internalNotes}
                </Text>
              ) : null}

              <ChipSelector<string>
                label="Assign Mock Officer"
                options={MOCK_OFFICERS.map((o) => ({ value: o, label: o }))}
                selected={selectedRequest.assignedOfficer ?? ''}
                onSelect={(o) => void handleAssignOfficer(o)}
              />

              <ChipSelector<RequestStatus>
                label="Update Status"
                options={STATUS_OPTIONS.map((s) => ({ value: s, label: s }))}
                selected={selectedRequest.status}
                onSelect={(s) => void handleStatusChange(s)}
              />

              <Input
                label="Add Internal Officer Note"
                placeholder="Enter review note..."
                value={noteInput}
                onChangeText={setNoteInput}
              />
              <Button label="Save Internal Note" onPress={handleSaveNote} />
            </Card>
          ) : null}
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  toggleBtn: {
    minHeight: 36,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    marginTop: SPACING.xs,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  selectedCard: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  reqId: {
    ...TYPOGRAPHY.small,
    fontWeight: '700',
    color: COLORS.primary,
  },
  reqTitle: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '700',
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
});
