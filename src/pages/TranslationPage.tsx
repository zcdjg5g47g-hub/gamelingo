import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { SubtitlePosition, TranslationMessage } from '../types';
import { AudioCaptureService } from '../services/audioCapture';
import { TranslationService } from '../services/translation';
import { SubtitleOverlay } from '../components/SubtitleOverlay';
import { formatLanguageName } from '../utils/languages';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';

interface TranslationPageProps {
  sourceLanguage: string;
  targetLanguage: string;
  autoDetect: boolean;
  subtitlePosition: SubtitlePosition;
  subtitleFontSize: 'small' | 'medium' | 'large';
}

export function TranslationPage({
  sourceLanguage,
  targetLanguage,
  autoDetect,
  subtitlePosition,
  subtitleFontSize,
}: TranslationPageProps) {
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [audioLevel, setAudioLevel] = useState(0);
  const [subtitles, setSubtitles] = useState<TranslationMessage[]>([]);
  const [subtitleVisible, setSubtitleVisible] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [sessionMinutes, setSessionMinutes] = useState(0);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<AudioCaptureService | null>(null);
  const translationRef = useRef<TranslationService | null>(null);

  const handleTranslation = useCallback((message: TranslationMessage) => {
    // Clear existing fade timer
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
    }

    setSubtitles((prev) => {
      const updated = [...prev, message];
      return updated.slice(-2); // Keep max 2 lines
    });
    setSubtitleVisible(true);

    // Auto-hide after 5 seconds
    fadeTimerRef.current = setTimeout(() => {
      setSubtitleVisible(false);
    }, 5000);
  }, []);

  const handleStatusChange = useCallback((status: 'disconnected' | 'connecting' | 'connected' | 'error') => {
    setConnectionStatus(status);
  }, []);

  const handleError = useCallback((error: string) => {
    console.error('Translation error:', error);
  }, []);

  const handleAudioLevel = useCallback((level: number) => {
    setAudioLevel(level);
  }, []);

  const startListening = useCallback(async () => {
    // Start WebSocket connection
    const source = autoDetect ? 'auto' : sourceLanguage;
    const translation = new TranslationService(
      WS_URL,
      handleTranslation,
      handleStatusChange,
      handleError
    );
    translation.connect(source, targetLanguage);
    translationRef.current = translation;

    // Start audio capture
    const audio = new AudioCaptureService(
      (chunk) => {
        // Send audio chunk via WebSocket
        if (translationRef.current) {
          translationRef.current.sendAudioChunk(chunk.buffer);
        }
      },
      handleAudioLevel
    );

    try {
      await audio.start();
      audioRef.current = audio;
      setIsListening(true);
      setSessionMinutes((prev) => prev + 1);

      // Start elapsed timer
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    } catch {
      translation.disconnect();
      setConnectionStatus('disconnected');
    }
  }, [sourceLanguage, targetLanguage, autoDetect, handleTranslation, handleStatusChange, handleError, handleAudioLevel]);

  const stopListening = useCallback(() => {
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    audioRef.current?.stop();
    translationRef.current?.disconnect();
    audioRef.current = null;
    translationRef.current = null;
    setIsListening(false);
    setSubtitleVisible(false);
    setAudioLevel(0);
    setElapsedTime(0);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  const handleBack = () => {
    stopListening();
    navigate('/');
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 flex flex-col bg-bg-base relative overflow-hidden">
      {/* Full-screen gradient background for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-accent-purple/[0.03] via-transparent to-bg-base pointer-events-none" />

      {/* Top controls */}
      <div className="relative z-10 safe-top flex items-center justify-between px-4 py-3">
        <button
          onClick={handleBack}
          className="flex items-center justify-center w-10 h-10 rounded-xl text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-all"
          aria-label="Stop translation and go back"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="flex items-center gap-3">
          {/* Connection status */}
          <div className="flex items-center gap-1.5 glass rounded-full px-3 py-1.5">
            <div
              className={`w-1.5 h-1.5 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500' :
                connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
                connectionStatus === 'error' ? 'bg-red-500' :
                'bg-text-muted'
              }`}
            />
            <span className="text-xs text-text-muted">
              {connectionStatus === 'connected' ? 'Connected' :
               connectionStatus === 'connecting' ? 'Connecting...' :
               connectionStatus === 'error' ? 'Error' :
               'Disconnected'}
            </span>
          </div>

          {/* Timer */}
          {isListening && (
            <div className="glass rounded-full px-3 py-1.5">
              <span className="text-xs text-text-secondary font-mono">{formatTime(elapsedTime)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Listening indicator */}

      {/* Language info */}
      <div className="relative z-10 flex items-center justify-center gap-2 mt-4">
        <span className="text-xs text-text-muted glass rounded-full px-3 py-1">
          {autoDetect ? 'Auto Detect' : formatLanguageName(sourceLanguage)}
        </span>
        <svg className="w-3 h-3 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14" />
          <path d="M12 5l7 7-7 7" />
        </svg>
        <span className="text-xs text-text-muted glass rounded-full px-3 py-1">
          {formatLanguageName(targetLanguage)}
        </span>
      </div>

      {/* Subtitle overlay */}
      <SubtitleOverlay
        messages={subtitles}
        visible={subtitleVisible}
        position={subtitlePosition}
        fontSize={subtitleFontSize}
        isListening={isListening}
      />

      {/* Bottom controls */}
      <div className="relative z-10 mt-auto safe-bottom px-6 pb-8 flex flex-col items-center gap-4">
        {/* Audio level indicator */}
        {isListening && (
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="w-1 rounded-full transition-all duration-150"
                style={{
                  height: `${4 + (audioLevel > i / 8 ? 12 : 4)}px`,
                  backgroundColor: audioLevel > i / 8
                    ? `rgba(0, 212, 255, ${0.3 + (audioLevel - i / 8) * 0.7})`
                    : 'rgba(255,255,255,0.08)',
                }}
              />
            ))}
          </div>
        )}

        {/* Main control button */}
        <button
          onClick={isListening ? stopListening : startListening}
          className={`
            w-16 h-16 md:w-20 md:h-20 rounded-full transition-all duration-300
            flex items-center justify-center
            ${isListening
              ? 'bg-red-500/80 hover:bg-red-500 shadow-lg shadow-red-500/20'
              : 'bg-gradient-to-r from-accent-cyan to-accent-purple shadow-lg glow-cyan hover:scale-105 active:scale-95'
            }
          `}
          aria-label={isListening ? 'Stop listening' : 'Start listening'}
        >
          {isListening ? (
            <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
              <path d="M19 10v2a7 7 0 01-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          )}
        </button>

        <span className="text-xs text-text-muted">
          {isListening ? 'Tap to stop' : 'Tap to start listening'}
        </span>

        {/* Session info */}
        {isListening && (
          <div className="glass rounded-full px-4 py-1.5 flex items-center gap-2">
            <svg className="w-3 h-3 text-accent-cyan animate-listening-pulse" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="4" />
            </svg>
            <span className="text-xs text-text-muted">
              Free session: {Math.min(sessionMinutes, 5)}/5 min
            </span>
          </div>
        )}
      </div>
    </div>
  );
}