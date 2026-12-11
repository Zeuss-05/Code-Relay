import React, { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BookOpen, ExternalLink, Send } from 'lucide-react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  ChipSelector,
  DisclaimerBox,
  Input,
  ListenButton,
  ScreenContainer,
} from '@/components';
import { COLORS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { MOCK_EDUCATION_RESOURCES } from '@/services/mockData';
import { useAppStore } from '@/store/useAppStore';
import { educationRequestSchema, getFirstZodError } from '@/utils/validation';

type EnquiryType = 'scholarship' | 'admission' | 'learning-resource' | 'career';

const ENQUIRY_TYPES: { value: EnquiryType; label: string }[] = [
  { value: 'scholarship', label: 'Scholarship' },
  { value: 'admission', label: 'Admission' },
  { value: 'learning-resource', label: 'Learning' },
  { value: 'career', label: 'Skill / Career' },
];

const LEVELS = ['School (1-10)', 'Class 11-12', 'Undergraduate', 'Vocational / ITI'];

export default function EducationScreen() {
  const router = useRouter();
  const submitRequest = useAppStore((s) => s.submitRequest);

  const [enquiryType, setEnquiryType] = useState<EnquiryType>('scholarship');
  const [studentLevel, setStudentLevel] = useState(LEVELS[1]);
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const handleSubmit = async () => {
    const parsed = educationRequestSchema.safeParse({
      enquiryType,
      studentLevel,
      description,
    });
    if (!parsed.success) {
      setFormError(getFirstZodError(parsed.error));
      return;
    }
    setFormError(undefined);
    setSubmitting(true);

    try {
      const { request } = await submitRequest({
        category: 'education',
        title: `Education Enquiry (${enquiryType})`,
        description: `Level: ${studentLevel}\nEnquiry: ${description}`,
        aiSummary:
          'Student enquiry logged with sample scholarship/learning guidance. Routed for education helpdesk review if follow-up is needed.',
        humanReviewRequired: false,
        metadata: { enquiryType, studentLevel },
      });
      setCreatedId(request.id);
      setDescription('');
      Alert.alert('Enquiry Submitted', `Trackable Request ID: ${request.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Education Assistance"
        subtitle="Scholarships, learning resources & student enquiries"
        listenText="Explore sample scholarships and learning resources, or submit a student enquiry for tracking."
      />

      <DisclaimerBox
        title="Sample Education Content"
        message="Scholarship details and resource links below are clearly labelled mock/sample reference entries for Round 1. Verify dates on official portals."
        tone="info"
      />

      <Text style={styles.sectionHeading}>Scholarships & Learning Resources</Text>
      {MOCK_EDUCATION_RESOURCES.map((res) => (
        <Card key={res.id}>
          <View style={styles.rowBetween}>
            <View style={styles.row}>
              <BookOpen size={18} color={COLORS.primary} />
              <Text style={styles.cardTitle}>{res.title}</Text>
            </View>
            <Badge label={res.type} tone="primary" />
          </View>
          <Text style={styles.caption}>Level: {res.level}</Text>
          <Text style={styles.body}>{res.description}</Text>
          <ListenButton compact text={`${res.title}. ${res.description}`} />
          <Button
            label={`Open Official Reference (${res.provider})`}
            variant="outline"
            onPress={() => void Linking.openURL(res.sourceUrl)}
            icon={<ExternalLink size={16} color={COLORS.primary} />}
          />
        </Card>
      ))}

      {/* Student Enquiry Form */}
      <Card>
        <Text style={styles.cardTitle}>Student Enquiry Form</Text>
        <ChipSelector<EnquiryType>
          label="Enquiry Category"
          options={ENQUIRY_TYPES}
          selected={enquiryType}
          onSelect={setEnquiryType}
        />
        <ChipSelector<string>
          label="Education Level"
          options={LEVELS.map((l) => ({ value: l, label: l }))}
          selected={studentLevel}
          onSelect={setStudentLevel}
        />
        <Input
          label="Your Question / Enquiry"
          placeholder="e.g., Need document list for post-matric scholarship..."
          value={description}
          onChangeText={setDescription}
          multiline
        />
        {formError ? <Text style={styles.error}>{formError}</Text> : null}
        <Button
          label="Submit Student Enquiry"
          onPress={handleSubmit}
          loading={submitting}
          icon={<Send size={16} color={COLORS.textInverse} />}
        />
      </Card>

      {createdId ? (
        <Card>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Enquiry Tracked</Text>
            <Badge label={createdId} tone="success" />
          </View>
          <Button
            label="Track Enquiry Status"
            variant="secondary"
            onPress={() => router.push(`/request-details/${createdId}`)}
          />
        </Card>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionHeading: {
    ...TYPOGRAPHY.h3,
    marginTop: SPACING.xs,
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
    flex: 1,
  },
  cardTitle: {
    ...TYPOGRAPHY.h3,
    flex: 1,
  },
  caption: {
    ...TYPOGRAPHY.caption,
  },
  body: {
    ...TYPOGRAPHY.body,
  },
  error: {
    ...TYPOGRAPHY.caption,
    color: COLORS.danger,
  },
});
