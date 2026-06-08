import { useCallback, useEffect, useRef, useState } from 'react';
import type { TranslationMessage } from '../types';

interface UseSubtitleOptions {
  maxLines?: number;
  fadeOutDelay?: number;
}

export function useSubtitle(options: UseSubtitleOptions = {}) {
  const { maxLines = 2, fadeOutDelay = 5000 } = options;
  const [currentMessages, setCurrentMessages] = useState<TranslationMessage[]>([]);
  const [visible, setVisible] = useState(false);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showSubtitle = useCallback(
    (message: TranslationMessage) => {
      // Clear any existing fade timer
      if (fadeTimerRef.current) {
        clearTimeout(fadeTimerRef.current);
      }

      // If it's a new final translation, replace current
      if (message.isFinal) {
        setCurrentMessages((prev) => {
          const updated = [...prev, message];
          // Keep only the last maxLines messages
          return updated.slice(-maxLines);
        });
        setVisible(true);

        // Start fade timer for the new message
        fadeTimerRef.current = setTimeout(() => {
          setVisible(false);
        }, fadeOutDelay);
      } else {
        // For interim results, replace the last message
        setCurrentMessages((prev) => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[updated.length - 1] = message;
          } else {
            updated.push(message);
          }
          return updated.slice(-maxLines);
        });
        setVisible(true);
      }
    },
    [maxLines, fadeOutDelay]
  );

  const clearSubtitles = useCallback(() => {
    setCurrentMessages([]);
    setVisible(false);
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) {
        clearTimeout(fadeTimerRef.current);
      }
    };
  }, []);

  return {
    currentMessages,
    visible,
    showSubtitle,
    clearSubtitles,
  };
}