import { useRef, useState } from 'react';
import { SUPPORTED_LANGUAGES } from '../utils/languages';

interface LanguageSelectorProps {
  value: string;
  onChange: (code: string) => void;
  showAutoDetect?: boolean;
  label: string;
}

export function LanguageSelector({
  value,
  onChange,
  showAutoDetect = false,
  label,
}: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const languages = showAutoDetect
    ? SUPPORTED_LANGUAGES
    : SUPPORTED_LANGUAGES.filter((l) => l.code !== 'auto');

  const selectedLang = SUPPORTED_LANGUAGES.find((l) => l.code === value);

  const handleSelect = (code: string) => {
    onChange(code);
    setIsOpen(false);
  };

  // Close on outside click
  const handleBlur = (e: React.FocusEvent) => {
    if (!dropdownRef.current?.contains(e.relatedTarget as Node)) {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef} onBlur={handleBlur}>
      <label className="block text-xs font-medium text-text-muted uppercase tracking-widest mb-1.5">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="
          w-full glass rounded-xl px-4 py-3 text-left
          flex items-center justify-between gap-2
          text-text-primary text-sm
          transition-all duration-200
          hover:border-accent-cyan/30
          focus:outline-none focus:ring-2 focus:ring-accent-cyan/30
        "
      >
        <span className={value === 'auto' ? 'text-accent-cyan' : ''}>
          {selectedLang?.nativeName ?? 'Select language'}
        </span>
        <svg
          className={`w-4 h-4 text-text-muted transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full glass-strong rounded-xl max-h-64 overflow-y-auto shadow-2xl border border-border-subtle">
          {languages.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleSelect(lang.code)}
              className={`
                w-full px-4 py-2.5 text-left text-sm transition-colors
                flex items-center justify-between
                hover:bg-accent-cyan/5
                ${value === lang.code ? 'text-accent-cyan bg-accent-cyan/5' : 'text-text-primary'}
              `}
            >
              <span>{lang.nativeName}</span>
              {value === lang.code && (
                <svg className="w-4 h-4 text-accent-cyan" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}