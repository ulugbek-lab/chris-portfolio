import { Modality, Type, type LiveConnectConfig } from '@google/genai';
import { portfolioInstruction } from './knowledge';
import { assistantNavigation } from './navigation';
import type { Locale } from '@/i18n/config';

export const FREE_LIVE_MODEL = 'gemini-2.5-flash-native-audio-preview-12-2025';
export const SESSION_SECONDS = 180;
export function liveConfig(locale: Locale): LiveConnectConfig {
  return {
    responseModalities: [Modality.AUDIO],
    maxOutputTokens: 1024,
    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } },
    systemInstruction: portfolioInstruction(locale),
    inputAudioTranscription: {},
    outputAudioTranscription: {},
    tools: [{ functionDeclarations: [{
      name: 'show_portfolio_link',
      description: 'Offer the verified portfolio link requested by the visitor.',
      parameters: { type: Type.OBJECT, properties: { id: { type: Type.STRING, enum: assistantNavigation(locale).map(item => item.id) } }, required: ['id'] },
    }] }],
  };
}
