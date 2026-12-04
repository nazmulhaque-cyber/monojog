import React from 'react';
import { Language, ThemeMode } from '../types';
import { t } from '../i18n';
import { 
  CheckSquare, 
  Clock, 
  Flame, 
  BarChart3, 
  Settings as SettingsIcon, 
  LayoutDashboard, 
  Volume2, 
  VolumeX, 
  Globe 
} from 'lucide-react';
import { soundManager } from '../utils/audio';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  activeTimerRunning: boolean;
  activeTimerTimeLeft: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  language,
  setLanguage,
  theme,
  setTheme,
  soundEnabled,
  setSoundEnabled,
  activeTimerRunning,
  activeTimerTimeLeft,
}) => {
  const navItems = [
    { id: 'dashboard', label: t('dashboard', language), icon: LayoutDashboard },
    { id: 'tasks', label: t('tasks', language), icon: CheckSquare },
    { id: 'timer', label: t('timer', language), icon: Clock },
    { id: 'habits', label: t('habits', language), icon: Flame },
    { id: 'analytics', label: t('analytics', language), icon: BarChart3 },
  ];
  // Settings lives on the header gear icon, not in the tab bar.

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo — real app icon, not the "ম" block */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
          <img
            src={`${import.meta.env.BASE_URL}icons/icon-192.png`}
            alt={t('appName', language)}
            className="w-10 h-10 rounded-xl shadow-md"
          />
          <div>
            <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              {t('appName', language)}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              {t('tagline', language)}
            </p>
          </div>
        </div>

        {/* Desktop Nav Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/60 p-1 rounded-xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  soundManager.playClick(soundEnabled);
                  setActiveTab(item.id);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Actions (Timer pill, Sound, Lang, Theme) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Timer Pill if running or paused */}
          {activeTimerRunning && (
            <button
              onClick={() => setActiveTab('timer')}
              className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 px-3 py-1.5 rounded-full text-xs font-bold animate-pulse shadow-sm"
            >
              <Clock className="w-3.5 h-3.5 animate-spin" />
              <span>{activeTimerTimeLeft}</span>
            </button>
          )}

          {/* Sound Toggle */}
          <button
            onClick={() => {
              soundManager.playClick(!soundEnabled);
              setSoundEnabled(!soundEnabled);
            }}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle Sound"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
          </button>

          {/* Language Toggle */}
          <button
            onClick={() => {
              soundManager.playClick(soundEnabled);
              setLanguage(language === 'bn' ? 'en' : 'bn');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-indigo-500" />
            <span>{language === 'bn' ? 'English' : 'বাংলা'}</span>
          </button>

          {/* Theme Switcher Quick */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {(['indigo', 'emerald', 'amber', 'dark'] as ThemeMode[]).map((thm) => (
              <button
                key={thm}
                onClick={() => {
                  soundManager.playClick(soundEnabled);
                  setTheme(thm);
                }}
                className={`w-5 h-5 rounded-full transition-transform ${
                  thm === 'indigo' ? 'bg-indigo-600' :
                  thm === 'emerald' ? 'bg-[#0F7C67]' :
                  thm === 'amber' ? 'bg-amber-500' : 'bg-slate-800 border border-slate-600'
                } ${theme === thm ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' : 'opacity-70 hover:opacity-100'}`}
                title={thm}
              />
            ))}
          </div>

          {/* Settings gear — settings is not a bottom-nav tab */}
          <button
            onClick={() => {
              soundManager.playClick(soundEnabled);
              setActiveTab('settings');
            }}
            className={`p-2 rounded-xl transition-colors ${
              activeTab === 'settings'
                ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title={t('settings', language)}
          >
            <SettingsIcon className="w-5 h-5" />
          </button>
        </div>

      </div>

      {/* Mobile Bottom Navigation — floating glass bar (5 tabs; settings is the header gear) */}
      <div className="md:hidden fixed bottom-3 inset-x-3 z-50 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/70 dark:border-slate-700/60 px-2 py-2 flex justify-around rounded-3xl shadow-2xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                soundManager.playClick(soundEnabled);
                setActiveTab(item.id);
              }}
              className={`flex flex-col items-center gap-1 py-1 px-2 rounded-2xl text-xs font-medium transition-all ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/50'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] truncate max-w-[60px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
