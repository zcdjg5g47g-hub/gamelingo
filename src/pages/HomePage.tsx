import { useNavigate } from 'react-router-dom';
import { LanguageSelector } from '../components/LanguageSelector';

interface HomePageProps {
  sourceLanguage: string;
  targetLanguage: string;
  autoDetect: boolean;
  onSourceChange: (code: string) => void;
  onTargetChange: (code: string) => void;
  onAutoDetectToggle: (enabled: boolean) => void;
}

export function HomePage({
  sourceLanguage,
  targetLanguage,
  autoDetect,
  onSourceChange,
  onTargetChange,
  onAutoDetectToggle,
}: HomePageProps) {
  const navigate = useNavigate();

  const isReady = autoDetect || (sourceLanguage !== 'auto' && sourceLanguage !== targetLanguage);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 pb-8 gap-8 md:gap-10">
      {/* Hero section */}
      <div className="flex flex-col items-center gap-4 text-center animate-slide-up">
        {/* Logo */}
        <div className="relative mb-2">
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br from-accent-cyan/20 to-accent-purple/20 flex items-center justify-center glow-cyan">
            <svg width="48" height="48" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="url(#logo-grad)" />
              <path d="M8 16C8 11.5817 11.5817 8 16 8C20.4183 8 24 11.5817 24 16" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M8 16C8 20.4183 11.5817 24 16 24C20.4183 24 24 20.4183 24 16" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="16" cy="16" r="3" fill="white" />
              <defs>
                <linearGradient id="logo-grad" x1="0" y1="0" x2="32" y2="32">
                  <stop stopColor="#00d4ff" />
                  <stop offset="1" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-text-primary">
          GameLingo
        </h1>
        <p className="text-text-secondary text-sm md:text-base max-w-xs leading-relaxed">
          Real-time game dialogue translation. 
          Understand any game, in any language.
        </p>
      </div>

      {/* Language selection */}
      <div className="w-full max-w-sm flex flex-col gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
        {/* Auto Detect Toggle */}
        <div className="flex items-center justify-between glass rounded-xl px-4 py-3">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-accent-cyan" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a10 10 0 1010 10" />
              <path d="M2 12a10 10 0 0110-10" />
              <path d="M2 12h20" />
              <path d="M12 2v20" />
              <path d="M7.5 4.5l9 15" />
              <path d="M16.5 4.5l-9 15" />
            </svg>
            <span className="text-sm text-text-primary">Auto Detect Language</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoDetect}
            onClick={() => onAutoDetectToggle(!autoDetect)}
            className={`
              relative w-12 h-6 rounded-full transition-all duration-300
              ${autoDetect ? 'bg-accent-cyan' : 'bg-bg-elevated'}
            `}
          >
            <span
              className={`
                absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-all duration-300
                ${autoDetect ? 'translate-x-6' : 'translate-x-0'}
              `}
            />
          </button>
        </div>

        {/* Source Language */}
        {!autoDetect && (
          <LanguageSelector
            value={sourceLanguage}
            onChange={onSourceChange}
            showAutoDetect={false}
            label="Source Language"
          />
        )}

        {/* Target Language */}
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <LanguageSelector
              value={targetLanguage}
              onChange={onTargetChange}
              label={autoDetect ? 'Translate to' : 'Target Language'}
            />
          </div>
        </div>
      </div>

      {/* Start Button */}
      <button
        type="button"
        onClick={() => navigate('/translate')}
        disabled={!isReady}
        className={`
          w-full max-w-sm py-4 rounded-2xl text-lg font-bold transition-all duration-300
          flex items-center justify-center gap-3
          ${isReady
            ? 'bg-gradient-to-r from-accent-cyan to-accent-purple text-white shadow-lg glow-cyan hover:scale-[1.02] active:scale-[0.98]'
            : 'bg-bg-elevated text-text-muted cursor-not-allowed'
          }
        `}
        style={{ animationDelay: '200ms' }}
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
          <path d="M19 10v2a7 7 0 01-14 0v-2" />
          <line x1="12" y1="19" x2="12" y2="23" />
          <line x1="8" y1="23" x2="16" y2="23" />
        </svg>
        Start Translation
      </button>

      {/* Premium badge */}
      <div className="glass rounded-full px-4 py-1.5 text-xs text-text-muted flex items-center gap-2" style={{ animationDelay: '300ms' }}>
        <svg className="w-3 h-3 text-accent-purple" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
        Free tier: 5 min/session
      </div>
    </div>
  );
}