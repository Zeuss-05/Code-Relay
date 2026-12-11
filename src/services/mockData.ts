import {
  AuditEvent,
  CitizenProfile,
  CitizenRequest,
  ConsentState,
  EducationResource,
  HealthTopic,
  SchemeRecord,
  VaaniMessage,
  WeatherInfo,
} from '@/types';

export const DEFAULT_CONSENT_SNAPSHOT: ConsentState = {
  acceptedRequired: true,
  voiceRecordingOptIn: false,
  smsUpdatesOptIn: false,
  consentVersion: '1.0-prototype',
  timestamp: '2026-12-01T09:00:00.000Z',
  withdrawnAt: null,
};

export const MOCK_CITIZEN_PROFILE: CitizenProfile = {
  id: 'SYN-CITIZEN-001',
  displayName: 'Demo Citizen (Synthetic Profile)',
  district: 'Amravati (Sample)',
  block: 'Daryapur (Sample)',
  isSyntheticProfile: true,
};

export const MOCK_SCHEMES: SchemeRecord[] = [
  {
    id: 'scheme-pm-kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    department: 'Ministry of Agriculture & Farmers Welfare',
    category: 'agriculture',
    beneficiaries: 'Small and marginal landholding farmer families (subject to official exclusions)',
    eligibility:
      'Cultivable landholding farmer families as per state land records. Final eligibility is determined by official portal verification.',
    benefits:
      'Income support of ₹6,000 per year in three equal installments of ₹2,000 (sample reference summary).',
    applicationProcess:
      'Register via PM-KISAN portal or nearest Common Service Centre (CSC) with Aadhaar and land record details.',
    requiredDocuments: ['Aadhaar Card', 'Landholding Record (7/12 extract)', 'Bank Account linked with Aadhaar'],
    officialUrl: 'https://pmkisan.gov.in/',
    lastVerifiedDate: '2026-11-15',
    status: 'Active (Sample Reference)',
  },
  {
    id: 'scheme-pmfby',
    name: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
    department: 'Ministry of Agriculture & Farmers Welfare',
    category: 'agriculture',
    beneficiaries: 'Farmers growing notified crops in notified areas',
    eligibility:
      'Loanee and non-loanee farmers cultivating notified Kharif/Rabi crops within cutoff dates.',
    benefits:
      'Crop insurance coverage against natural calamities, pests, and crop loss post-harvest (terms per seasonal notification).',
    applicationProcess:
      'Enroll through bank branch, CSC, or PMFBY portal before the seasonal cutoff date.',
    requiredDocuments: ['Aadhaar Card', 'Land Record / Sowing Certificate', 'Bank Passbook'],
    officialUrl: 'https://pmfby.gov.in/',
    lastVerifiedDate: '2026-11-15',
    status: 'Active (Sample Reference)',
  },
  {
    id: 'scheme-pm-jay',
    name: 'Ayushman Bharat – PM-JAY',
    department: 'National Health Authority (NHA)',
    category: 'healthcare',
    beneficiaries: 'Eligible vulnerable families identified under SECC / state criteria',
    eligibility:
      'Families listed in eligible beneficiary databases. Check eligibility on the official PM-JAY portal or nearest empanelled hospital.',
    benefits:
      'Health cover up to ₹5 lakh per family per year for secondary and tertiary care hospitalization at empanelled hospitals.',
    applicationProcess:
      'Verify eligibility online or at an Ayushman Mitra desk in an empanelled hospital with Aadhaar / Ration Card.',
    requiredDocuments: ['Aadhaar Card', 'Ration Card / Family ID'],
    officialUrl: 'https://pmjay.gov.in/',
    lastVerifiedDate: '2026-11-15',
    status: 'Active (Sample Reference)',
  },
  {
    id: 'scheme-nsp',
    name: 'National Scholarship Portal (NSP)',
    department: 'Ministry of Electronics & IT / Education Ministries',
    category: 'education',
    beneficiaries: 'School, pre-matric, post-matric, and college students from eligible categories',
    eligibility:
      'Varies by central/state scheme (income limit, marks, and category criteria apply).',
    benefits:
      'Direct-to-bank scholarship support for tuition fees and maintenance allowance (scheme dependent).',
    applicationProcess:
      'Complete One-Time Registration (OTR) on NSP, submit form, and complete institution verification.',
    requiredDocuments: ['Aadhaar / OTR ID', 'Previous Marksheet', 'Income & Caste Certificate (if applicable)', 'Bank Passbook'],
    officialUrl: 'https://scholarships.gov.in/',
    lastVerifiedDate: '2026-11-15',
    status: 'Active (Sample Reference)',
  },
  {
    id: 'scheme-soil-health',
    name: 'Soil Health Card Scheme (Sample Reference)',
    department: 'Department of Agriculture & Farmers Welfare',
    category: 'agriculture',
    beneficiaries: 'All farmers seeking soil nutrient testing',
    eligibility: 'Farmers with cultivable agricultural land.',
    benefits: 'Crop-wise nutrient status report and fertilizer guidance from soil testing labs.',
    applicationProcess: 'Contact local Krishi Vigyan Kendra (KVK) or state agriculture department.',
    requiredDocuments: ['Farmer ID / Aadhaar', 'Land plot details'],
    officialUrl: 'https://soilhealth.dac.gov.in/',
    lastVerifiedDate: '2026-11-10',
    status: 'Active (Sample Reference)',
  },
  {
    id: 'scheme-jsy',
    name: 'Janani Suraksha Yojana (JSY) (Sample Reference)',
    department: 'Ministry of Health & Family Welfare',
    category: 'healthcare',
    beneficiaries: 'Pregnant women for safe institutional delivery',
    eligibility: 'As per state/rural category guidelines under National Health Mission.',
    benefits: 'Cash assistance and maternal support through ASHA worker / government health centre.',
    applicationProcess: 'Register with local ASHA worker or Primary Health Centre (PHC).',
    requiredDocuments: ['MCP Card', 'Aadhaar Card', 'Bank Account Details'],
    officialUrl: 'https://nhm.gov.in/',
    lastVerifiedDate: '2026-11-10',
    status: 'Active (Sample Reference)',
  },
];

