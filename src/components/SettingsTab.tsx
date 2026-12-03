import React, { useState } from 'react';
import { UserSettings, Language, ThemeMode } from '../types';
import { t } from '../i18n';
import { Settings as SettingsIcon, Globe, Palette, Volume2, Download, Upload, RotateCcw, Check, Sparkles } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface SettingsTabProps {
  settings: UserSettings;
  setSettings: (settings: UserSettings) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  onResetData: () => void;
  onExportData: () => void;
  onImportData: (jsonStr: string) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  setSettings,
  language,
  setLanguage,
  theme,
  setTheme,
  soundEnabled,
  setSoundEnabled,
  onResetData,
  onExportData,
  onImportData,
}) => {
  const [successMsg, setSuccessMsg] = useState('');

  const handleSaveDurations = (work: number, sb: number, lb: number) => {
    soundManager.playClick(soundEnabled);
    const updated = { ...settings, workDuration: work, shortBreakDuration: sb, longBreakDuration: lb };
    setSettings(updated);
    setSuccessMsg(t('saved', language));
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        onImportData(content);
        setSuccessMsg(t('dataImported', language));
        setTimeout(() => setSuccessMsg(''), 3000);
      } catch {
        alert('Invalid backup file');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {t('settingsTitle', language)}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          {t('settingsSubtitle', language)}
        </p>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-4 py-3 rounded-2xl text-sm font-bold animate-fadeIn">
          <Check className="w-5 h-5 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* General Preferences */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <span>{language === 'bn' ? 'সাধারণ সেটিংস' : 'General Preferences'}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          
          {/* Language Switch */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('languageLabel', language)}
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  soundManager.playClick(soundEnabled);
                  setLanguage('bn');
                }}
                className={`flex-1 py-3 px-4 rounded-2xl font-bold text-sm border transition-all ${
                  language === 'bn'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                বাংলা
              </button>
              <button
                onClick={() => {
                  soundManager.playClick(soundEnabled);
                  setLanguage('en');
                }}
                className={`flex-1 py-3 px-4 rounded-2xl font-bold text-sm border transition-all ${
                  language === 'en'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Sound Toggle */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('soundLabel', language)}
            </label>
            <button
              onClick={() => {
                soundManager.playClick(!soundEnabled);
                setSoundEnabled(!soundEnabled);
                setSettings({ ...settings, soundEnabled: !soundEnabled });
              }}
              className={`w-full py-3 px-4 rounded-2xl font-bold text-sm border flex items-center justify-center gap-2 transition-all ${
                soundEnabled
                  ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{soundEnabled ? (language === 'bn' ? 'চালু আছে' : 'Enabled') : (language === 'bn' ? 'বন্ধ আছে' : 'Disabled')}</span>
            </button>
          </div>

        </div>

        {/* Theme Mode Selection */}
        <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('themeLabel', language)}
          </label>
          <div className="flex flex-wrap gap-3">
            {(['indigo', 'emerald', 'amber', 'dark'] as ThemeMode[]).map((thm) => (
              <button
                key={thm}
                onClick={() => {
                  soundManager.playClick(soundEnabled);
                  setTheme(thm);
                  setSettings({ ...settings, theme: thm });
                }}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl border font-bold text-xs uppercase tracking-wider transition-all ${
                  theme === thm
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shadow-md'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div className={`w-3.5 h-3.5 rounded-full ${
                  thm === 'indigo' ? 'bg-indigo-600' :
                  thm === 'emerald' ? 'bg-emerald-600' :
                  thm === 'amber' ? 'bg-amber-500' : 'bg-slate-800'
                }`} />
                <span>{thm}</span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Pomodoro Timer Duration Settings */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <span>{language === 'bn' ? 'টাইমার সময়কাল কাস্টমাইজেশন' : 'Pomodoro Durations'}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {t('workDurationLabel', language)}
            </label>
            <input
              type="number"
              min={1}
              max={120}
              value={settings.workDuration}
              onChange={(e) => handleSaveDurations(parseInt(e.target.value) || 25, settings.shortBreakDuration, settings.longBreakDuration)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {t('shortBreakLabel', language)}
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={settings.shortBreakDuration}
              onChange={(e) => handleSaveDurations(settings.workDuration, parseInt(e.target.value) || 5, settings.longBreakDuration)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {t('longBreakLabel', language)}
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={settings.longBreakDuration}
              onChange={(e) => handleSaveDurations(settings.workDuration, settings.shortBreakDuration, parseInt(e.target.value) || 15)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Data Backup & Reset */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Download className="w-5 h-5 text-emerald-600" />
          <span>{language === 'bn' ? 'ডাটা ব্যাকআপ ও ম্যানেজমেন্ট' : 'Data Backup & Management'}</span>
        </h3>

        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={() => {
              soundManager.playClick(soundEnabled);
              onExportData();
              setSuccessMsg(t('dataExported', language));
              setTimeout(() => setSuccessMsg(''), 3000);
            }}
            className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold px-5 py-3 rounded-2xl text-sm transition-colors"
          >
            <Download className="w-4 h-4 text-indigo-600" />
            <span>{t('exportData', language)}</span>
          </button>

          <label className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold px-5 py-3 rounded-2xl text-sm transition-colors cursor-pointer">
            <Upload className="w-4 h-4 text-emerald-600" />
            <span>{t('importData', language)}</span>
            <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
          </label>

          <button
            onClick={() => {
              if (window.confirm(t('resetConfirm', language))) {
                soundManager.playClick(soundEnabled);
                onResetData();
              }
            }}
            className="inline-flex items-center gap-2 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-600 font-bold px-5 py-3 rounded-2xl text-sm transition-colors ml-auto"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('resetData', language)}</span>
          </button>
        </div>
      </div>

    </div>
  );
};
