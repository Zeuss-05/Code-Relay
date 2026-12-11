import { create } from 'zustand';
import {
  AuditEvent,
  CitizenProfile,
  CitizenRequest,
  ConsentState,
  LanguageCode,
  NotificationPreferences,
  RequestStatus,
  SchemeRecord,
  ServiceCategory,
  VaaniMessage,
} from '@/types';
import { storage } from '@/services/storage';
import { apiService } from '@/services/api';
import {
  MOCK_AUDIT_EVENTS,
  MOCK_CITIZEN_PROFILE,
  MOCK_REQUESTS,
  MOCK_SCHEMES,
  MOCK_VAANI_MESSAGES,
} from '@/services/mockData';
import { createIdempotencyKey, generateId, generateRequestId } from '@/utils/id';

export interface OfflineDraft {
  id: string;
  category: ServiceCategory;
  title: string;
  description: string;
  createdAt: string;
}

interface CreateRequestInput {
  category: ServiceCategory;
  title: string;
  description: string;
  aiSummary: string;
  escalationReason?: string;
  humanReviewRequired?: boolean;
  metadata?: Record<string, string | undefined>;
}

interface AppState {
  hydrated: boolean;
  isOnline: boolean;
  isSyncing: boolean;
  language: LanguageCode;
  onboardingCompleted: boolean;
  consent: ConsentState;
  profile: CitizenProfile;
  requests: CitizenRequest[];
  drafts: OfflineDraft[];
  syncQueue: string[]; // request IDs pending sync
  schemes: SchemeRecord[];
  vaaniMessages: VaaniMessage[];
  auditEvents: AuditEvent[];
  notificationPrefs: NotificationPreferences;

  hydrate: () => Promise<void>;
  setOnlineStatus: (online: boolean) => void;
  setLanguage: (lang: LanguageCode) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  saveConsent: (partial: Pick<ConsentState, 'acceptedRequired' | 'voiceRecordingOptIn' | 'smsUpdatesOptIn'>) => Promise<void>;
  withdrawOptionalConsent: () => Promise<void>;
  updateNotificationPrefs: (prefs: Partial<NotificationPreferences>) => Promise<void>;

  submitRequest: (input: CreateRequestInput) => Promise<{ request: CitizenRequest; deduplicated: boolean }>;
  saveDraft: (draft: Omit<OfflineDraft, 'id' | 'createdAt'>) => Promise<OfflineDraft>;
  removeDraft: (draftId: string) => Promise<void>;
  syncPendingRequests: () => Promise<number>;

  addVaaniMessage: (msg: Omit<VaaniMessage, 'id' | 'timestamp'>) => Promise<VaaniMessage>;
  clearVaaniMessages: () => Promise<void>;

  refreshSchemes: () => Promise<void>;

  // Demo-only Admin Actions (no client-side auth enforcement claimed)
  adminUpdateRequest: (
    requestId: string,
    updates: {
      status?: RequestStatus;
      assignedOfficer?: string;
      internalNotes?: string;
      timelineNote?: string;
    }
  ) => Promise<void>;
}