export const MOCK_REQUESTS: CitizenRequest[] = [
  {
    id: 'SAR-20261206-A8K2M1',
    idempotencyKey: 'seed-agri-001',
    category: 'agriculture',
    title: 'Cotton leaf curl & yellowing observation',
    description: 'Cotton crop leaves showing yellowing and curling in 2-acre plot (synthetic demo case).',
    aiSummary:
      'Farmer reported cotton leaf yellowing and curling. Grounded reference provided; flagged for KVK/officer review because visual confirmation is needed.',
    escalationReason: 'Visual confirmation required before recommending crop protection action.',
    status: 'Under Review',
    createdAt: '2026-12-06T08:30:00.000Z',
    updatedAt: '2026-12-07T10:15:00.000Z',
    language: 'mr',
    consentSnapshot: DEFAULT_CONSENT_SNAPSHOT,
    assignedOfficer: 'Agri Extension Officer (Demo)',
    internalNotes: 'Scheduled follow-up call with local KVK guidance.',
    humanReviewRequired: true,
    syncStatus: 'synced',
    metadata: { crop: 'Cotton', section: 'disease' },
    timeline: [
      {
        id: 'tl-1',
        status: 'Submitted',
        note: 'Request logged via VAANI (Synthetic Demo).',
        actor: 'System',
        timestamp: '2026-12-06T08:30:00.000Z',
      },
      {
        id: 'tl-2',
        status: 'Under Review',
        note: 'Assigned to Agri Extension Officer (Demo).',
        actor: 'Triage Router',
        timestamp: '2026-12-07T10:15:00.000Z',
      },
    ],
  },
  {
    id: 'SAR-20261207-H3N9P4',
    idempotencyKey: 'seed-health-001',
    category: 'healthcare',
    title: 'Primary Health Centre (PHC) referral enquiry',
    description: 'Seeking nearest PHC timings and maternal checkup schedule (synthetic demo case).',
    aiSummary:
      'Citizen requested general PHC service pathway information. Routed for community health worker callback.',
    escalationReason: 'Citizen requested human assistance for local clinic schedule.',
    status: 'Awaiting Human Assistance',
    createdAt: '2026-12-07T11:20:00.000Z',
    updatedAt: '2026-12-07T11:25:00.000Z',
    language: 'hi',
    consentSnapshot: DEFAULT_CONSENT_SNAPSHOT,
    humanReviewRequired: true,
    syncStatus: 'synced',
    metadata: { topic: 'Maternal & Child Care' },
    timeline: [
      {
        id: 'tl-3',
        status: 'Submitted',
        note: 'Healthcare navigation request submitted.',
        actor: 'System',
        timestamp: '2026-12-07T11:20:00.000Z',
      },
      {
        id: 'tl-4',
        status: 'Awaiting Human Assistance',
        note: 'Queued for ASHA / Health Worker callback.',
        actor: 'Safety Policy',
        timestamp: '2026-12-07T11:25:00.000Z',
      },
    ],
  },
  {
    id: 'SAR-20261208-E5Q7R2',
    idempotencyKey: 'seed-edu-001',
    category: 'education',
    title: 'Post-matric scholarship document checklist',
    description: 'Student asking about documents needed for NSP post-matric scholarship (synthetic demo case).',
    aiSummary:
      'Provided NSP sample checklist and official portal link. Marked resolved with reference.',
    status: 'Resolved',
    createdAt: '2026-12-08T06:45:00.000Z',
    updatedAt: '2026-12-08T07:00:00.000Z',
    language: 'en',
    consentSnapshot: DEFAULT_CONSENT_SNAPSHOT,
    assignedOfficer: 'Education Helpdesk (Demo)',
    humanReviewRequired: false,
    syncStatus: 'synced',
    metadata: { enquiryType: 'scholarship', studentLevel: 'Undergraduate' },
    timeline: [
      {
        id: 'tl-5',
        status: 'Submitted',
        note: 'Education enquiry submitted.',
        actor: 'System',
        timestamp: '2026-12-08T06:45:00.000Z',
      },
      {
        id: 'tl-6',
        status: 'Resolved',
        note: 'Shared verified NSP sample checklist and portal URL.',
        actor: 'Education Helpdesk (Demo)',
        timestamp: '2026-12-08T07:00:00.000Z',
      },
    ],
  },
];

