import React, { useState } from 'react';
import { Habit, Language } from '../types';
import { t } from '../i18n';
import { getHabitStreak, getHabitTitle, isSampleHabit } from '../store';
import { Flame, Plus, Check, Award, Trash2, X } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface HabitsTabProps {
  habits: Habit[];
  setHabits: (habits: Habit[]) => void;
  language: Language;
  soundEnabled: boolean;
}

export const HabitsTab: React.FC<HabitsTabProps> = ({
  habits,
  setHabits,
  language,
  soundEnabled,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState('health');

  const getTodayStr = () => new Date().toISOString().split('T')[0];

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;

    soundManager.playChime(soundEnabled);

    const newHabit: Habit = {
      id: 'h_' + Date.now(),
      title: newHabitTitle,
      category: newHabitCategory,
      frequency: 'daily',
      streak: 0,
      bestStreak: 0,
      completedDates: [],
      createdAt: getTodayStr(),
    };

    setHabits([...habits, newHabit]);
    setNewHabitTitle('');
    setIsModalOpen(false);
  };

  const toggleHabitCheck = (habitId: string) => {
    soundManager.playChime(soundEnabled);
    const today = getTodayStr();

    const updated = habits.map(h => {
      if (h.id !== habitId) return h;
      const isCompletedToday = h.completedDates.includes(today);
      // Toggle only today's entry, then recompute the streak from the
      // dates — never add/subtract 1 from the stored counter, which
      // drifts after missed days.
      const newDates = isCompletedToday
        ? h.completedDates.filter(d => d !== today)
        : [...h.completedDates, today];
      const candidate = { ...h, completedDates: newDates };
      const newStreak = getHabitStreak(candidate);

      return {
        ...candidate,
        streak: newStreak,
        bestStreak: Math.max(h.bestStreak, newStreak),
      };
    });

    setHabits(updated);
  };

  const handleDeleteHabit = (id: string) => {
    soundManager.playClick(soundEnabled);
    setHabits(habits.filter(h => h.id !== id));
  };

  // Generate last 7 days array
  const getLast7Days = () => {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  const last7Days = getLast7Days();

  const dayNames = language === 'bn' ? ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('habitsTitle', language)}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {t('habitsSubtitle', language)}
          </p>
          {habits.some(isSampleHabit) && (
            <span className="inline-block mt-2 text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
              {t('sampleData', language)}
            </span>
          )}
        </div>

        <button
          onClick={() => {
            soundManager.playClick(soundEnabled);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold px-5 py-3 rounded-2xl shadow-lg transition-all transform hover:scale-105 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>{t('addHabit', language)}</span>
        </button>
      </div>

      {/* Habits List */}
      {habits.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
          <Flame className="w-16 h-16 mx-auto text-amber-500 mb-3 opacity-80" />
          <p className="text-slate-600 dark:text-slate-400 font-semibold">{t('noHabitsYet', language)}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {habits.map((habit) => {
            const today = getTodayStr();
            const isDoneToday = habit.completedDates.includes(today);

            return (
              <div
                key={habit.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => toggleHabitCheck(habit.id)}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shrink-0 ${
                      isDoneToday
                        ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30 scale-105'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Check className={`w-6 h-6 stroke-[3] ${isDoneToday ? 'opacity-100' : 'opacity-0'}`} />
                  </button>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{getHabitTitle(habit, language)}</h3>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full font-medium">
                        {t(habit.category as any, language)}
                      </span>
                      <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-extrabold">
                        <Flame className="w-3.5 h-3.5 fill-amber-500" />
                        <span>{getHabitStreak(habit)} {language === 'bn' ? 'দিনের স্ট্রিক' : 'day streak'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{t('bestStreak', language)}: {habit.bestStreak}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 7-Day Matrix */}
                <div className="flex items-center gap-2 self-end md:self-auto">
                  {last7Days.map((dateStr, idx) => {
                    const isChecked = habit.completedDates.includes(dateStr);
                    const dObj = new Date(dateStr);
                    const dayName = dayNames[dObj.getDay()];

                    return (
                      <div key={dateStr} className="flex flex-col items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-semibold">{dayName}</span>
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                            isChecked
                              ? 'bg-amber-500 text-white shadow-sm'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                          }`}
                        >
                          {isChecked ? '✓' : ''}
                        </div>
                      </div>
                    );
                  })}

                  <button
                    onClick={() => handleDeleteHabit(habit.id)}
                    className="ml-4 p-2 rounded-xl text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600 transition-colors"
                    title={t('deleteTask', language)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Add Habit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {t('addHabit', language)}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddHabit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  {language === 'bn' ? 'অভ্যাসের নাম' : 'Habit Title'} *
                </label>
                <input
                  type="text"
                  required
                  value={newHabitTitle}
                  onChange={(e) => setNewHabitTitle(e.target.value)}
                  placeholder={t('habitNamePlaceholder', language)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  {language === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                </label>
                <select
                  value={newHabitCategory}
                  onChange={(e) => setNewHabitCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="health">{t('health', language)}</option>
                  <option value="spiritual">{t('spiritual', language)}</option>
                  <option value="study">{t('study', language)}</option>
                  <option value="work">{t('work', language)}</option>
                  <option value="fitness">{t('fitness', language)}</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {language === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-lg transition-all"
                >
                  {t('addHabit', language)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
