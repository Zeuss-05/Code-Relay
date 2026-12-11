import React, { useMemo, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { ExternalLink, RefreshCw } from 'lucide-react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  ChipSelector,
  DisclaimerBox,
  EmptyState,
  Input,
  ListenButton,
  ScreenContainer,
} from '@/components';
import { COLORS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

type SchemeFilter = 'all' | 'agriculture' | 'healthcare' | 'education';

const FILTER_OPTIONS: { value: SchemeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'agriculture', label: 'Agriculture' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'education', label: 'Education' },
];

export default function SchemesNavigatorScreen() {
  const schemes = useAppStore((s) => s.schemes);
  const refreshSchemes = useAppStore((s) => s.refreshSchemes);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SchemeFilter>('all');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schemes.filter((s) => {
      if (filter !== 'all' && s.category !== filter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.benefits.toLowerCase().includes(q)
      );
    });
  }, [schemes, filter, query]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshSchemes();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Government Schemes"
        subtitle="Curated sample/reference catalogue"
        listenText="Search or filter government schemes by agriculture, healthcare, or education. Always verify eligibility on official portals."
        rightElement={
          <Button
            label="Sync"
            variant="outline"
            loading={refreshing}
            onPress={handleRefresh}
            icon={<RefreshCw size={14} color={COLORS.primary} />}
            style={styles.syncBtn}
          />
        }
      />

      <DisclaimerBox
        title="Sample Reference Content Only"
        message="Scheme details are cached locally for offline viewing and labelled as sample reference content. SAARTHI does not guarantee eligibility or approval; always verify on official government portals."
        tone="warning"
      />

      <Input
        placeholder="Search PM-KISAN, PMFBY, PM-JAY, NSP..."
        value={query}
        onChangeText={setQuery}
      />

      <ChipSelector<SchemeFilter>
        options={FILTER_OPTIONS}
        selected={filter}
        onSelect={setFilter}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching schemes"
          description="Try clearing your search or switching category filters."
        />
      ) : (
        filtered.map((scheme) => (
          <Card key={scheme.id}>
            <View style={styles.topRow}>
              <Badge label={scheme.category.toUpperCase()} tone="primary" />
              <ListenButton
                compact
                text={`${scheme.name}. Eligibility: ${scheme.eligibility}. Benefits: ${scheme.benefits}`}
              />
            </View>
            <Text style={styles.title}>{scheme.name}</Text>
            <Text style={styles.dept}>{scheme.department}</Text>

            <Text style={styles.label}>Eligibility Overview</Text>
            <Text style={styles.body}>{scheme.eligibility}</Text>

            <Text style={styles.label}>Benefits (Sample Summary)</Text>
            <Text style={styles.body}>{scheme.benefits}</Text>

            <Text style={styles.label}>Application Process</Text>
            <Text style={styles.body}>{scheme.applicationProcess}</Text>

            <Text style={styles.label}>Required Documents (Typical)</Text>
            <Text style={styles.caption}>{scheme.requiredDocuments.join(' • ')}</Text>

            <Text style={styles.small}>
              Official Source: {scheme.officialUrl} • Last Verified: {scheme.lastVerifiedDate}
            </Text>

            <Button
              label="Open Official Portal"
              variant="outline"
              onPress={() => void Linking.openURL(scheme.officialUrl)}
              icon={<ExternalLink size={16} color={COLORS.primary} />}
            />
          </Card>
        ))
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  syncBtn: {
    minHeight: 36,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  title: {
    ...TYPOGRAPHY.h3,
  },
  dept: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  label: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.xs,
  },
  body: {
    ...TYPOGRAPHY.body,
  },
  caption: {
    ...TYPOGRAPHY.caption,
  },
  small: {
    ...TYPOGRAPHY.small,
    marginTop: SPACING.xs,
  },
});
