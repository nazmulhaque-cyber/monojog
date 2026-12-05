import React, { useState, useEffect } from 'react';
import { Task, FocusSession, Language, UserSettings } from '../types';
import { t } from '../i18n';
import { getTaskTitle } from '../store';
import { Play, Pause, RotateCcw, CheckCircle2, Clock, Volume2, Sparkles } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface TimerTabProps {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  sessions: FocusSession[];
  setSessions: (sessions: FocusSession[]) => void;
  language: Language;
  settings: UserSettings;
  soundEnabled: boolean;
  activeTimerRunning: boolean;
  setActiveTimerRunning: (running: boolean) => void;
  activeTimerTimeLeft: string;
  setActiveTimerTimeLeft: (time: string) => void;
}

type TimerType = 'work' | 'shortBreak' | 'longBreak';

export const TimerTab: React.FC<TimerTabProps> = ({
  tasks,
  setTasks,
  sessions,
  setSessions,
  language,
  settings,
  soundEnabled,
  setActiveTimerRunning,
  setActiveTimerTimeLeft,
}) => {
  const [timerType, setTimerType] = useState<TimerType>('work');
  const [timeLeft, setTimeLeft] = useState<number>(settings.workDuration * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [noticeMessage, setNoticeMessage] = useState<string>('');

  // Sync with settings when timerType changes or settings change.
  // NOTE (2026-12-05): do NOT add `isRunning` to the deps. It used to
  // be there, so pressing Pause (isRunning -> false) re-ran this
  // effect and reset timeLeft to the full duration — Pause looked
  // broken because the timer jumped back to 25:00 instead of freezing.
  // Mode switches already reset the time explicitly in switchTimerType;
  // this effect only needs to run when the mode or the durations change.
  useEffect(() => {
    if (!isRunning) {
      if (timerType === 'work') setTimeLeft(settings.workDuration * 60);
      else if (timerType === 'shortBreak') setTimeLeft(settings.shortBreakDuration * 60);
      else if (timerType === 'longBreak') setTimeLeft(settings.longBreakDuration * 60);
    }
  }, [timerType, settings]);

  // Update navbar active timer string
  useEffect(() => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    const timeStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    setActiveTimerTimeLeft(timeStr);
    setActiveTimerRunning(isRunning);
  }, [timeLeft, isRunning, setActiveTimerTimeLeft, setActiveTimerRunning]);

  // Timer countdown effect
  useEffect(() => {
    let interval: any = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      soundManager.playChime(soundEnabled);

      if (timerType === 'work') {
        setNoticeMessage(t('sessionCompletedNotice', language));
        // Log session
        const linkedTask = tasks.find(t => t.id === selectedTaskId);
        const newSession: FocusSession = {
          id: 's_' + Date.now(),
          taskId: selectedTaskId || undefined,
          taskTitle: linkedTask ? getTaskTitle(linkedTask, language) : undefined,
          durationMinutes: settings.workDuration,
          type: 'work',
          completedAt: new Date().toISOString(),
        };
        setSessions([newSession, ...sessions]);

        // Increment task completed pomodoros if task linked
        if (selectedTaskId) {
          setTasks(tasks.map(t => t.id === selectedTaskId ? {
            ...t,
            completedPomodoros: t.completedPomodoros + 1
          } : t));
        }

        // Switch to short break
        setTimerType('shortBreak');
      } else {
        setNoticeMessage(t('breakCompletedNotice', language));
        setTimerType('work');
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, timerType, settings, selectedTaskId, tasks, sessions, soundEnabled, language, setSessions, setTasks]);

  const toggleTimer = () => {
    soundManager.playClick(soundEnabled);
    setIsRunning(!isRunning);
    setNoticeMessage('');
  };

  const resetTimer = () => {
    soundManager.playClick(soundEnabled);
    setIsRunning(false);
    setNoticeMessage('');
    if (timerType === 'work') setTimeLeft(settings.workDuration * 60);
    else if (timerType === 'shortBreak') setTimeLeft(settings.shortBreakDuration * 60);
    else if (timerType === 'longBreak') setTimeLeft(settings.longBreakDuration * 60);
  };

  const switchTimerType = (type: TimerType) => {
    soundManager.playClick(soundEnabled);
    setIsRunning(false);
    setTimerType(type);
    setNoticeMessage('');
    if (type === 'work') setTimeLeft(settings.workDuration * 60);
    else if (type === 'shortBreak') setTimeLeft(settings.shortBreakDuration * 60);
    else if (type === 'longBreak') setTimeLeft(settings.longBreakDuration * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalDuration = timerType === 'work' ? settings.workDuration * 60 :
                        timerType === 'shortBreak' ? settings.shortBreakDuration * 60 :
                        settings.longBreakDuration * 60;
  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100;

  const pendingTasks = tasks.filter(t => !t.completed);

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {t('focusTimerTitle', language)}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-lg mx-auto">
          {t('focusTimerSubtitle', language)}
        </p>
      </div>

      {/* Timer Modes Switcher */}
      <div className="flex justify-center bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl max-w-md mx-auto shadow-inner">
        <button
          onClick={() => switchTimerType('work')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            timerType === 'work'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {t('workSession', language)}
        </button>
        <button
          onClick={() => switchTimerType('shortBreak')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            timerType === 'shortBreak'
              ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {t('shortBreak', language)}
        </button>
        <button
          onClick={() => switchTimerType('longBreak')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            timerType === 'longBreak'
              ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {t('longBreak', language)}
        </button>
      </div>

      {/* Main Circular Timer Display */}
      <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col items-center justify-center text-center">
        
        {/* Notice Message if any */}
        {noticeMessage && (
          <div className="mb-6 inline-flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 px-4 py-2 rounded-2xl text-xs font-bold animate-bounce">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{noticeMessage}</span>
          </div>
        )}

        {/* Ring geometry: viewBox 200x200, r=88, so the circumference is
            exactly 2*pi*88 — the old code used r="44%" with a hardcoded
            2*pi*120 dash, which never matched the rendered circle. */}
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
          {/* Circular SVG progress */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r="88"
              className="stroke-slate-100 dark:stroke-slate-800"
              strokeWidth="12"
              fill="transparent"
            />
            <circle
              cx="100"
              cy="100"
              r="88"
              className={`transition-all duration-1000 ${
                timerType === 'work' ? 'stroke-indigo-600 dark:stroke-indigo-500' :
                timerType === 'shortBreak' ? 'stroke-sky-500 dark:stroke-sky-400' :
                'stroke-amber-500 dark:stroke-amber-400'
              }`}
              strokeWidth="12"
              strokeDasharray={2 * Math.PI * 88}
              strokeDashoffset={2 * Math.PI * 88 * (1 - progressPercent / 100)}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1">
            <span className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums">
              {formatTime(timeLeft)}
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              {timerType === 'work' ? t('workSession', language) : timerType === 'shortBreak' ? t('shortBreak', language) : t('longBreak', language)}
            </span>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={toggleTimer}
            className={`inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-white font-extrabold text-base shadow-lg transition-all transform hover:scale-105 active:scale-95 ${
              isRunning
                ? 'bg-indigo-700 hover:bg-indigo-800 shadow-indigo-700/30 animate-pulse'
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5 fill-white" />
                <span>{t('pause', language)}</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-white" />
                <span>{timeLeft === totalDuration ? t('start', language) : t('resume', language)}</span>
              </>
            )}
          </button>

          <button
            onClick={resetTimer}
            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={t('reset', language)}
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

      </div>

      {/* Task Picker for Focus Session — compact */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t('selectTaskForTimer', language)}
        </label>
        
        <select
          value={selectedTaskId}
          onChange={(e) => {
            soundManager.playClick(soundEnabled);
            setSelectedTaskId(e.target.value);
          }}
          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">{t('noTaskLinked', language)}</option>
          {pendingTasks.map(task => (
            <option key={task.id} value={task.id}>{getTaskTitle(task, language)}</option>
          ))}
        </select>
      </div>

    </div>
  );
};
