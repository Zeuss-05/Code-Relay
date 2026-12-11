import React, { useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  RecordingPresets,
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import {
  Mic,
  Square,
  Send,
  Volume2,
  RotateCcw,
  Trash2,
  Play,
  ArrowUpRight,
} from 'lucide-react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  ChipSelector,
  DisclaimerBox,
  Input,
  ScreenContainer,
  VoiceWaveIndicator,
} from '@/components';
import { SUPPORTED_LANGUAGES } from '@/constants/i18n';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { apiService } from '@/services/api';
import { speechService } from '@/services/speech';
import { vaaniInputSchema, getFirstZodError } from '@/utils/validation';
import { LanguageCode, VaaniMessage } from '@/types';

const MIXED_LANGUAGE_EXAMPLES = [
  'माझ्या cotton crop ला disease झालाय.',
  'Soyabean yellow होत आहे.',
  'Paani kami padtay.',
];

export default function VaaniScreen() {
  const router = useRouter();
  const listRef = useRef<FlatList<VaaniMessage>>(null);

  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const consent = useAppStore((s) => s.consent);
  const messages = useAppStore((s) => s.vaaniMessages);
  const addVaaniMessage = useAppStore((s) => s.addVaaniMessage);
  const clearVaaniMessages = useAppStore((s) => s.clearVaaniMessages);

  const [inputText, setInputText] = useState('');
  const [inputError, setInputError] = useState<string | undefined>();
  const [sending, setSending] = useState(false);
  const [slowPlayback, setSlowPlayback] = useState(false);
  const [suggestedRoute, setSuggestedRoute] = useState<string | null>(null);
  const [lastReply, setLastReply] = useState<string | null>(null);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const player = useAudioPlayer(null);

  const processUserUtterance = async (text: string, audioUri?: string) => {
    setSending(true);
    try {
      await addVaaniMessage({
        role: 'user',
        text,
        originalTranscript: text,
        language,
        audioUri,
      });

      const { data } = await apiService.sendVaaniMessage(text, language);
      setSuggestedRoute(data.suggestedRoute ?? null);
      setLastReply(data.reply);

      await addVaaniMessage({
        role: 'assistant',
        text: data.reply,
        normalizedIntent: data.normalizedIntent,
        confidence: data.confidence,
        language,
        sourceCitation: data.sourceCitation,
        needsConfirmation: data.needsConfirmation,
      });

      await speechService.speak(data.reply, language, slowPlayback ? 0.72 : 0.95);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 120);
    } finally {
      setSending(false);
    }
  };

  const handleSendText = async () => {
    const parsed = vaaniInputSchema.safeParse({ text: inputText });
    if (!parsed.success) {
      setInputError(getFirstZodError(parsed.error));
      return;
    }
    setInputError(undefined);
    const text = parsed.data.text;
    setInputText('');
    await processUserUtterance(text);
  };

  const handleStartRecording = async () => {
    if (!consent.voiceRecordingOptIn) {
      Alert.alert(
        'Voice Recording Not Enabled',
        'You have not opted into optional voice recording. You can enable it in Privacy & Consent, or use text input / mixed-language test phrases.',
        [
          { text: 'Use Text', style: 'cancel' },
          { text: 'Open Consent', onPress: () => router.push('/consent') },
        ]
      );
      return;
    }

    const perm = await getRecordingPermissionsAsync();
    if (!perm.granted) {
      const req = await requestRecordingPermissionsAsync();
      if (!req.granted) {
        Alert.alert(
          'Microphone Permission Needed',
          'Please grant microphone permission in device settings or use text input.'
        );
        return;
      }
    }

    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
    });
    await recorder.prepareToRecordAsync();
    recorder.record();
  };

  const handleStopRecording = async () => {
    try {
      await recorder.stop();
      const recordedUri = recorder.uri ?? undefined;
      // Prototype simulated ASR (honestly labeled)
      const sim = await speechService.transcribeSimulated(recordedUri ?? null, language);
      await processUserUtterance(
        `${sim.transcript} [Simulated ASR from voice clip]`,
        recordedUri
      );
    } catch {
      Alert.alert('Recording Error', 'Could not complete recording. Please try text input.');
    }
  };

  const handlePlayAudio = (uri: string) => {
    try {
      player.replace({ uri });
      player.play();
    } catch {
      Alert.alert('Playback Error', 'Unable to play this audio clip on the current device.');
    }
  };

  const handleRepeatLast = async () => {
    const target =
      lastReply ??
      [...messages].reverse().find((m) => m.role === 'assistant')?.text;
    if (!target) return;
    await speechService.speak(target, language, slowPlayback ? 0.72 : 0.95);
  };

  const handleClear = () => {
    Alert.alert('Clear Conversation', 'Reset VAANI conversation history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          await speechService.stopSpeaking();
          setSuggestedRoute(null);
          setLastReply(null);
          await clearVaaniMessages();
        },
      },
    ]);
  };

  return (
    <ScreenContainer scroll={false}>
      <AppHeader
        title="VAANI Assistant"
        subtitle="Shared multilingual voice & text engine"
        showBack={false}
        listenText="Tap the green microphone to record, or type your question in Marathi, Hindi, or English."
        rightElement={
          <Pressable onPress={handleClear} style={styles.clearBtn} accessibilityLabel="Clear conversation">
            <Trash2 size={18} color={COLORS.danger} />
          </Pressable>
        }
      />

      {recorderState.isRecording ? (
        <Card variant="tonal" style={styles.recordingBanner}>
          <VoiceWaveIndicator active color={COLORS.primary} />
          <Text style={styles.recordingText}>Listening... Tap Stop when finished</Text>
        </Card>
      ) : null}

      {/* Language + Playback Speed Controls */}
      <View style={styles.controlsRow}>
        <ChipSelector<LanguageCode>
          options={SUPPORTED_LANGUAGES.map((l) => ({ value: l.code, label: l.nativeLabel }))}
          selected={language}
          onSelect={(c) => void setLanguage(c)}
        />
      </View>

      <View style={styles.actionChips}>
        <Pressable
          onPress={handleRepeatLast}
          style={styles.smallActionBtn}
          accessibilityRole="button"
        >
          <RotateCcw size={14} color={COLORS.primary} />
          <Text style={styles.smallActionText}>Repeat</Text>
        </Pressable>
        <Pressable
          onPress={() => setSlowPlayback((s) => !s)}
          style={[styles.smallActionBtn, slowPlayback && styles.smallActionActive]}
          accessibilityRole="button"
        >
          <Volume2 size={14} color={slowPlayback ? COLORS.textInverse : COLORS.primary} />
          <Text
            style={[
              styles.smallActionText,
              slowPlayback && styles.smallActionTextActive,
            ]}
          >
            {slowPlayback ? 'Slow Voice: ON' : 'Slow Voice: OFF'}
          </Text>
        </Pressable>
      </View>

      <DisclaimerBox
        title="Prototype Speech Notice"
        message="Audio recording and text-to-speech run on-device. Speech-to-text transcription is simulated in Round 1 until the FastAPI + Indic ASR backend is connected."
        tone="info"
      />

      {/* Conversation History */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.chatList}
        renderItem={({ item }) => {
          const isUser = item.role === 'user';
          return (
            <Card style={isUser ? styles.userBubble : styles.assistantBubble}>
              <View style={styles.bubbleHeader}>
                <Badge
                  label={isUser ? 'You' : 'VAANI AI'}
                  tone={isUser ? 'primary' : 'info'}
                />
                <Text style={styles.timeText}>
                  {new Date(item.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
              <Text style={styles.msgText}>{item.text}</Text>
              {item.sourceCitation ? (
                <Text style={styles.citation}>Source: {item.sourceCitation}</Text>
              ) : null}
              {item.audioUri ? (
                <Pressable
                  onPress={() => handlePlayAudio(item.audioUri!)}
                  style={styles.playClipBtn}
                >
                  <Play size={14} color={COLORS.primary} />
                  <Text style={styles.playClipText}>Play recorded clip</Text>
                </Pressable>
              ) : null}
              {!isUser ? (
                <Pressable
                  onPress={() =>
                    void speechService.speak(item.text, language, slowPlayback ? 0.72 : 0.95)
                  }
                  style={styles.playClipBtn}
                >
                  <Volume2 size={14} color={COLORS.secondary} />
                  <Text style={styles.playClipText}>Speak aloud</Text>
                </Pressable>
              ) : null}
            </Card>
          );
        }}
      />

      {/* Suggested Route Banner */}
      {suggestedRoute ? (
        <Button
          label={`Open Suggested Service (${suggestedRoute.replace('/', '')})`}
          variant="secondary"
          onPress={() => router.push(suggestedRoute as never)}
          icon={<ArrowUpRight size={18} color={COLORS.textInverse} />}
          style={styles.routeBtn}
        />
      ) : null}

      {/* Mixed-Language Quick Test Prompts */}
      <View style={styles.examplesRow}>
        {MIXED_LANGUAGE_EXAMPLES.map((ex) => (
          <Pressable
            key={ex}
            onPress={() => setInputText(ex)}
            style={styles.examplePill}
          >
            <Text style={styles.exampleText} numberOfLines={1}>
              {ex}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Input & Recording Controls */}
      <View style={styles.composer}>
        <View style={styles.inputCol}>
          <Input
            placeholder="Type in Marathi, Hindi, English, or mixed..."
            value={inputText}
            onChangeText={(val) => {
              setInputText(val);
              if (inputError) setInputError(undefined);
            }}
            error={inputError}
          />
        </View>
        <Pressable
          onPress={recorderState.isRecording ? handleStopRecording : handleStartRecording}
          style={[
            styles.iconBtn,
            recorderState.isRecording ? styles.recordingBtn : styles.micBtn,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            recorderState.isRecording ? 'Stop recording' : 'Start voice recording'
          }
        >
          {recorderState.isRecording ? (
            <Square size={20} color={COLORS.textInverse} />
          ) : (
            <Mic size={20} color={COLORS.textInverse} />
          )}
        </Pressable>
        <Pressable
          onPress={handleSendText}
          disabled={sending}
          style={[styles.iconBtn, styles.sendBtn]}
          accessibilityRole="button"
          accessibilityLabel="Send message"
        >
          <Send size={20} color={COLORS.textInverse} />
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  clearBtn: {
    padding: SPACING.sm,
  },
  controlsRow: {
    marginBottom: SPACING.xs,
  },
  actionChips: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  smallActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surface,
  },
  smallActionActive: {
    backgroundColor: COLORS.primary,
  },
  smallActionText: {
    ...TYPOGRAPHY.small,
    color: COLORS.primary,
    fontWeight: '600',
  },
  smallActionTextActive: {
    color: COLORS.textInverse,
  },
  chatList: {
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  userBubble: {
    backgroundColor: COLORS.surfaceMuted,
    borderColor: COLORS.borderLight,
    marginLeft: SPACING.xl,
  },
  assistantBubble: {
    backgroundColor: COLORS.surface,
    marginRight: SPACING.md,
  },
  recordingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  recordingText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primary,
  },
  bubbleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    ...TYPOGRAPHY.small,
  },
  msgText: {
    ...TYPOGRAPHY.body,
  },
  citation: {
    ...TYPOGRAPHY.small,
    fontStyle: 'italic',
  },
  playClipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  playClipText: {
    ...TYPOGRAPHY.small,
    color: COLORS.primary,
    fontWeight: '600',
  },
  routeBtn: {
    marginBottom: SPACING.xs,
  },
  examplesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginVertical: SPACING.xs,
  },
  examplePill: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    maxWidth: '48%',
  },
  exampleText: {
    ...TYPOGRAPHY.small,
    color: COLORS.textPrimary,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    paddingTop: SPACING.xs,
  },
  inputCol: {
    flex: 1,
  },
  iconBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtn: {
    backgroundColor: COLORS.secondary,
  },
  recordingBtn: {
    backgroundColor: COLORS.danger,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
  },
});
