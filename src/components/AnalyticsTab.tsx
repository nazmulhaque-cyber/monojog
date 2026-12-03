import React from 'react';
import { Task, Habit, FocusSession, Language } from '../types';
import { t } from '../i18n';
import { getHabitStreak } from '../store';
import { Clock, CheckCircle2, Flame, BarChart3, Award } from 'lucide-react';

interface AnalyticsTabProps {
  tasks: Task[];
  habits: Habit[];
  sessions: FocusSession[];
  language: Language;
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({
  tasks,
  habits,
  sessions,
  language,
}) => {
  const totalFocusMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalFocusHours = (totalFocusMinutes / 60).toFixed(1);
  const completedTasksCount = tasks.filter(t => t.completed).length;

  const avgStreak = habits.length > 0 ? Math.round(habits.reduce((acc, h) => acc + getHabitStreak(h), 0) / habits.length) : 0;

  return (
    <div className="space-y-8 pb-16">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {t('analyticsTitle', language)}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          {t('analyticsSubtitle', language)}
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('totalFocusTime', language)}</span>
          </div>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white">
            {totalFocusHours} <span className="text-sm font-normal text-slate-400">{language === 'bn' ? 'ঘণ্টা' : 'hours'}</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">{totalFocusMinutes} {language === 'bn' ? 'মোট মিনিট ফোকাস' : 'total minutes logged'}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('totalTasksCompleted', language)}</span>
          </div>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white">
            {completedTasksCount} <span className="text-sm font-normal text-slate-400">/ {tasks.length}</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">{tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0}% completion rate</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('habitCompletionRate', language)}</span>
          </div>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white">
            {avgStreak} <span className="text-sm font-normal text-slate-400">{language === 'bn' ? 'দিন গড়' : 'days avg'}</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">{habits.length} {language === 'bn' ? 'টি সক্রিয় অভ্যাস' : 'active habits'}</p>
        </div>

      </div>

      {/* Focus Session History Log */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('focusHistory', language)}</h3>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
            <Clock className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">{t('noSessionsYet', language)}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                    🍅
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {session.taskTitle || (language === 'bn' ? 'ফোকাস সেশন' : 'Focus Session')}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(session.completedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <span className="bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-bold px-3 py-1 rounded-full text-xs">
                  {session.durationMinutes} {language === 'bn' ? 'মিনিট' : 'mins'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
