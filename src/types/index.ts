export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

export interface TranslationMessage {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  timestamp: number;
  isFinal?: boolean;
}

export interface TranslationSession {
  id: string;
  startTime: number;
  endTime?: number;
  messages: TranslationMessage[];
  sourceLanguage: string;
  targetLanguage: string;
  autoDetect: boolean;
}

export type SubtitlePosition = 'top' | 'bottom';

export interface AppSettings {
  sourceLanguage: string;
  targetLanguage: string;
  autoDetect: boolean;
  subtitlePosition: SubtitlePosition;
  subtitleFontSize: 'small' | 'medium' | 'large';
  audioInputDevice?: string;
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface WebSocketMessage {
  type: 'translation' | 'error' | 'status' | 'audio_chunk';
  payload: unknown;
}