export const MOCK_VAANI_MESSAGES: VaaniMessage[] = [
  {
    id: 'vaani-welcome-1',
    role: 'assistant',
    text: 'Namaskar! I am VAANI, SAARTHI’s voice & text assistant. You can speak or type in Marathi, Hindi, English, or mixed language (e.g., "माझ्या cotton crop ला disease झालाय.").',
    language: 'en',
    timestamp: '2026-12-08T08:00:00.000Z',
    sourceCitation: 'SAARTHI Assistant (Prototype)',
  },
];

export const MOCK_AUDIT_EVENTS: AuditEvent[] = [
  {
    id: 'aud-1',
    requestId: 'SAR-20261206-A8K2M1',
    action: 'CONSENT_VERIFIED',
    actor: 'System',
    category: 'consent',
    details: 'Required data processing consent verified (v1.0-prototype). Voice recording opt-in: false.',
    timestamp: '2026-12-06T08:30:00.000Z',
  },
  {
    id: 'aud-2',
    requestId: 'SAR-20261206-A8K2M1',
    action: 'ESCALATED_TO_HUMAN',
    actor: 'Safety Policy',
    category: 'agriculture',
    details: 'Escalated cotton disease report to Agri Extension Officer (Demo) for safe inspection.',
    timestamp: '2026-12-06T08:31:00.000Z',
  },
  {
    id: 'aud-3',
    requestId: 'SAR-20261207-H3N9P4',
    action: 'HUMAN_ASSISTANCE_QUEUED',
    actor: 'System',
    category: 'healthcare',
    details: 'Healthcare navigation request queued for human callback.',
    timestamp: '2026-12-07T11:25:00.000Z',
  },
];

