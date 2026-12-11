import React, { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { CloudSun, ImagePlus, Send, Save } from 'lucide-react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  ChipSelector,
  DisclaimerBox,
  Input,
  LoadingState,
  ScreenContainer,
} from '@/components';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { apiService } from '@/services/api';
import { agricultureRequestSchema, getFirstZodError } from '@/utils/validation';
import { WeatherInfo } from '@/types';

type AgriSection = 'crop-health' | 'pest' | 'disease' | 'weather' | 'water-shortage';

const SECTION_OPTIONS: { value: AgriSection; label: string }[] = [
  { value: 'crop-health', label: 'Crop Health' },
  { value: 'pest', label: 'Pest ID' },
  { value: 'disease', label: 'Disease Report' },
  { value: 'weather', label: 'Weather' },
  { value: 'water-shortage', label: 'Water Shortage' },
];

const CROPS = ['Cotton', 'Soyabean', 'Wheat', 'Tur / Pigeon Pea', 'Jowar', 'Other'];

export default function AgricultureScreen() {
  const router = useRouter();
  const submitRequest = useAppStore((s) => s.submitRequest);
  const saveDraft = useAppStore((s) => s.saveDraft);

  const [section, setSection] = useState<AgriSection>('crop-health');
  const [crop, setCrop] = useState('Cotton');
  const [symptoms, setSymptoms] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [mockResponse, setMockResponse] = useState<{
    requestId: string;
    guidance: string;
  } | null>(null);

  useEffect(() => {
    if (section === 'weather' && !weather) {
      setWeatherLoading(true);
      apiService
        .getAgricultureWeather()
        .then(({ weather: w }) => setWeather(w))
        .finally(() => setWeatherLoading(false));
    }
  }, [section, weather]);

  const handlePickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Needed', 'Photo library permission is needed to attach a crop image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSaveDraft = async () => {
    await saveDraft({
      category: 'agriculture',
      title: `${crop} (${section})`,
      description: `${symptoms} - ${description}`.trim(),
    });
    Alert.alert('Draft Saved', 'Saved locally as an offline draft.');
  };

  const handleSubmit = async () => {
    const parsed = agricultureRequestSchema.safeParse({
      section,
      crop: section === 'water-shortage' && !crop ? 'General Farm' : crop,
      symptoms,
      description,
      location,
    });
    if (!parsed.success) {
      setFormError(getFirstZodError(parsed.error));
      return;
    }
    setFormError(undefined);
    setSubmitting(true);

    try {
      const guidance =
        section === 'water-shortage'
          ? 'Water shortage report logged. For irrigation scheduling or local watershed assistance, an officer review has been queued.'
          : `Observed ${crop} (${section}) symptoms noted. SAARTHI does not prescribe pesticide dosages or definitive diagnoses; your case has been queued for an Agriculture Extension Officer.`;

      const { request, deduplicated } = await submitRequest({
        category: 'agriculture',
        title: `${crop} — ${SECTION_OPTIONS.find((s) => s.value === section)?.label}`,
        description: `${description}\nSymptoms: ${symptoms}${location ? `\nLocation: ${location}` : ''}`,
        aiSummary: guidance,
        escalationReason: 'Agriculture safety policy: human officer confirmation required for crop/water action.',
        humanReviewRequired: true,
        metadata: {
          section,
          crop,
          hasImage: imageUri ? 'yes' : 'no',
        },
      });

      setMockResponse({
        requestId: request.id,
        guidance,
      });

      if (deduplicated) {
        Alert.alert('Duplicate Prevented', `Existing request ${request.id} was returned.`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Agriculture & Livelihoods"
        subtitle="Crop triage, weather & water shortage"
        listenText="Select crop health, pest ID, disease report, weather, or water shortage to get guidance or submit a traceable case."
      />

      <DisclaimerBox
        title="Agriculture Safety Boundary"
        message="SAARTHI provides general reference guidance only. It never prescribes chemical/pesticide dosages or definitive crop diagnoses. Uncertain or severe cases are routed to a human officer."
        tone="warning"
      />

      <ChipSelector<AgriSection>
        label="Select Assistance Section"
        options={SECTION_OPTIONS}
        selected={section}
        onSelect={(s) => {
          setSection(s);
          setMockResponse(null);
        }}
      />

      {section === 'weather' ? (
        <Card>
          <View style={styles.rowHeader}>
            <CloudSun size={22} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Local Weather Information</Text>
          </View>
          {weatherLoading ? (
            <LoadingState message="Fetching weather fixture..." />
          ) : weather ? (
            <View style={styles.weatherBody}>
              <Text style={styles.weatherTemp}>{weather.temperatureC}°C</Text>
              <Text style={styles.body}>{weather.location}</Text>
              <Text style={styles.caption}>
                Condition: {weather.condition} • Humidity: {weather.humidityPercent}%
              </Text>
              <Text style={styles.caption}>Alert: {weather.rainfallAlert}</Text>
              <Text style={styles.body}>{weather.advisory}</Text>
              <Text style={styles.small}>
                Source: {weather.source} • Updated:{' '}
                {new Date(weather.updatedAt).toLocaleString()}
              </Text>
            </View>
          ) : null}
        </Card>
      ) : (
        <Card>
          <ChipSelector<string>
            label="Select Crop"
            options={CROPS.map((c) => ({ value: c, label: c }))}
            selected={crop}
            onSelect={setCrop}
          />

          <Input
            label="Observed Symptoms / Issue Summary"
            placeholder={
              section === 'water-shortage'
                ? 'e.g., Canal water unavailable for 10 days'
                : 'e.g., Leaves turning yellow, curling edges'
            }
            value={symptoms}
            onChangeText={setSymptoms}
          />

          <Input
            label="Detailed Description"
            placeholder="Describe affected area, crop stage, and when you first noticed it..."
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <Input
            label="Broad Location (Village / Block - Optional)"
            placeholder="e.g., Daryapur Block (Sample)"
            value={location}
            onChangeText={setLocation}
          />

          <Button
            label={imageUri ? 'Change Selected Crop Image' : 'Attach Crop Image (Optional)'}
            variant="outline"
            onPress={handlePickImage}
            icon={<ImagePlus size={18} color={COLORS.primary} />}
          />

          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.previewImage} />
          ) : null}

          {formError ? <Text style={styles.error}>{formError}</Text> : null}

          <View style={styles.actionsRow}>
            <Button
              label="Save Draft"
              variant="outline"
              onPress={handleSaveDraft}
              icon={<Save size={16} color={COLORS.primary} />}
              style={styles.flexBtn}
            />
            <Button
              label="Submit Request"
              onPress={handleSubmit}
              loading={submitting}
              icon={<Send size={16} color={COLORS.textInverse} />}
              style={styles.flexBtn}
            />
          </View>
        </Card>
      )}

      {mockResponse ? (
        <Card>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Mock AI Triage Response</Text>
            <Badge label={mockResponse.requestId} tone="success" />
          </View>
          <Text style={styles.body}>{mockResponse.guidance}</Text>
          <Button
            label="Track Request Status"
            variant="secondary"
            onPress={() => router.push(`/request-details/${mockResponse.requestId}`)}
          />
        </Card>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
  },
  weatherBody: {
    gap: SPACING.xs,
  },
  weatherTemp: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primary,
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
  previewImage: {
    width: '100%',
    height: 160,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceMuted,
  },
  error: {
    ...TYPOGRAPHY.caption,
    color: COLORS.danger,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  flexBtn: {
    flex: 1,
  },
});
