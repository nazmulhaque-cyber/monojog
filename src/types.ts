export type Language = 'bn' | 'en';
export type ThemeMode = 'indigo' | 'emerald' | 'amber' | 'dark';

export type Priority = 'high' | 'medium' | 'low';
export type TaskCategory = 'work' | 'personal' | 'study' | 'health' | 'finance' | 'other';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  category: TaskCategory;
  dueDate?: string;
  estimatedPomodoros: number;
  completedPomodoros: number;
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  category: string;
  frequency: 'daily' | 'weekly';
  streak: number;
  bestStreak: number;
  completedDates: string[]; // YYYY-MM-DD format
  createdAt: string;
}

export interface FocusSession {
  id: string;
  taskId?: string;
  taskTitle?: string;
  durationMinutes: number;
  type: 'work' | 'shortBreak' | 'longBreak';
  completedAt: string;
}

export interface UserSettings {
  language: Language;
  theme: ThemeMode;
  soundEnabled: boolean;
  autoStartBreaks: boolean;
  workDuration: number; // in minutes
  shortBreakDuration: number;
  longBreakDuration: number;
}
