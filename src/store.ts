import { Task, Habit, FocusSession, UserSettings, Language } from './types';

const STORAGE_KEYS = {
  TASKS: 'monojog_tasks_v1',
  HABITS: 'monojog_habits_v1',
  SESSIONS: 'monojog_sessions_v1',
  SETTINGS: 'monojog_settings_v1',
  // Timestamp-based focus timer (2026-12-07): the running session is
  // anchored to the wall clock, so leaving the timer tab — or the app —
  // can never reset it. A paused session keeps its remaining seconds.
  TIMER: 'monojog_timer_v1',
};

// ---------------------------------------------------------------------------
// Focus timer persistence (timestamp-based).
//
// The timer used to live only in TimerTab's React state: switching tabs
// unmounted the component and the countdown restarted from full duration,
// and a backgrounded browser tab throttles setInterval so the countdown
// drifted. Now a running session stores its wall-clock end time
// (endsAt); every tick recomputes the remaining time from Date.now(),
// so returning to the tab resumes exactly where the clock says it
// should be. Pausing stores the remaining seconds instead.
// ---------------------------------------------------------------------------
export type PersistedTimerStatus = 'idle' | 'running' | 'paused';

export interface PersistedTimer {
  type: 'work' | 'shortBreak' | 'longBreak';
  status: PersistedTimerStatus;
  /** Wall-clock epoch ms when a running session ends; null unless running. */
  endsAt: number | null;
  /** Whole seconds left when paused. */
  remainingSec: number;
  selectedTaskId: string;
}

export function loadTimer(): PersistedTimer | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TIMER);
    if (!data) return null;
    const parsed = JSON.parse(data) as PersistedTimer;
    if (!parsed || (parsed.status !== 'idle' && parsed.status !== 'running' && parsed.status !== 'paused')) return null;
    if (parsed.status === 'running' && typeof parsed.endsAt !== 'number') return null;
    if (typeof parsed.remainingSec !== 'number' || parsed.remainingSec < 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveTimer(timer: PersistedTimer) {
  try {
    localStorage.setItem(STORAGE_KEYS.TIMER, JSON.stringify(timer));
  } catch {}
}

export function clearTimer() {
  try {
    localStorage.removeItem(STORAGE_KEYS.TIMER);
  } catch {}
}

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
  // Monojog green is the default theme (matches the live green design).
  theme: 'emerald',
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

// ---------------------------------------------------------------------------
// Built-in sample (seed) content, in both languages.
//
// The seed tasks/habits are stored once (in Bengali, as before) in
// localStorage, but they are translated AT RENDER TIME from this map, so
// switching language re-renders them in the active language. An item only
// counts as a sample while its id is one of the seed ids AND its stored
// title still matches the seed text in either language — so if the user
// edits a sample item's title it becomes their own content and is left
// alone. User-created items (ids 't_…' / 'h_…') are never touched.
// ---------------------------------------------------------------------------

interface SampleText {
  title: string;
  description?: string;
}

const sampleTaskContent: Record<string, { bn: SampleText; en: SampleText }> = {
  t1: {
    bn: { title: 'প্রোজেক্টের রিকোয়ারমেন্ট রিভিউ করুন', description: 'মনোযোগ অ্যাপের বাকি কাজগুলো যাচাই করা' },
    en: { title: 'Review the project requirements', description: 'Check the remaining work on the Monojog app' },
  },
  t2: {
    bn: { title: '৩০ মিনিট বই পড়ুন', description: 'প্রতিদিনের পড়ার অভ্যাস বজায় রাখা' },
    en: { title: 'Read a book for 30 minutes', description: 'Keep up your daily reading habit' },
  },
  t3: {
    bn: { title: 'ব্যায়াম ও স্ট্রেচিং', description: 'সকালের ফ্রেশ হাওয়া ও হালকা ব্যায়াম' },
    en: { title: 'Exercise & stretching', description: 'Fresh morning air and light exercise' },
  },
};

const sampleHabitContent: Record<string, { bn: SampleText; en: SampleText }> = {
  h1: {
    bn: { title: 'সকালের নামাজ ও কোরআন তিলাওয়াত' },
    en: { title: 'Morning prayer & Quran recitation' },
  },
  h2: {
    bn: { title: '৮ গ্লাস পানি পান' },
    en: { title: 'Drink 8 glasses of water' },
  },
  h3: {
    bn: { title: '৩০ মিনিট কোডিং প্র্যাকটিস' },
    en: { title: '30 minutes of coding practice' },
  },
};

export function isSampleTask(task: Task): boolean {
  const c = sampleTaskContent[task.id];
  return !!c && (task.title === c.bn.title || task.title === c.en.title);
}

export function isSampleHabit(habit: Habit): boolean {
  const c = sampleHabitContent[habit.id];
  return !!c && (habit.title === c.bn.title || habit.title === c.en.title);
}

/** Display title for a task in the active language (samples translate, user tasks don't). */
export function getTaskTitle(task: Task, lang: Language): string {
  const c = sampleTaskContent[task.id];
  return c && isSampleTask(task) ? c[lang].title : task.title;
}

/** Display description for a task in the active language. */
export function getTaskDescription(task: Task, lang: Language): string | undefined {
  const c = sampleTaskContent[task.id];
  return c && isSampleTask(task) ? c[lang].description : task.description;
}

/** Display title for a habit in the active language. */
export function getHabitTitle(habit: Habit, lang: Language): string {
  const c = sampleHabitContent[habit.id];
  return c && isSampleHabit(habit) ? c[lang].title : habit.title;
}

export function loadSettings(): UserSettings {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) return defaultSettings;
    const parsed: UserSettings = { ...defaultSettings, ...JSON.parse(data) };
    // 'indigo' was the old default, but the theme picker never visibly
    // applied it and the app everyone has seen is green — so a stored
    // 'indigo' means "never picked a theme", and it becomes the green
    // default instead of suddenly turning the app indigo on upgrade.
    if (parsed.theme === 'indigo') parsed.theme = 'emerald';
    return parsed;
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
