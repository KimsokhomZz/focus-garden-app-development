import { AppState, Task, Session, Note, Plant, Achievement, Mood } from '../types';
import { generateId, getTodayDateString, createGuestUser, createTodayDay } from './localStorage';

/**
 * Creates a completely clean slate for new users - no demo content
 * Users will see empty History and Wellness sections until they add their own data
 */
export function createCleanState(): AppState {
  const user = createGuestUser();
  // Start completely fresh - no XP, level 1, no streak
  user.xp = 0;
  user.streak = 0;
  user.level = 1;
  
  const currentDay = createTodayDay(user.id);
  
  // Start with no tasks - completely clean slate
  const tasks: Task[] = [];
  
  // Start with no sessions - completely clean slate
  const sessions: Session[] = [];
  
  // Start with no notes - completely clean slate
  const notes: Note[] = [];
  
  // Start with no plants - completely clean slate
  const plants: Plant[] = [];
  
  // Start with no achievements - completely clean slate
  const achievements: Achievement[] = [];
  
  // Start with no mood history - completely clean slate
  const moodHistory: Mood[] = [];
  
  return {
    user,
    currentDay,
    tasks,
    sessions,
    notes,
    mood: null,
    moodHistory,
    plants,
    achievements,
    notifications: [], // Initialize empty notifications array
    settings: {
      id: generateId('settings'),
      userId: user.id,
      pomodoroMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      dailyTaskLimit: 5,
      soundEnabled: true,
      notificationsEnabled: false,
      darkMode: false,
      reducedMotion: false,
      highContrast: false,
      largeText: false,
    },
    onboardingCompleted: false,
  };
}