import type { SubtitlePosition } from '../types';

interface SettingsPageProps {
  sourceLanguage: string;
  targetLanguage: string;
  autoDetect: boolean;
  subtitlePosition: SubtitlePosition;
  subtitleFontSize: 'small' | 'medium' | 'large';
  onSourceChange: (code: string) => void;
  onTargetChange: (code: string) => void;
  onAutoDetectToggle: (enabled: boolean) => void;
  onSubtitlePositionChange: (position: SubtitlePosition) => void;
  onSubtitleFontSizeChange: (size: 'small' | 'medium' | 'large') => void;
}

interface SettingsRowProps {
  label: string;
  description?: string;
  children: React.ReactNode;
}

function SettingsRow({ label, description, children }: SettingsRowProps) {
  return (
    <div className="glass rounded-xl px-4 py-3.5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-sm font-medium text-text-primary">{label}</span>
          {description && (
            <p className="text-xs text-text-muted mt-0.5">{description}</p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

export function SettingsPage({
  subtitlePosition,
  subtitleFontSize,
  onSubtitlePositionChange,
  onSubtitleFontSizeChange,
}: SettingsPageProps) {
  const fontSizes: { value: 'small' | 'medium' | 'large'; label: string }[] = [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' },
  ];

  return (
    <div className="flex-1 flex flex-col px-4 py-2 pb-8">
      <h1 className="text-2xl font-bold text-text-primary mb-6">Settings</h1>

      <div className="space-y-3">
        {/* Subtitle Appearance Section */}
        <h2 className="text-xs font-semibold text-text-muted uppercase tracking-widest px-1 mb-2">
          Subtitle Appearance
        </h2>

        <SettingsRow
          label="Subtitle Position"
          description="Where subtitles appear on screen"
        >
          <div className="flex items-center gap-1">
            {(['top', 'bottom'] as SubtitlePosition[]).map((pos) => (
              <button
                key={pos}
                onClick={() => onSubtitlePositionChange(pos)}
                className={`
                  px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                  ${subtitlePosition === pos
                    ? 'bg-accent-cyan text-white'
                    : 'bg-bg-elevated text-text-muted hover:text-text-secondary'
                  }
                `}
              >
                {pos === 'top' ? 'Top' : 'Bottom'}
              </button>
            ))}
          </div>
        </SettingsRow>

        <SettingsRow
          label="Font Size"
          description="Size of subtitle text"
        >
          <div className="flex items-center gap-1">
            {fontSizes.map((size) => (
              <button
                key={size.value}
                onClick={() => onSubtitleFontSizeChange(size.value)}
                className={`
                  px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                  ${subtitleFontSize === size.value
                    ? 'bg-accent-cyan text-white'
                    : 'bg-bg-elevated text-text-muted hover:text-text-secondary'
                  }
                `}
              >
                {size.label}
              </button>
            ))}
          </div>
        </SettingsRow>

        {/* About Section */}
        <h2 className="text-xs font-semibold text-text-muted uppercase tracking-widest px-1 mb-2 mt-6">
          About
        </h2>

        <SettingsRow label="Version">
          <span className="text-sm text-text-muted">1.0.0</span>
        </SettingsRow>

        <SettingsRow label="Premium">
          <button className="text-xs bg-gradient-to-r from-accent-cyan to-accent-purple text-white px-3 py-1.5 rounded-lg font-medium hover:opacity-90 transition-all">
            Upgrade
          </button>
        </SettingsRow>

        <div className="mt-6 text-center">
          <p className="text-xs text-text-muted">
            GameLingo — Real-time game dialogue translation
          </p>
        </div>
      </div>
    </div>
  );
}