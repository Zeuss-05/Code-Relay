export type LanguageCode = 'mr' | 'hi' | 'en';

export type ServiceCategory =
  | 'agriculture'
  | 'healthcare'
  | 'education'
  | 'schemes'
  | 'general';

export type RequestStatus =
  | 'Submitted'
  | 'Processing'
  | 'Under Review'
  | 'Awaiting Human Assistance'
  | 'Resolved'
  | 'Closed';

export type SyncStatus = 'synced' | 'pending' | 'draft';

export interface ConsentState {
  acceptedRequired: boolean;
  voiceRecordingOptIn: boolean;
  smsUpdatesOptIn: boolean;
  consentVersion: string;
  timestamp: string | null;
  withdrawnAt: string | null;
}

export interface RequestTimelineEvent {
  id: string;
  status: RequestStatus;
  note: string;
  actor: string;
  timestamp: string;
}

export interface CitizenRequest {
  id: string;
  idempotencyKey: string;
  category: ServiceCategory;
  title: string;
  description: string;
  aiSummary: string;
  escalationReason?: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  language: LanguageCode;
  consentSnapshot: ConsentState;
  assignedOfficer?: string;
  internalNotes?: string;
  humanReviewRequired: boolean;
  timeline: RequestTimelineEvent[];
  metadata?: Record<string, string | undefined>;
  syncStatus: SyncStatus;
}

export interface SchemeRecord {
  id: string;
  name: string;
  department: string;
  category: 'agriculture' | 'healthcare' | 'education';
  beneficiaries: string;
  eligibility: string;
  benefits: string;
  applicationProcess: string;
  requiredDocuments: string[];
  officialUrl: string;
  lastVerifiedDate: string;
  status: 'Active (Sample Reference)';
}

export interface VaaniMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  originalTranscript?: string;
  normalizedIntent?: string;
  confidence?: number;
  language: LanguageCode;
  timestamp: string;
  audioUri?: string;
  sourceCitation?: string;
  needsConfirmation?: boolean;
}

export interface AuditEvent {
  id: string;
  requestId?: string;
  action: string;
  actor: string;
  category: ServiceCategory | 'consent' | 'system';
  details: string;
  timestamp: string;
}

export interface WeatherInfo {
  location: string;
  temperatureC: number;
  condition: string;
  humidityPercent: number;
  rainfallAlert: string;
  advisory: string;
  source: string;
  updatedAt: string;
}

export interface HealthTopic {
  id: string;
  title: string;
  summary: string;
  guidance: string;
  whenToSeekCare: string;
  source: string;
}

export interface EducationResource {
  id: string;
  title: string;
  level: string;
  description: string;
  provider: string;
  type: 'Scholarship' | 'Learning' | 'Career';
  sourceUrl: string;
}

export interface CitizenProfile {
  id: string;
  displayName: string;
  district: string;
  block: string;
  isSyntheticProfile: boolean;
}

export interface NotificationPreferences {
  inAppUpdates: boolean;
  smsAlertsOptIn: boolean;
  schemeReminders: boolean;
}
