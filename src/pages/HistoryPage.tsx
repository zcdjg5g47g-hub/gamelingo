import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface HistoryEntry {
  id: string;
  title: string;
  date: string;
  sourceLang: string;
  targetLang: string;
  duration: number;
  messages: number;
}

// Placeholder data — will be connected to storage later
const PLACEHOLDER_HISTORY: HistoryEntry[] = [];

export function HistoryPage() {
  const navigate = useNavigate();
  const [history] = useState<HistoryEntry[]>(PLACEHOLDER_HISTORY);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="flex-1 flex flex-col px-4 py-2">
      <h1 className="text-2xl font-bold text-text-primary mb-6">History</h1>

      {history.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-bg-elevated flex items-center justify-center">
            <svg className="w-8 h-8 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-text-secondary">No translations yet</h2>
          <p className="text-sm text-text-muted max-w-xs">
            Your translation history will appear here after your first session.
          </p>
          <button
            onClick={() => navigate('/')}
            className="mt-2 px-6 py-3 bg-gradient-to-r from-accent-cyan to-accent-purple text-white rounded-xl font-medium text-sm hover:scale-105 active:scale-95 transition-all"
          >
            Start Translating
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry) => (
            <button
              key={entry.id}
              className="w-full glass rounded-xl px-4 py-3 text-left hover:bg-bg-elevated transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-text-primary">{entry.title}</span>
                <span className="text-xs text-text-muted">{formatDate(entry.date)}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-text-muted">
                <span>{entry.sourceLang} → {entry.targetLang}</span>
                <span>•</span>
                <span>{entry.duration}s</span>
                <span>•</span>
                <span>{entry.messages} messages</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}