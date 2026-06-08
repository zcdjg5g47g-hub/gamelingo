import type { ConnectionStatus, TranslationMessage } from '../types';

export type TranslationCallback = (message: TranslationMessage) => void;
export type StatusChangeCallback = (status: ConnectionStatus) => void;
export type ErrorCallback = (error: string) => void;

export class TranslationService {
  private ws: WebSocket | null = null;
  private url: string;
  private onTranslation: TranslationCallback | null = null;
  private onStatusChange: StatusChangeCallback | null = null;
  private onError: ErrorCallback | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private intentionalClose = false;

  constructor(
    url: string,
    onTranslation?: TranslationCallback,
    onStatusChange?: StatusChangeCallback,
    onError?: ErrorCallback
  ) {
    this.url = url;
    this.onTranslation = onTranslation ?? null;
    this.onStatusChange = onStatusChange ?? null;
    this.onError = onError ?? null;
  }

  connect(sourceLanguage: string, targetLanguage: string): void {
    if (this.ws?.readyState === WebSocket.OPEN) return;

    this.intentionalClose = false;
    this.updateStatus('connecting');

    try {
      const wsUrl = `${this.url}?source=${sourceLanguage}&target=${targetLanguage}`;
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.reconnectAttempts = 0;
        this.updateStatus('connected');
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'translation' && this.onTranslation) {
            this.onTranslation({
              id: data.id ?? crypto.randomUUID(),
              sourceText: data.sourceText ?? '',
              translatedText: data.translatedText ?? '',
              sourceLanguage: data.sourceLanguage ?? sourceLanguage,
              targetLanguage: data.targetLanguage ?? targetLanguage,
              timestamp: data.timestamp ?? Date.now(),
              isFinal: data.isFinal ?? true,
            });
          } else if (data.type === 'error' && this.onError) {
            this.onError(data.message ?? 'Unknown error');
          }
        } catch {
          // Ignore parse errors
        }
      };

      this.ws.onclose = () => {
        this.updateStatus('disconnected');
        if (!this.intentionalClose && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect(sourceLanguage, targetLanguage);
        }
      };

      this.ws.onerror = () => {
        this.updateStatus('error');
      };
    } catch (error) {
      this.updateStatus('error');
      this.onError?.('Failed to create WebSocket connection');
    }
  }

  disconnect(): void {
    this.intentionalClose = true;
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.updateStatus('disconnected');
  }

  sendAudioChunk(chunk: ArrayBuffer): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(chunk);
    }
  }

  get status(): ConnectionStatus {
    if (!this.ws) return 'disconnected';
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'connected';
      case WebSocket.CLOSING:
        return 'disconnected';
      case WebSocket.CLOSED:
        return 'disconnected';
      default:
        return 'disconnected';
    }
  }

  private updateStatus(status: ConnectionStatus): void {
    this.onStatusChange?.(status);
  }

  private scheduleReconnect(sourceLanguage: string, targetLanguage: string): void {
    const delay = Math.min(1000 * 2 ** this.reconnectAttempts, 10000);
    this.reconnectAttempts++;
    this.reconnectTimeout = setTimeout(() => {
      this.connect(sourceLanguage, targetLanguage);
    }, delay);
  }
}

export function createTranslationService(
  url: string,
  onTranslation?: TranslationCallback,
  onStatusChange?: StatusChangeCallback,
  onError?: ErrorCallback
): TranslationService {
  return new TranslationService(url, onTranslation, onStatusChange, onError);
}