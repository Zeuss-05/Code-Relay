import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, RefreshCw, Trash2 } from 'lucide-react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  ChipSelector,
  EmptyState,
  Input,
  ScreenContainer,
  getStatusTone,
} from '@/components';
import { COLORS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

type CategoryFilter = 'all' | 'agriculture' | 'healthcare' | 'education' | 'general';

export default function MyRequestsScreen() {
  const router = useRouter();
  const requests = useAppStore((s) => s.requests);
  const drafts = useAppStore((s) => s.drafts);
  const removeDraft = useAppStore((s) => s.removeDraft);
  const syncQueue = useAppStore((s) => s.syncQueue);
  const isOnline = useAppStore((s) => s.isOnline);
  const isSyncing = useAppStore((s) => s.isSyncing);
  const syncPendingRequests = useAppStore((s) => s.syncPendingRequests);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
      );
    });
  }, [requests, categoryFilter, search]);

  const handleSync = async () => {
    const count = await syncPendingRequests();
    Alert.alert('Sync Complete', `${count} pending request(s) synchronized.`);
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="My Requests"
        subtitle={`${requests.length} tracked case(s)`}
        showBack={false}
        listenText="View and search your submitted requests, offline drafts, and status updates."
        rightElement={
          <Button
            label="Help"
            variant="secondary"
            onPress={() => router.push('/request-details/escalate')}
            icon={<Plus size={16} color={COLORS.textInverse} />}
            style={styles.newBtn}
          />
        }
      />

      {syncQueue.length > 0 && isOnline ? (
        <Button
          label={`Sync ${syncQueue.length} Pending Request(s)`}
          variant="outline"
          loading={isSyncing}
          onPress={handleSync}
          icon={<RefreshCw size={16} color={COLORS.primary} />}
        />
      ) : null}

      <Input
        placeholder="Search by Request ID (e.g. SAR-...) or title..."
        value={search}
        onChangeText={setSearch}
      />

      <ChipSelector<CategoryFilter>
        options={[
          { value: 'all', label: 'All' },
          { value: 'agriculture', label: 'Agriculture' },
          { value: 'healthcare', label: 'Healthcare' },
          { value: 'education', label: 'Education' },
          { value: 'general', label: 'General' },
        ]}
        selected={categoryFilter}
        onSelect={setCategoryFilter}
      />

      {drafts.length > 0 && (
        <View style={styles.draftsSection}>
          <Text style={styles.sectionTitle}>Offline Drafts ({drafts.length})</Text>
          {drafts.map((d) => (
            <Card key={d.id}>
              <View style={styles.rowBetween}>
                <Badge label={`DRAFT • ${d.category.toUpperCase()}`} tone="warning" />
                <Pressable onPress={() => void removeDraft(d.id)} accessibilityLabel="Delete draft">
                  <Trash2 size={16} color={COLORS.danger} />
                </Pressable>
              </View>
              <Text style={styles.reqTitle}>{d.title}</Text>
              <Text style={styles.caption} numberOfLines={2}>
                {d.description}
              </Text>
            </Card>
          ))}
        </View>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="No requests found"
          description="Submit a request from Agriculture, Healthcare, Education, or Human Assistance."
        />
      ) : (
        filtered.map((req) => (
          <Pressable
            key={req.id}
            onPress={() => router.push(`/request-details/${req.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`Open request ${req.id}`}
          >
            <Card>
              <View style={styles.rowBetween}>
                <Text style={styles.reqId}>{req.id}</Text>
                <Badge label={req.status} tone={getStatusTone(req.status)} />
              </View>
              <Text style={styles.reqTitle}>{req.title}</Text>
              <Text style={styles.caption} numberOfLines={2}>
                {req.description}
              </Text>
              <View style={styles.rowBetween}>
                <Text style={styles.small}>
                  {req.category.toUpperCase()} •{' '}
                  {new Date(req.createdAt).toLocaleDateString()}
                </Text>
                <Badge
                  label={req.syncStatus === 'pending' ? 'Pending Sync' : 'Saved'}
                  tone={req.syncStatus === 'pending' ? 'warning' : 'neutral'}
                />
              </View>
            </Card>
          </Pressable>
        ))
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  newBtn: {
    minHeight: 36,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  draftsSection: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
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
  caption: {
    ...TYPOGRAPHY.caption,
  },
  small: {
    ...TYPOGRAPHY.small,
  },
});