export const MOCK_WEATHER: WeatherInfo = {
  location: 'Amravati District (Sample Fixture)',
  temperatureC: 29,
  condition: 'Partly Cloudy, Light Breeze',
  humidityPercent: 58,
  rainfallAlert: 'No heavy rainfall alert for next 24 hours (Mock Forecast).',
  advisory:
    'Suitable window for routine field inspection. Verify local IMD bulletin before spraying or irrigation decisions.',
  source: 'Mock Weather Adapter (Open/IMD Placeholder)',
  updatedAt: '2026-12-08T07:30:00.000Z',
};

export const MOCK_HEALTH_TOPICS: HealthTopic[] = [
  {
    id: 'ht-fever',
    title: 'Fever & Seasonal Viral Care (General Info)',
    summary: 'Basic hydration, rest, and temperature monitoring guidance.',
    guidance:
      'Keep hydrated with clean water/ORS, rest adequately, and monitor temperature. Do not self-medicate antibiotics.',
    whenToSeekCare:
      'Visit a PHC or doctor immediately if fever exceeds 102°F, lasts over 48 hours, or is accompanied by breathing trouble, rash, or confusion.',
    source: 'Public Health Reference (Sample)',
  },
  {
    id: 'ht-maternal',
    title: 'Maternal & Child Health Services',
    summary: 'Routine antenatal checkups, iron-folic supplementation, and immunization.',
    guidance:
      'Register early with your local ASHA worker or Anganwadi centre for MCP card tracking and scheduled checkups.',
    whenToSeekCare:
      'Seek immediate medical care for severe headache, blurred vision, bleeding, or reduced fetal movement.',
    source: 'NHM Public Reference (Sample)',
  },
  {
    id: 'ht-waterborne',
    title: 'Clean Water & Diarrhoea Prevention',
    summary: 'ORS preparation and safe drinking water practices.',
    guidance:
      'Use boiled or chlorinated water. Give Oral Rehydration Solution (ORS) in small frequent sips if loose motions occur.',
    whenToSeekCare:
      'Seek urgent medical care if there is extreme thirst, sunken eyes, blood in stool, or inability to drink fluids.',
    source: 'Public Health Reference (Sample)',
  },
];

export const MOCK_EDUCATION_RESOURCES: EducationResource[] = [
  {
    id: 'edu-1',
    title: 'National Scholarship Portal (NSP) Guide',
    level: 'Class 9 to Postgraduate',
    description: 'Step-by-step sample guide for OTR registration and document readiness.',
    provider: 'NSP Public Portal (Sample)',
    type: 'Scholarship',
    sourceUrl: 'https://scholarships.gov.in/',
  },
  {
    id: 'edu-2',
    title: 'DIKSHA Digital Learning Textbooks',
    level: 'Classes 1 to 12 (Marathi, Hindi, English)',
    description: 'Free NCERT and state-board textbooks, audio lessons, and practice quizzes.',
    provider: 'Ministry of Education (Sample)',
    type: 'Learning',
    sourceUrl: 'https://diksha.gov.in/',
  },
  {
    id: 'edu-3',
    title: 'Skill India Digital Vocational Courses',
    level: 'Youth & Adult Learners',
    description: 'Short-term skill training modules in agriculture tech, tailoring, and digital literacy.',
    provider: 'Skill India Digital (Sample)',
    type: 'Career',
    sourceUrl: 'https://www.skillindiadigital.gov.in/',
  },
];
