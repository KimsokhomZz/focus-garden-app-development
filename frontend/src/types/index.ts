export interface User {
  id: string;
  email?: string;
  isGuest: boolean;
  createdAt: Date;
  name?: string;
  xp: number;
  streak: number;
  level: number;
}

export interface Day {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD format
  completed: boolean;
  completedAt?: Date;
}

export interface Task {
  id: string;
  dayId: string;
  title: string;
  estimateMin: number;
  done: boolean;
  order: number;
  completedAt?: Date;
  createdAt: Date;
}

export interface Session {
  id: string;
  taskId: string;
  start: Date;
  end?: Date;
  duration?: number; // in minutes
  notesPreview?: string;
  goal?: string;
}

export interface Note {
  id: string;
  taskId?: string;
  sessionId?: string;
  text: string;
  tags: string[];
  createdAt: Date;
}

export interface Mood {
  id: string;
  dayId: string;
  emoji: string;
  word: string;
  time: Date;
  value?: number; // 1-5 scale for analytics
}

export interface Plant {
  id: string;
  userId: string;
  dayId: string;
  species: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  stage: number;
  name: string;
  description: string;
  collectedAt: Date;
}

export interface Achievement {
  id: string;
  userId: string;
  type: string;
  title: string;
  description: string;
  unlockedAt: Date;
  xp: number;
}

export interface Settings {
  id: string;
  userId: string;
  pomodoroMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  dailyTaskLimit: number;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  darkMode: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
}

export type EstimateOption = 15 | 25 | 45;

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export type NoteTag = '💡' | '🚧' | '✅' | '⚡' | '🔥' | '💭';

export interface AppState {
  user: User | null;
  currentDay: Day | null;
  tasks: Task[];
  sessions: Session[];
  notes: Note[];
  mood: Mood | null;
  moodHistory: Mood[]; // For analytics
  plants: Plant[];
  achievements: Achievement[];
  settings: Settings;
  levelUpTriggered?: { newLevel: number; totalXP: number };
  newAchievements?: Achievement[];
  lastCompletedTask?: Task; // For celebration triggering
  notifications?: Notification[];
  onboardingCompleted?: boolean;
}

export interface Notification {
  id: string;
  type: 'task' | 'level' | 'achievement' | 'xp' | 'streak' | 'plant' | 'timer' | 'day';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  data?: any;
}

export interface TimerState {
  status: TimerStatus;
  currentTask: Task | null;
  timeRemaining: number;
  goal: string;
  session: Session | null;
}