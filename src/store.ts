import { Task, Habit, FocusSession, UserSettings } from './types';

const STORAGE_KEYS = {
  TASKS: 'monojog_tasks_v1',
  HABITS: 'monojog_habits_v1',
  SESSIONS: 'monojog_sessions_v1',
  SETTINGS: 'monojog_settings_v1',
};

const getTodayDateStr = () => new Date().toISOString().split('T')[0];

// Consecutive-day streak computed from completedDates, never from the
// stored counter: count back from today (or from yesterday if today is
// not yet marked). This way marking today after missed days correctly
// resets the streak to 1 instead of adding 1 to a stale number.
export function getHabitStreak(habit: Habit): number {
  const dates = new Set(habit.completedDates);
  const cursor = new Date();
  if (!dates.has(getTodayDateStr())) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (dates.has(cursor.toISOString().split('T')[0])) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

const defaultSettings: UserSettings = {
  language: 'bn',
  theme: 'indigo',
  soundEnabled: true,
  autoStartBreaks: false,
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
};

const defaultTasks: Task[] = [
  {
    id: 't1',
    title: 'প্রোজেক্টের রিকোয়ারমেন্ট রিভিউ করুন',
    description: 'মনোযোগ অ্যাপের বাকি কাজগুলো যাচাই করা',
    completed: false,
    priority: 'high',
    category: 'work',
    estimatedPomodoros: 2,
    completedPomodoros: 1,
    createdAt: getTodayDateStr(),
  },
  {
    id: 't2',
    title: '৩০ মিনিট বই পড়ুন',
    description: 'প্রতিদিনের পড়ার অভ্যাস বজায় রাখা',
    completed: true,
    priority: 'medium',
    category: 'study',
    estimatedPomodoros: 1,
    completedPomodoros: 1,
    createdAt: getTodayDateStr(),
  },
  {
    id: 't3',
    title: 'ব্যায়াম ও স্ট্রেচিং',
    description: 'সকালের ফ্রেশ হাওয়া ও হালকা ব্যায়াম',
    completed: false,
    priority: 'low',
    category: 'health',
    estimatedPomodoros: 1,
    completedPomodoros: 0,
    createdAt: getTodayDateStr(),
  }
];

const defaultHabits: Habit[] = [
  {
    id: 'h1',
    title: 'সকালের নামাজ ও কোরআন তিলাওয়াত',
    category: 'spiritual',
    frequency: 'daily',
    streak: 1,
    bestStreak: 12,
    completedDates: [getTodayDateStr()],
    createdAt: getTodayDateStr(),
  },
  {
    id: 'h2',
    title: '৮ গ্লাস পানি পান',
    category: 'health',
    frequency: 'daily',
    streak: 1,
    bestStreak: 10,
    completedDates: [getTodayDateStr()],
    createdAt: getTodayDateStr(),
  },
  {
    id: 'h3',
    title: '৩০ মিনিট কোডিং প্র্যাকটিস',
    category: 'work',
    frequency: 'daily',
    streak: 1,
    bestStreak: 15,
    completedDates: [getTodayDateStr()],
    createdAt: getTodayDateStr(),
  }
];

export function loadSettings(): UserSettings {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: UserSettings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {}
}

export function loadTasks(): Task[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TASKS);
    return data ? JSON.parse(data) : defaultTasks;
  } catch {
    return defaultTasks;
  }
}

export function saveTasks(tasks: Task[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch {}
}

export function loadHabits(): Habit[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.HABITS);
    return data ? JSON.parse(data) : defaultHabits;
  } catch {
    return defaultHabits;
  }
}

export function saveHabits(habits: Habit[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
  } catch {}
}

export function loadSessions(): FocusSession[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: FocusSession[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  } catch {}
}
