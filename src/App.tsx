import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TopBar } from './components/TopBar';
import { HomePage } from './pages/HomePage';
import { TranslationPage } from './pages/TranslationPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { useSettings } from './hooks/useSettings';

function AppContent() {
  const { settings, updateSettings } = useSettings();

  return (
    <BrowserRouter>
      <div className="min-h-dvh flex flex-col bg-bg-base">
        <TopBar />
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                sourceLanguage={settings.sourceLanguage}
                targetLanguage={settings.targetLanguage}
                autoDetect={settings.autoDetect}
                onSourceChange={(code) => updateSettings({ sourceLanguage: code })}
                onTargetChange={(code) => updateSettings({ targetLanguage: code })}
                onAutoDetectToggle={(enabled) => updateSettings({ autoDetect: enabled })}
              />
            }
          />
          <Route
            path="/translate"
            element={
              <TranslationPage
                sourceLanguage={settings.sourceLanguage}
                targetLanguage={settings.targetLanguage}
                autoDetect={settings.autoDetect}
                subtitlePosition={settings.subtitlePosition}
                subtitleFontSize={settings.subtitleFontSize}
              />
            }
          />
          <Route path="/history" element={<HistoryPage />} />
          <Route
            path="/settings"
            element={
              <SettingsPage
                sourceLanguage={settings.sourceLanguage}
                targetLanguage={settings.targetLanguage}
                autoDetect={settings.autoDetect}
                subtitlePosition={settings.subtitlePosition}
                subtitleFontSize={settings.subtitleFontSize}
                onSourceChange={(code) => updateSettings({ sourceLanguage: code })}
                onTargetChange={(code) => updateSettings({ targetLanguage: code })}
                onAutoDetectToggle={(enabled) => updateSettings({ autoDetect: enabled })}
                onSubtitlePositionChange={(pos) => updateSettings({ subtitlePosition: pos })}
                onSubtitleFontSizeChange={(size) => updateSettings({ subtitleFontSize: size })}
              />
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

function App() {
  return <AppContent />;
}

export default App;