const INITIAL_CONSENT: ConsentState = {
  acceptedRequired: false,
  voiceRecordingOptIn: false,
  smsUpdatesOptIn: false,
  consentVersion: '1.0-prototype',
  timestamp: null,
  withdrawnAt: null,
};

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  isOnline: true,
  isSyncing: false,
  language: 'en',
  onboardingCompleted: false,
  consent: INITIAL_CONSENT,
  profile: MOCK_CITIZEN_PROFILE,
  requests: MOCK_REQUESTS,
  drafts: [],
  syncQueue: [],
  schemes: MOCK_SCHEMES,
  vaaniMessages: MOCK_VAANI_MESSAGES,
  auditEvents: MOCK_AUDIT_EVENTS,
  notificationPrefs: {
    inAppUpdates: true,
    smsAlertsOptIn: false,
    schemeReminders: true,
  },

  hydrate: async () => {
    try {
      const [
        savedLang,
        onboardingDone,
        savedConsent,
        savedRequests,
        savedDrafts,
        savedQueue,
        savedSchemes,
        savedMessages,
        savedAudit,
        savedNotif,
      ] = await Promise.all([
        storage.getJson<LanguageCode>(storage.KEYS.LANGUAGE),
        storage.getJson<boolean>(storage.KEYS.ONBOARDING_DONE),
        storage.getSecureJson<ConsentState>(storage.KEYS.CONSENT_STATE),
        storage.getJson<CitizenRequest[]>(storage.KEYS.REQUESTS),
        storage.getJson<OfflineDraft[]>(storage.KEYS.DRAFTS),
        storage.getJson<string[]>(storage.KEYS.SYNC_QUEUE),
        storage.getJson<SchemeRecord[]>(storage.KEYS.SCHEMES_CACHE),
        storage.getJson<VaaniMessage[]>(storage.KEYS.VAANI_MESSAGES),
        storage.getJson<AuditEvent[]>(storage.KEYS.AUDIT_EVENTS),
        storage.getJson<NotificationPreferences>(storage.KEYS.NOTIFICATION_PREFS),
      ]);

      set({
        hydrated: true,
        language: savedLang ?? 'en',
        onboardingCompleted: onboardingDone ?? false,
        consent: savedConsent ?? INITIAL_CONSENT,
        requests: savedRequests && savedRequests.length > 0 ? savedRequests : MOCK_REQUESTS,
        drafts: savedDrafts ?? [],
        syncQueue: savedQueue ?? [],
        schemes: savedSchemes && savedSchemes.length > 0 ? savedSchemes : MOCK_SCHEMES,
        vaaniMessages: savedMessages && savedMessages.length > 0 ? savedMessages : MOCK_VAANI_MESSAGES,
        auditEvents: savedAudit && savedAudit.length > 0 ? savedAudit : MOCK_AUDIT_EVENTS,
        notificationPrefs: savedNotif ?? {
          inAppUpdates: true,
          smsAlertsOptIn: savedConsent?.smsUpdatesOptIn ?? false,
          schemeReminders: true,
        },
      });
    } catch {
      set({ hydrated: true });
    }
  },

  setOnlineStatus: (online) => {
    set({ isOnline: online });
  },

  setLanguage: async (lang) => {
    set({ language: lang });
    await storage.setJson(storage.KEYS.LANGUAGE, lang);
  },

  completeOnboarding: async () => {
    set({ onboardingCompleted: true });
    await storage.setJson(storage.KEYS.ONBOARDING_DONE, true);
  },

  saveConsent: async (partial) => {
    const now = new Date().toISOString();
    const nextConsent: ConsentState = {
      acceptedRequired: partial.acceptedRequired,
      voiceRecordingOptIn: partial.voiceRecordingOptIn,
      smsUpdatesOptIn: partial.smsUpdatesOptIn,
      consentVersion: '1.0-prototype',
      timestamp: now,
      withdrawnAt: null,
    };

    const nextAudit: AuditEvent = {
      id: generateId('aud'),
      action: 'CONSENT_UPDATED',
      actor: 'Citizen',
      category: 'consent',
      details: `Consent saved (required=${nextConsent.acceptedRequired}, voice=${nextConsent.voiceRecordingOptIn}, sms=${nextConsent.smsUpdatesOptIn}).`,
      timestamp: now,
    };

    const auditEvents = [nextAudit, ...get().auditEvents];
    const nextNotif: NotificationPreferences = {
      ...get().notificationPrefs,
      smsAlertsOptIn: nextConsent.smsUpdatesOptIn,
    };

    set({ consent: nextConsent, auditEvents, notificationPrefs: nextNotif });
    await Promise.all([
      storage.setSecureJson(storage.KEYS.CONSENT_STATE, nextConsent),
      storage.setJson(storage.KEYS.AUDIT_EVENTS, auditEvents),
      storage.setJson(storage.KEYS.NOTIFICATION_PREFS, nextNotif),
    ]);
    await apiService.submitConsent(nextConsent);
  },

  withdrawOptionalConsent: async () => {
    const now = new Date().toISOString();
    const prev = get().consent;
    const nextConsent: ConsentState = {
      ...prev,
      voiceRecordingOptIn: false,
      smsUpdatesOptIn: false,
      withdrawnAt: now,
    };
    const nextAudit: AuditEvent = {
      id: generateId('aud'),
      action: 'OPTIONAL_CONSENT_WITHDRAWN',
      actor: 'Citizen',
      category: 'consent',
      details: 'Citizen withdrew optional voice recording and SMS update permissions.',
      timestamp: now,
    };
    const auditEvents = [nextAudit, ...get().auditEvents];
    const nextNotif: NotificationPreferences = {
      ...get().notificationPrefs,
      smsAlertsOptIn: false,
    };

    set({ consent: nextConsent, auditEvents, notificationPrefs: nextNotif });
    await Promise.all([
      storage.setSecureJson(storage.KEYS.CONSENT_STATE, nextConsent),
      storage.setJson(storage.KEYS.AUDIT_EVENTS, auditEvents),
      storage.setJson(storage.KEYS.NOTIFICATION_PREFS, nextNotif),
    ]);
  },

  updateNotificationPrefs: async (prefs) => {
    const next = { ...get().notificationPrefs, ...prefs };
    set({ notificationPrefs: next });
    await storage.setJson(storage.KEYS.NOTIFICATION_PREFS, next);
  },

  submitRequest: async (input) => {
    const state = get();
    const idempotencyKey = createIdempotencyKey(input.category, `${input.title}:${input.description}`);

    // Duplicate submission prevention
    const existing = state.requests.find((r) => r.idempotencyKey === idempotencyKey);
    if (existing) {
      return { request: existing, deduplicated: true };
    }

    const now = new Date().toISOString();
    const requestId = generateRequestId();
    const initialStatus: RequestStatus = input.humanReviewRequired
      ? 'Awaiting Human Assistance'
      : 'Submitted';

    const newRequest: CitizenRequest = {
      id: requestId,
      idempotencyKey,
      category: input.category,
      title: input.title,
      description: input.description,
      aiSummary: input.aiSummary,
      escalationReason: input.escalationReason,
      status: initialStatus,
      createdAt: now,
      updatedAt: now,
      language: state.language,
      consentSnapshot: state.consent,
      humanReviewRequired: Boolean(input.humanReviewRequired),
      metadata: input.metadata,
      syncStatus: state.isOnline ? 'synced' : 'pending',
      timeline: [
        {
          id: generateId('tl'),
          status: 'Submitted',
          note: 'Request created locally with unique ID.',
          actor: 'Citizen App',
          timestamp: now,
        },
        ...(input.humanReviewRequired
          ? [
              {
                id: generateId('tl'),
                status: 'Awaiting Human Assistance' as RequestStatus,
                note: input.escalationReason || 'Flagged for human review.',
                actor: 'Triage Policy',
                timestamp: now,
              },
            ]
          : []),
      ],
    };

    if (state.isOnline) {
      await apiService.createRequest(newRequest);
    }

    const nextRequests = [newRequest, ...state.requests];
    const nextQueue = state.isOnline ? state.syncQueue : [...state.syncQueue, newRequest.id];
    const nextAudit: AuditEvent = {
      id: generateId('aud'),
      requestId: newRequest.id,
      action: input.humanReviewRequired ? 'REQUEST_ESCALATED' : 'REQUEST_CREATED',
      actor: 'Citizen App',
      category: input.category,
      details: `${newRequest.title} (${newRequest.status}, sync=${newRequest.syncStatus})`,
      timestamp: now,
    };
    const nextAuditEvents = [nextAudit, ...state.auditEvents];

    set({
      requests: nextRequests,
      syncQueue: nextQueue,
      auditEvents: nextAuditEvents,
    });

    await Promise.all([
      storage.setJson(storage.KEYS.REQUESTS, nextRequests),
      storage.setJson(storage.KEYS.SYNC_QUEUE, nextQueue),
      storage.setJson(storage.KEYS.AUDIT_EVENTS, nextAuditEvents),
    ]);

    return { request: newRequest, deduplicated: false };
  },

  saveDraft: async (draft) => {
    const newDraft: OfflineDraft = {
      ...draft,
      id: generateId('draft'),
      createdAt: new Date().toISOString(),
    };
    const next = [newDraft, ...get().drafts];
    set({ drafts: next });
    await storage.setJson(storage.KEYS.DRAFTS, next);
    return newDraft;
  },

  removeDraft: async (draftId) => {
    const next = get().drafts.filter((d) => d.id !== draftId);
    set({ drafts: next });
    await storage.setJson(storage.KEYS.DRAFTS, next);
  },

  syncPendingRequests: async () => {
    const state = get();
    if (!state.isOnline || state.isSyncing || state.syncQueue.length === 0) {
      return 0;
    }
    set({ isSyncing: true });
    let syncedCount = 0;
    const remainingQueue: string[] = [];
    const updatedRequests = [...state.requests];

    for (const reqId of state.syncQueue) {
      const idx = updatedRequests.findIndex((r) => r.id === reqId);
      if (idx === -1) continue;
      try {
        await apiService.createRequest(updatedRequests[idx]);
        updatedRequests[idx] = {
          ...updatedRequests[idx],
          syncStatus: 'synced',
          updatedAt: new Date().toISOString(),
        };
        syncedCount += 1;
      } catch {
        remainingQueue.push(reqId);
      }
    }

    set({
      requests: updatedRequests,
      syncQueue: remainingQueue,
      isSyncing: false,
    });
    await Promise.all([
      storage.setJson(storage.KEYS.REQUESTS, updatedRequests),
      storage.setJson(storage.KEYS.SYNC_QUEUE, remainingQueue),
    ]);
    return syncedCount;
  },

  addVaaniMessage: async (msg) => {
    const fullMsg: VaaniMessage = {
      ...msg,
      id: generateId('msg'),
      timestamp: new Date().toISOString(),
    };
    const next = [...get().vaaniMessages, fullMsg];
    set({ vaaniMessages: next });
    await storage.setJson(storage.KEYS.VAANI_MESSAGES, next);
    return fullMsg;
  },

  clearVaaniMessages: async () => {
    set({ vaaniMessages: MOCK_VAANI_MESSAGES });
    await storage.setJson(storage.KEYS.VAANI_MESSAGES, MOCK_VAANI_MESSAGES);
  },

  refreshSchemes: async () => {
    const { schemes } = await apiService.getSchemes();
    set({ schemes });
    await storage.setJson(storage.KEYS.SCHEMES_CACHE, schemes);
  },

  adminUpdateRequest: async (requestId, updates) => {
    const now = new Date().toISOString();
    const state = get();
    const nextRequests = state.requests.map((req) => {
      if (req.id !== requestId) return req;
      const nextStatus = updates.status ?? req.status;
      const newEvent = {
        id: generateId('tl'),
        status: nextStatus,
        note:
          updates.timelineNote ||
          (updates.assignedOfficer
            ? `Assigned to ${updates.assignedOfficer}`
            : `Status updated to ${nextStatus} (Admin Demo)`),
        actor: updates.assignedOfficer || req.assignedOfficer || 'Demo Officer',
        timestamp: now,
      };
      return {
        ...req,
        status: nextStatus,
        assignedOfficer: updates.assignedOfficer ?? req.assignedOfficer,
        internalNotes: updates.internalNotes ?? req.internalNotes,
        updatedAt: now,
        timeline: [...req.timeline, newEvent],
      };
    });

    const nextAudit: AuditEvent = {
      id: generateId('aud'),
      requestId,
      action: 'ADMIN_DEMO_UPDATE',
      actor: updates.assignedOfficer || 'Demo Officer',
      category: 'system',
      details: `Updated request ${requestId}: status=${updates.status ?? 'unchanged'}, officer=${updates.assignedOfficer ?? 'unchanged'}`,
      timestamp: now,
    };
    const nextAuditEvents = [nextAudit, ...state.auditEvents];

    set({ requests: nextRequests, auditEvents: nextAuditEvents });
    await Promise.all([
      storage.setJson(storage.KEYS.REQUESTS, nextRequests),
      storage.setJson(storage.KEYS.AUDIT_EVENTS, nextAuditEvents),
    ]);
  },
}));
