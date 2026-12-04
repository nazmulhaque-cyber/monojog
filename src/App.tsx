import React, { useState, useEffect } from 'react';
import { Task, Habit, FocusSession, UserSettings, Language, ThemeMode } from './types';
import { 
  loadTasks, saveTasks, 
  loadHabits, saveHabits, 
  loadSessions, saveSessions, 
  loadSettings, saveSettings 
} from './store';
import { Navbar } from './components/Navbar';
import { t } from './i18n';
import { Dashboard } from './components/Dashboard';
import { TasksTab } from './components/TasksTab';
import { TimerTab } from './components/TimerTab';
import { HabitsTab } from './components/HabitsTab';
import { AnalyticsTab } from './components/AnalyticsTab';
import { SettingsTab } from './components/SettingsTab';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  const [settings, setSettings] = useState<UserSettings>(loadSettings);
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [habits, setHabits] = useState<Habit[]>(loadHabits);
  const [sessions, setSessions] = useState<FocusSession[]>(loadSessions);

  const [activeTimerRunning, setActiveTimerRunning] = useState<boolean>(false);
  const [activeTimerTimeLeft, setActiveTimerTimeLeft] = useState<string>('25:00');

  // Persistence effects
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  // Apply the saved theme to <html>: `data-theme` recolors the accent
  // (see the palette overrides in index.css) and the `.dark` class drives
  // Tailwind's `dark:` variant. Dark mode is the user's explicit choice —
  // it must NOT follow the phone/system setting.
  // (Previously this only toggled `.dark` for indigo/emerald/dark, but the
  // CSS `dark:` variant was media-based, so the class did nothing and the
  // theme buttons never changed anything visible.)
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', settings.theme);
    root.classList.toggle('dark', settings.theme === 'dark');
    const themeColor =
      settings.theme === 'indigo' ? '#4F46E5'
      : settings.theme === 'amber' ? '#D97706'
      : '#0F7C67'; // emerald (default) and dark both use Monojog green
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', themeColor);
  }, [settings.theme]);

  const handleToggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleResetData = () => {
    localStorage.clear();
    window.location.reload();
  };

  const handleExportData = () => {
    const backup = {
      settings,
      tasks,
      habits,
      sessions,
      version: '1.0'
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `monojog_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportData = (jsonStr: string) => {
    try {
      const data = JSON.parse(jsonStr);
      if (data.tasks) setTasks(data.tasks);
      if (data.habits) setHabits(data.habits);
      if (data.sessions) setSessions(data.sessions);
      if (data.settings) setSettings(data.settings);
    } catch {
      alert('Failed to import backup file.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        language={settings.language}
        setLanguage={(lang: Language) => setSettings({ ...settings, language: lang })}
        theme={settings.theme}
        setTheme={(thm: ThemeMode) => setSettings({ ...settings, theme: thm })}
        soundEnabled={settings.soundEnabled}
        setSoundEnabled={(enabled: boolean) => setSettings({ ...settings, soundEnabled: enabled })}
        activeTimerRunning={activeTimerRunning}
        activeTimerTimeLeft={activeTimerTimeLeft}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-20 md:pb-12">
        {activeTab === 'dashboard' && (
          <Dashboard
            tasks={tasks}
            habits={habits}
            sessions={sessions}
            language={settings.language}
            setActiveTab={setActiveTab}
            onToggleTask={handleToggleTask}
            soundEnabled={settings.soundEnabled}
          />
        )}

        {activeTab === 'tasks' && (
          <TasksTab
            tasks={tasks}
            setTasks={setTasks}
            language={settings.language}
            soundEnabled={settings.soundEnabled}
          />
        )}

        {activeTab === 'timer' && (
          <TimerTab
            tasks={tasks}
            setTasks={setTasks}
            sessions={sessions}
            setSessions={setSessions}
            language={settings.language}
            settings={settings}
            soundEnabled={settings.soundEnabled}
            activeTimerRunning={activeTimerRunning}
            setActiveTimerRunning={setActiveTimerRunning}
            activeTimerTimeLeft={activeTimerTimeLeft}
            setActiveTimerTimeLeft={setActiveTimerTimeLeft}
          />
        )}

        {activeTab === 'habits' && (
          <HabitsTab
            habits={habits}
            setHabits={setHabits}
            language={settings.language}
            soundEnabled={settings.soundEnabled}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsTab
            tasks={tasks}
            habits={habits}
            sessions={sessions}
            language={settings.language}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            settings={settings}
            setSettings={setSettings}
            language={settings.language}
            setLanguage={(lang: Language) => setSettings({ ...settings, language: lang })}
            theme={settings.theme}
            setTheme={(thm: ThemeMode) => setSettings({ ...settings, theme: thm })}
            soundEnabled={settings.soundEnabled}
            setSoundEnabled={(enabled: boolean) => setSettings({ ...settings, soundEnabled: enabled })}
            onResetData={handleResetData}
            onExportData={handleExportData}
            onImportData={handleImportData}
          />
        )}
      </main>

      {/* Plain text link back to the AEUN agency site (no logo, no branding) */}
      <footer className="pb-24 md:pb-8 pt-2 text-center">
        <a
          href="https://aeun.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:underline transition-colors"
        >
          {t('backToAeunWebsite', settings.language)}
        </a>
      </footer>

    </div>
  );
}
