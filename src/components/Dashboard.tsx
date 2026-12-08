import React from 'react';
import { Task, Habit, FocusSession, Language } from '../types';
import { t } from '../i18n';
import { getHabitStreak, getTaskTitle, getTaskDescription, getHabitTitle, isSampleTask, isSampleHabit } from '../store';
import { CheckCircle2, Clock, Flame, ArrowRight, Play, Sparkles, Calendar, Award } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface DashboardProps {
  tasks: Task[];
  habits: Habit[];
  sessions: FocusSession[];
  language: Language;
  setActiveTab: (tab: string) => void;
  onToggleTask: (id: string) => void;
  soundEnabled: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  tasks,
  habits,
  sessions,
  language,
  setActiveTab,
  onToggleTask,
  soundEnabled,
}) => {
  const completedTasksCount = tasks.filter(t => t.completed).length;
  
  // Total focus minutes today
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessions = sessions.filter(s => s.completedAt.startsWith(todayStr));
  const focusMinutesToday = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  // Active habit streaks total (streaks computed from completed dates)
  const activeStreaksCount = habits.reduce((acc, h) => acc + (getHabitStreak(h) > 0 ? 1 : 0), 0);

  const pendingTasks = tasks.filter(t => !t.completed).slice(0, 4);

  // Daily focus goal (minutes) — the focus card badge shows progress
  // toward it as a percentage instead of the generic "Pomodoro" label.
  const dailyFocusGoalMinutes = 120;
  const focusGoalPercent = Math.min(100, Math.round((focusMinutesToday / dailyFocusGoalMinutes) * 100));

  const motivationalQuotes = language === 'bn' ? [
    { quote: "আজকের ছোট্ট একটি পদক্ষেপই আগামীর সফলতার ভিত্তি।", author: "মনোযোগ" },
    { quote: "একাগ্রতাই হলো সকল দক্ষতার চাবিকাঠি।", author: "প্রবাদ" },
    { quote: "একসাথে সবকিছু নয়, বরং প্রতিটি মুহূর্তে একটি কাজ মন দিয়ে করুন।", author: "মনোযোগ টিপস" }
  ] : [
    { quote: "Small daily progress adds up to huge results.", author: "Monojog" },
    { quote: "Concentrate all your thoughts upon the work in hand.", author: "Alexander Graham Bell" },
    { quote: "Focus is a muscle. The more you practice, the stronger it gets.", author: "Monojog Tips" }
  ];

  const randomQuote = motivationalQuotes[Math.floor(Date.now() / 86400000) % motivationalQuotes.length];

  return (
    <div className="space-y-8 pb-16">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-700 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
        <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{new Date().toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {t('welcomeBack', language)}
            </h2>
            <p className="text-indigo-100 text-sm sm:text-base max-w-xl">
              "{randomQuote.quote}" — <span className="italic font-medium">{randomQuote.author}</span>
            </p>
          </div>

          <button
            onClick={() => {
              soundManager.playClick(soundEnabled);
              setActiveTab('timer');
            }}
            className="self-start md:self-auto inline-flex items-center gap-2 bg-white text-indigo-600 hover:bg-indigo-50 font-bold px-6 py-3 rounded-2xl shadow-lg transition-all transform hover:scale-105 active:scale-95"
          >
            <Play className="w-5 h-5 fill-indigo-600" />
            <span>{t('quickStartTimer', language)}</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid — 2 columns on phones */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        
        {/* Card 1: Completed Tasks */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full">
              {tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0}%
            </span>
          </div>
          <div className="mt-4">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('completedTasksToday', language)}</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {completedTasksCount} <span className="text-sm font-normal text-slate-400">/ {tasks.length}</span>
            </h3>
          </div>
        </div>

        {/* Card 2: Focus Time */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-full">
              {focusGoalPercent}%
            </span>
          </div>
          <div className="mt-4">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('focusMinutesToday', language)}</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {focusMinutesToday} <span className="text-sm font-normal text-slate-400">{language === 'bn' ? 'মিনিট' : 'mins'}</span>
            </h3>
          </div>
        </div>

        {/* Card 3: Active Streaks */}
        <div className="col-span-2 lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Flame className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-full">
              {activeStreaksCount}/{habits.length}
            </span>
          </div>
          <div className="mt-4">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('activeStreaks', language)}</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {activeStreaksCount} <span className="text-sm font-normal text-slate-400">{language === 'bn' ? 'টি অভ্যাস' : 'habits'}</span>
            </h3>
          </div>
        </div>

      </div>

      {/* Recent Tasks & Quick Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Tasks Section */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('recentTasks', language)}</h3>
              {tasks.some(isSampleTask) && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                  {t('sampleData', language)}
                </span>
              )}
            </div>
            <button
              onClick={() => {
                soundManager.playClick(soundEnabled);
                setActiveTab('tasks');
              }}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>{t('viewAll', language)}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pendingTasks.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 mb-2 opacity-80" />
              <p className="text-slate-600 dark:text-slate-300 font-medium">{t('noTasksYet', language)}</p>
              <button
                onClick={() => setActiveTab('tasks')}
                className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md hover:bg-indigo-700 transition-colors"
              >
                {t('addTask', language)}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => {
                        soundManager.playClick(soundEnabled);
                        onToggleTask(task.id);
                      }}
                      className="w-5 h-5 rounded-md text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-700 cursor-pointer"
                    />
                    <div>
                      <h4 className={`text-sm font-semibold text-slate-900 dark:text-white ${task.completed ? 'line-through text-slate-400' : ''}`}>
                        {getTaskTitle(task, language)}
                      </h4>
                      {getTaskDescription(task, language) && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                          {getTaskDescription(task, language)}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                    task.priority === 'high' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400' :
                    task.priority === 'medium' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400' :
                    'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'
                  }`}>
                    {t(task.priority, language)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Habits Quick Overview */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('habits', language)}</h3>
              {habits.some(isSampleHabit) && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                  {t('sampleData', language)}
                </span>
              )}
            </div>
            <button
              onClick={() => {
                soundManager.playClick(soundEnabled);
                setActiveTab('habits');
              }}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>{t('viewAll', language)}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {habits.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">{t('noHabitsYet', language)}</p>
          ) : (
            <div className="space-y-3">
              {habits.map((habit) => (
                <div
                  key={habit.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shrink-0">
                      🔥
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{getHabitTitle(habit, language)}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t(habit.category as any, language)}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-1 whitespace-nowrap text-amber-600 dark:text-amber-400 font-extrabold text-sm">
                      <Award className="w-4 h-4" />
                      <span>{getHabitStreak(habit)} d</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
