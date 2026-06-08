import { useEffect, useRef, useState } from 'react';
import type { SubtitlePosition, TranslationMessage } from '../types';

interface SubtitleOverlayProps {
  messages: TranslationMessage[];
  visible: boolean;
  position: SubtitlePosition;
  fontSize: 'small' | 'medium' | 'large';
  isListening: boolean;
}

const fontSizeMap = {
  small: 'text-lg md:text-xl',
  medium: 'text-2xl md:text-3xl',
  large: 'text-3xl md:text-4xl',
};

const positionClasses = {
  top: 'top-16 md:top-20',
  bottom: 'bottom-24 md:bottom-28',
};

export function SubtitleOverlay({
  messages,
  visible,
  position,
  fontSize,
  isListening,
}: SubtitleOverlayProps) {
  const [animatedMessages, setAnimatedMessages] = useState<TranslationMessage[]>([]);
  const prevMessagesRef = useRef<TranslationMessage[]>([]);

  useEffect(() => {
    if (messages.length === 0) {
      // Fade out
      const timer = setTimeout(() => setAnimatedMessages([]), 300);
      return () => clearTimeout(timer);
    }

    if (JSON.stringify(messages) !== JSON.stringify(prevMessagesRef.current)) {
      setAnimatedMessages(messages);
      prevMessagesRef.current = messages;
    }
  }, [messages]);

  if (!visible && animatedMessages.length === 0) return null;

  const displayMessages = visible ? messages : animatedMessages;

  return (
    <div
      className={`
        fixed left-1/2 -translate-x-1/2 w-full max-w-2xl px-6 z-50
        transition-all duration-300 ease-out
        ${visible ? 'opacity-100' : 'opacity-0'}
        ${positionClasses[position]}
      `}
    >
      {/* Gradients for depth */}
      <div className="absolute inset-0 bg-gradient-to-t from-bg-base/60 via-bg-base/20 to-transparent pointer-events-none -z-10" />

      {/* Subtitle container */}
      <div className="relative flex flex-col items-center gap-1">
        {isListening && displayMessages.length === 0 && (
          <div className="flex items-center gap-3 glass-strong rounded-2xl px-6 py-3">
            <div className="w-2 h-2 rounded-full bg-accent-cyan animate-listening-pulse" />
            <span className="text-text-secondary text-sm font-medium">Listening...</span>
          </div>
        )}

        {displayMessages.map((msg, index) => (
          <div
            key={msg.id}
            className={`
              subtitle-enter
              glass-strong rounded-2xl px-6 py-3 md:py-4
              text-center max-w-[95%] mx-auto
              ${fontSizeMap[fontSize]}
              ${index === 0 ? 'font-semibold' : 'font-medium text-text-secondary'}
            `}
            style={{
              textShadow: '0 2px 8px rgba(0,0,0,0.5)',
              animationDelay: `${index * 100}ms`,
            }}
          >
            <span className="text-text-primary leading-relaxed tracking-wide">
              {msg.translatedText || msg.sourceText}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}