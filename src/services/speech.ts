import * as Speech from 'expo-speech';
import { getSpeechLocale } from '@/constants/i18n';
import { LanguageCode } from '@/types';

/**
 * Replaceable Speech Service Interface for SAARTHI / VAANI.
 * Future ASR (Whisper / Indic ASR), Indic TTS, and telephony adapters
 * can implement this interface without changing UI screens.
 */
export interface SpeechServiceInterface {
  speak(text: string, language: LanguageCode, rate?: number): Promise<void>;
  stopSpeaking(): Promise<void>;
  transcribeSimulated(audioUri: string | null, language: LanguageCode, hintText?: string): Promise<{
    transcript: string;
    confidence: number;
    isSimulated: true;
  }>;
}

const SIMULATED_UTTERANCES: Record<LanguageCode, string[]> = {
  mr: [
    'माझ्या cotton crop ला disease झालाय.',
    'Soyabean yellow होत आहे.',
    'Paani kami padtay, शेतीसाठी माहिती हवी आहे.',
  ],
  hi: [
    'मेरी कपास की फसल में पीलापन दिख रहा है।',
    'सरकारी किसान योजना की जानकारी चाहिए।',
    'पास के स्वास्थ्य केंद्र का समय जानना है।',
  ],
  en: [
    'My cotton crop leaves are turning yellow.',
    'I want information about PM-KISAN scheme.',
    'Please connect me to human assistance for water shortage.',
  ],
};

export const speechService: SpeechServiceInterface = {
  async speak(text: string, language: LanguageCode, rate = 0.95): Promise<void> {
    try {
      await Speech.stop();
      Speech.speak(text, {
        language: getSpeechLocale(language),
        rate,
      });
    } catch {
      // Gracefully ignore TTS errors on unsupported simulators/browsers
    }
  },

  async stopSpeaking(): Promise<void> {
    try {
      await Speech.stop();
    } catch {
      // Ignore
    }
  },

  /**
   * Prototype-only simulated ASR.
   * Does NOT claim live multilingual ASR; replaces with FastAPI / Whisper / Indic ASR later.
   */
  async transcribeSimulated(
    _audioUri: string | null,
    language: LanguageCode,
    hintText?: string
  ): Promise<{ transcript: string; confidence: number; isSimulated: true }> {
    if (hintText && hintText.trim().length > 0) {
      return {
        transcript: hintText.trim(),
        confidence: 0.92,
        isSimulated: true,
      };
    }
    const pool = SIMULATED_UTTERANCES[language] ?? SIMULATED_UTTERANCES.en;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return {
      transcript: picked,
      confidence: 0.78,
      isSimulated: true,
    };
  },
};
