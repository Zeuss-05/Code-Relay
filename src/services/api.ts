import {
  CitizenRequest,
  ConsentState,
  LanguageCode,
  SchemeRecord,
  ServiceCategory,
  WeatherInfo,
} from '@/types';
import {
  MOCK_REQUESTS,
  MOCK_SCHEMES,
  MOCK_WEATHER,
} from './mockData';
import { generateId } from '@/utils/id';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || '';
const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== 'false' || !API_BASE_URL || API_BASE_URL.includes('YOUR_LOCAL_IP');

async function requestBackend<T>(
  path: string,
  options?: RequestInit,
  timeoutMs = 3500
): Promise<T | null> {
  if (USE_MOCK || !API_BASE_URL) {
    return null;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      return null;
    }
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export interface VaaniReplyPayload {
  reply: string;
  normalizedIntent: string;
  confidence: number;
  sourceCitation: string;
  needsConfirmation: boolean;
  suggestedRoute?: string;
}

function generateMockVaaniReply(message: string, language: LanguageCode): VaaniReplyPayload {
  const lower = message.toLowerCase();

  // Mixed-language & domain keyword matching
  if (
    lower.includes('cotton') ||
    lower.includes('soyabean') ||
    lower.includes('disease') ||
    lower.includes('yellow') ||
    lower.includes('crop') ||
    lower.includes('पीक') ||
    lower.includes('फसल')
  ) {
    const replyByLang: Record<LanguageCode, string> = {
      mr: 'तुमच्या पिकाच्या (cotton/soyabean) पानांवरील लक्षणांची नोंद घेतली आहे. मी रासायनिक औषधांचे प्रमाण सुचवू शकत नाही, पण कृषी तज्ज्ञांच्या मदतीसाठी विनंती तयार करू शकतो. पुढे जायचे का?',
      hi: 'आपकी फसल में पीलेपन/रोग के लक्षण दर्ज किए गए हैं। मैं कीटनाशक की खुराक नहीं बता सकता, लेकिन सुरक्षित कृषि सहायता अनुरोध बना सकता हूँ। क्या आप आगे बढ़ना चाहते हैं?',
      en: 'I noted your crop symptom report (yellowing / possible disease). I cannot prescribe pesticide dosages, but I can help log a traceable Agriculture support case for officer review.',
    };
    return {
      reply: replyByLang[language],
      normalizedIntent: 'agriculture_crop_issue',
      confidence: 0.84,
      sourceCitation: 'SAARTHI Crop Triage Policy (Sample)',
      needsConfirmation: true,
      suggestedRoute: '/agriculture',
    };
  }

  if (lower.includes('paani') || lower.includes('water') || lower.includes('पाणी') || lower.includes('पानी')) {
    const replyByLang: Record<LanguageCode, string> = {
      mr: 'पाण्याच्या टंचाईबाबत माहिती नोंदवली आहे. तुम्ही कृषी विभागातील पाणी टंचाई तक्रार किंवा मानवी सहाय्य विभागात विनंती सबमिट करू शकता.',
      hi: 'पानी की कमी से जुड़ी जानकारी दर्ज की गई है। आप कृषि सेवा या मानव सहायता अनुभाग में अनुरोध दर्ज कर सकते हैं।',
      en: 'I understood this is about water shortage ("paani kami"). You can submit a Water Shortage report in the Agriculture module or request Human Assistance.',
    };
    return {
      reply: replyByLang[language],
      normalizedIntent: 'agriculture_water_shortage',
      confidence: 0.81,
      sourceCitation: 'SAARTHI Livelihoods Guidance (Sample)',
      needsConfirmation: true,
      suggestedRoute: '/agriculture',
    };
  }

  if (
    lower.includes('scheme') ||
    lower.includes('yojana') ||
    lower.includes('kisan') ||
    lower.includes('योजना') ||
    lower.includes('scholarship')
  ) {
    return {
      reply:
        'You can explore PM-KISAN, PMFBY, Ayushman Bharat PM-JAY, and National Scholarship Portal in the Government Schemes Navigator. Note: final eligibility is determined only by official portals.',
      normalizedIntent: 'scheme_discovery',
      confidence: 0.89,
      sourceCitation: 'SAARTHI Scheme Navigator (Sample Reference)',
      needsConfirmation: false,
      suggestedRoute: '/schemes',
    };
  }

  if (
    lower.includes('health') ||
    lower.includes('doctor') ||
    lower.includes('fever') ||
    lower.includes('आरोग्य') ||
    lower.includes('स्वास्थ्य')
  ) {
    return {
      reply:
        'For health questions, SAARTHI provides general public health information only and does not replace a qualified doctor. If this is an emergency, please contact local emergency services (108 / 112) immediately.',
      normalizedIntent: 'healthcare_navigation',
      confidence: 0.87,
      sourceCitation: 'SAARTHI Health Safety Boundary',
      needsConfirmation: false,
      suggestedRoute: '/healthcare',
    };
  }

  if (lower.includes('human') || lower.includes('officer') || lower.includes('help') || lower.includes('मदत')) {
    return {
      reply:
        'I can connect you to a human assistance request form so a community officer can review your case and follow up.',
      normalizedIntent: 'human_escalation',
      confidence: 0.9,
      sourceCitation: 'SAARTHI Human Handoff Policy',
      needsConfirmation: false,
      suggestedRoute: '/request-details/escalate',
    };
  }

  const fallbackByLang: Record<LanguageCode, string> = {
    mr: 'मी तुमचा संदेश ऐकला आहे. कृपया तुम्ही कृषी, आरोग्य, शिक्षण किंवा सरकारी योजनांपैकी कोणती मदत हवी आहे ते स्पष्ट कराल का?',
    hi: 'मैंने आपका संदेश प्राप्त किया है। कृपया बताएं कि आपको कृषि, स्वास्थ्य, शिक्षा या सरकारी योजनाओं में से किस विषय में मदद चाहिए?',
    en: 'I received your message. Could you clarify if you need help with Agriculture, Healthcare, Education, Government Schemes, or Human Assistance?',
  };

  return {
    reply: fallbackByLang[language],
    normalizedIntent: 'clarification_needed',
    confidence: 0.62,
    sourceCitation: 'VAANI Turn Manager (Prototype)',
    needsConfirmation: true,
  };
}

/**
 * FastAPI-compatible API Service Layer.
 * Automatically falls back to local mock implementations when backend is unavailable.
 */
export const apiService = {
  isMockMode: USE_MOCK,
  baseUrl: API_BASE_URL,

  async getHealth(): Promise<{ status: 'ok' | 'mock'; backendReachable: boolean }> {
    const remote = await requestBackend<{ status: string }>('/health');
    if (remote) {
      return { status: 'ok', backendReachable: true };
    }
    return { status: 'mock', backendReachable: false };
  },

  async submitConsent(consent: ConsentState): Promise<{ saved: boolean; mode: 'api' | 'mock' }> {
    const remote = await requestBackend<{ saved: boolean }>('/api/consent', {
      method: 'POST',
      body: JSON.stringify(consent),
    });
    return { saved: true, mode: remote ? 'api' : 'mock' };
  },

  async createRequest(req: CitizenRequest): Promise<{ request: CitizenRequest; mode: 'api' | 'mock' }> {
    const remote = await requestBackend<CitizenRequest>('/api/requests', {
      method: 'POST',
      body: JSON.stringify(req),
    });
    if (remote) {
      return { request: { ...remote, syncStatus: 'synced' }, mode: 'api' };
    }
    return { request: req, mode: 'mock' };
  },

  async getRequests(): Promise<{ requests: CitizenRequest[]; mode: 'api' | 'mock' }> {
    const remote = await requestBackend<CitizenRequest[]>('/api/requests');
    if (remote) {
      return { requests: remote, mode: 'api' };
    }
    return { requests: MOCK_REQUESTS, mode: 'mock' };
  },

  async getRequestById(requestId: string): Promise<{ request: CitizenRequest | null; mode: 'api' | 'mock' }> {
    const remote = await requestBackend<CitizenRequest>(`/api/requests/${encodeURIComponent(requestId)}`);
    if (remote) {
      return { request: remote, mode: 'api' };
    }
    const found = MOCK_REQUESTS.find((r) => r.id === requestId) ?? null;
    return { request: found, mode: 'mock' };
  },

  async sendVaaniMessage(
    message: string,
    language: LanguageCode
  ): Promise<{ data: VaaniReplyPayload; mode: 'api' | 'mock' }> {
    const remote = await requestBackend<VaaniReplyPayload>('/api/vaani/message', {
      method: 'POST',
      body: JSON.stringify({ message, language }),
    });
    if (remote) {
      return { data: remote, mode: 'api' };
    }
    return { data: generateMockVaaniReply(message, language), mode: 'mock' };
  },

  async submitEscalation(payload: {
    category: ServiceCategory;
    reason: string;
    description: string;
    language: LanguageCode;
    consentSnapshot: ConsentState;
  }): Promise<{ escalationId: string; mode: 'api' | 'mock' }> {
    const remote = await requestBackend<{ escalationId: string }>('/api/escalations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (remote) {
      return { escalationId: remote.escalationId, mode: 'api' };
    }
    return { escalationId: generateId('ESC'), mode: 'mock' };
  },

  async getSchemes(): Promise<{ schemes: SchemeRecord[]; mode: 'api' | 'mock' }> {
    const remote = await requestBackend<SchemeRecord[]>('/api/schemes');
    if (remote) {
      return { schemes: remote, mode: 'api' };
    }
    return { schemes: MOCK_SCHEMES, mode: 'mock' };
  },

  async getAgricultureWeather(): Promise<{ weather: WeatherInfo; mode: 'api' | 'mock' }> {
    const remote = await requestBackend<WeatherInfo>('/api/agriculture/weather');
    if (remote) {
      return { weather: remote, mode: 'api' };
    }
    return { weather: MOCK_WEATHER, mode: 'mock' };
  },
};
