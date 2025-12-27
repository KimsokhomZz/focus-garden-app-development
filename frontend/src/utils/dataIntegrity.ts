/**
 * Data integrity utilities for Focus Garden
 * Ensures consistent and valid data throughout the application
 */

import { AppState, Task, Session, Note, Plant, Achievement, User, Day, Mood } from '../types';
import { generateId, getTodayDateString } from './localStorage';

export interface DataValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  repairs?: Partial<AppState>;
}

/**
 * Comprehensive data validation with repair suggestions
 */
export function validateAndRepairAppState(state: AppState): DataValidationResult {
  const result: DataValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    repairs: {},
  };

  try {
    // Basic structure validation
    if (!state || typeof state !== 'object') {
      result.isValid = false;
      result.errors.push('Invalid state structure');
      return result;
    }

    // Validate arrays exist and are actually arrays
    const requiredArrays = ['tasks', 'sessions', 'notes', 'plants', 'achievements', 'moodHistory', 'notifications'];
    for (const arrayName of requiredArrays) {
      if (!Array.isArray((state as any)[arrayName])) {
        result.isValid = false;
        result.errors.push(`${arrayName} is not an array`);
        if (!result.repairs) result.repairs = {};
        (result.repairs as any)[arrayName] = [];
      }
    }

    // Validate user
    if (state.user && !validateUser(state.user)) {
      result.warnings.push('Invalid user data detected');
      result.repairs!.user = repairUser(state.user);
    }

    // Validate current day
    if (state.currentDay && !validateDay(state.currentDay)) {
      result.warnings.push('Invalid current day data detected');
    }

    // Validate settings
    if (!state.settings || !validateSettings(state.settings)) {
      result.isValid = false;
      result.errors.push('Invalid settings structure');
      result.repairs!.settings = createDefaultSettings();
    }

    // Validate tasks
    const taskValidation = validateTasks(state.tasks || []);
    if (taskValidation.errors.length > 0) {
      result.warnings.push(...taskValidation.errors);
      result.repairs!.tasks = taskValidation.repaired;
    }

    // Validate sessions
    const sessionValidation = validateSessions(state.sessions || [], state.tasks || []);
    if (sessionValidation.errors.length > 0) {
      result.warnings.push(...sessionValidation.errors);
      result.repairs!.sessions = sessionValidation.repaired;
    }

    // Validate notes
    const noteValidation = validateNotes(state.notes || []);
    if (noteValidation.errors.length > 0) {
      result.warnings.push(...noteValidation.errors);
      result.repairs!.notes = noteValidation.repaired;
    }

    // Validate plants
    const plantValidation = validatePlants(state.plants || []);
    if (plantValidation.errors.length > 0) {
      result.warnings.push(...plantValidation.errors);
      result.repairs!.plants = plantValidation.repaired;
    }

    // Validate achievements
    const achievementValidation = validateAchievements(state.achievements || []);
    if (achievementValidation.errors.length > 0) {
      result.warnings.push(...achievementValidation.errors);
      result.repairs!.achievements = achievementValidation.repaired;
    }

    // Validate mood history
    const moodValidation = validateMoodHistory(state.moodHistory || []);
    if (moodValidation.errors.length > 0) {
      result.warnings.push(...moodValidation.errors);
      result.repairs!.moodHistory = moodValidation.repaired;
    }

    // Cross-reference validation
    const crossRefValidation = validateCrossReferences(state);
    result.warnings.push(...crossRefValidation);

  } catch (error) {
    result.isValid = false;
    result.errors.push(`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return result;
}

function validateUser(user: User): boolean {
  if (!user || typeof user !== 'object') return false;
  if (!user.id || typeof user.id !== 'string') return false;
  if (typeof user.xp !== 'number' || user.xp < 0) return false;
  if (typeof user.level !== 'number' || user.level < 1) return false;
  if (typeof user.streak !== 'number' || user.streak < 0) return false;
  if (typeof user.isGuest !== 'boolean') return false;
  if (!user.createdAt || !(user.createdAt instanceof Date)) return false;
  return true;
}

function repairUser(user: Partial<User>): User {
  return {
    id: user.id || generateId('user'),
    isGuest: user.isGuest ?? true,
    createdAt: user.createdAt instanceof Date ? user.createdAt : new Date(),
    xp: typeof user.xp === 'number' && user.xp >= 0 ? user.xp : 0,
    level: typeof user.level === 'number' && user.level >= 1 ? user.level : 1,
    streak: typeof user.streak === 'number' && user.streak >= 0 ? user.streak : 0,
    email: user.email,
    name: user.name,
  };
}

function validateDay(day: Day): boolean {
  if (!day || typeof day !== 'object') return false;
  if (!day.id || typeof day.id !== 'string') return false;
  if (!day.userId || typeof day.userId !== 'string') return false;
  if (!day.date || typeof day.date !== 'string') return false;
  if (typeof day.completed !== 'boolean') return false;
  return true;
}

function validateSettings(settings: any): boolean {
  if (!settings || typeof settings !== 'object') return false;
  
  const requiredBooleans = ['soundEnabled', 'notificationsEnabled', 'darkMode', 'reducedMotion', 'highContrast', 'largeText'];
  const requiredNumbers = ['pomodoroMinutes', 'shortBreakMinutes', 'longBreakMinutes', 'dailyTaskLimit'];
  const requiredStrings = ['id', 'userId'];

  for (const field of requiredBooleans) {
    if (typeof settings[field] !== 'boolean') return false;
  }

  for (const field of requiredNumbers) {
    if (typeof settings[field] !== 'number' || settings[field] <= 0) return false;
  }

  for (const field of requiredStrings) {
    if (typeof settings[field] !== 'string') return false;
  }

  return true;
}

function createDefaultSettings() {
  return {
    id: generateId('settings'),
    userId: '',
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
  };
}

function validateTasks(tasks: Task[]): { errors: string[]; repaired: Task[] } {
  const errors: string[] = [];
  const repaired: Task[] = [];

  for (const task of tasks) {
    if (!task || typeof task !== 'object') {
      errors.push('Invalid task object');
      continue;
    }

    if (!task.id || !task.dayId || !task.title || typeof task.done !== 'boolean') {
      errors.push(`Invalid task data: ${task.id || 'unknown'}`);
      continue;
    }

    // Repair task if needed
    const repairedTask: Task = {
      ...task,
      estimateMin: typeof task.estimateMin === 'number' && task.estimateMin > 0 ? task.estimateMin : 25,
      order: typeof task.order === 'number' ? task.order : repaired.length,
      createdAt: task.createdAt instanceof Date ? task.createdAt : new Date(),
      completedAt: task.completedAt instanceof Date ? task.completedAt : undefined,
    };

    repaired.push(repairedTask);
  }

  return { errors, repaired };
}

function validateSessions(sessions: Session[], tasks: Task[]): { errors: string[]; repaired: Session[] } {
  const errors: string[] = [];
  const repaired: Session[] = [];
  const taskIds = new Set(tasks.map(t => t.id));

  for (const session of sessions) {
    if (!session || typeof session !== 'object') {
      errors.push('Invalid session object');
      continue;
    }

    if (!session.id || !session.taskId || !session.start) {
      errors.push(`Invalid session data: ${session.id || 'unknown'}`);
      continue;
    }

    // Check if task still exists
    if (!taskIds.has(session.taskId)) {
      errors.push(`Session references non-existent task: ${session.taskId}`);
      continue;
    }

    // Repair session if needed
    const repairedSession: Session = {
      ...session,
      start: session.start instanceof Date ? session.start : new Date(session.start),
      end: session.end instanceof Date ? session.end : session.end ? new Date(session.end) : undefined,
      duration: typeof session.duration === 'number' && session.duration >= 0 ? session.duration : undefined,
    };

    repaired.push(repairedSession);
  }

  return { errors, repaired };
}

function validateNotes(notes: Note[]): { errors: string[]; repaired: Note[] } {
  const errors: string[] = [];
  const repaired: Note[] = [];

  for (const note of notes) {
    if (!note || typeof note !== 'object') {
      errors.push('Invalid note object');
      continue;
    }

    if (!note.id || !note.text || !Array.isArray(note.tags)) {
      errors.push(`Invalid note data: ${note.id || 'unknown'}`);
      continue;
    }

    // Repair note if needed
    const repairedNote: Note = {
      ...note,
      createdAt: note.createdAt instanceof Date ? note.createdAt : new Date(),
      tags: note.tags.filter(tag => typeof tag === 'string'),
    };

    repaired.push(repairedNote);
  }

  return { errors, repaired };
}

function validatePlants(plants: Plant[]): { errors: string[]; repaired: Plant[] } {
  const errors: string[] = [];
  const repaired: Plant[] = [];

  for (const plant of plants) {
    if (!plant || typeof plant !== 'object') {
      errors.push('Invalid plant object');
      continue;
    }

    if (!plant.id || !plant.species || !plant.name) {
      errors.push(`Invalid plant data: ${plant.id || 'unknown'}`);
      continue;
    }

    // Repair plant if needed
    const repairedPlant: Plant = {
      ...plant,
      stage: typeof plant.stage === 'number' && plant.stage >= 1 ? plant.stage : 1,
      collectedAt: plant.collectedAt instanceof Date ? plant.collectedAt : new Date(),
      rarity: ['common', 'uncommon', 'rare', 'legendary'].includes(plant.rarity) ? plant.rarity : 'common',
    };

    repaired.push(repairedPlant);
  }

  return { errors, repaired };
}

function validateAchievements(achievements: Achievement[]): { errors: string[]; repaired: Achievement[] } {
  const errors: string[] = [];
  const repaired: Achievement[] = [];

  for (const achievement of achievements) {
    if (!achievement || typeof achievement !== 'object') {
      errors.push('Invalid achievement object');
      continue;
    }

    if (!achievement.id || !achievement.title || typeof achievement.xp !== 'number') {
      errors.push(`Invalid achievement data: ${achievement.id || 'unknown'}`);
      continue;
    }

    // Repair achievement if needed
    const repairedAchievement: Achievement = {
      ...achievement,
      xp: Math.max(0, achievement.xp),
      unlockedAt: achievement.unlockedAt instanceof Date ? achievement.unlockedAt : new Date(),
    };

    repaired.push(repairedAchievement);
  }

  return { errors, repaired };
}

function validateMoodHistory(moodHistory: Mood[]): { errors: string[]; repaired: Mood[] } {
  const errors: string[] = [];
  const repaired: Mood[] = [];

  for (const mood of moodHistory) {
    if (!mood || typeof mood !== 'object') {
      errors.push('Invalid mood object');
      continue;
    }

    if (!mood.id || !mood.emoji || !mood.word) {
      errors.push(`Invalid mood data: ${mood.id || 'unknown'}`);
      continue;
    }

    // Repair mood if needed
    const repairedMood: Mood = {
      ...mood,
      time: mood.time instanceof Date ? mood.time : new Date(),
      value: typeof mood.value === 'number' ? Math.max(1, Math.min(5, mood.value)) : 3,
    };

    repaired.push(repairedMood);
  }

  return { errors, repaired };
}

function validateCrossReferences(state: AppState): string[] {
  const warnings: string[] = [];

  // Check for orphaned sessions (sessions without corresponding tasks)
  const taskIds = new Set((state.tasks || []).map(t => t.id));
  const orphanedSessions = (state.sessions || []).filter(s => !taskIds.has(s.taskId));
  if (orphanedSessions.length > 0) {
    warnings.push(`Found ${orphanedSessions.length} orphaned sessions`);
  }

  // Check for tasks without a valid currentDay reference
  if (state.currentDay) {
    const tasksForOtherDays = (state.tasks || []).filter(t => t.dayId !== state.currentDay!.id);
    if (tasksForOtherDays.length > 0) {
      warnings.push(`Found ${tasksForOtherDays.length} tasks for other days`);
    }
  }

  // Check for duplicate IDs
  const allIds = [
    ...(state.tasks || []).map(t => t.id),
    ...(state.sessions || []).map(s => s.id),
    ...(state.notes || []).map(n => n.id),
    ...(state.plants || []).map(p => p.id),
    ...(state.achievements || []).map(a => a.id),
  ];

  const duplicateIds = allIds.filter((id, index) => allIds.indexOf(id) !== index);
  if (duplicateIds.length > 0) {
    warnings.push(`Found duplicate IDs: ${[...new Set(duplicateIds)].join(', ')}`);
  }

  return warnings;
}

/**
 * Applies repairs to the app state
 */
export function applyDataRepairs(state: AppState, repairs: Partial<AppState>): AppState {
  return {
    ...state,
    ...repairs,
  };
}

/**
 * Sanitizes user input to prevent XSS and data corruption
 */
export function sanitizeInput(input: string, maxLength: number = 1000): string {
  if (typeof input !== 'string') return '';
  
  return input
    .trim()
    .slice(0, maxLength)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/javascript:/gi, '') // Remove javascript: protocols
    .replace(/on\w+\s*=/gi, ''); // Remove event handlers
}

/**
 * Validates that dates are reasonable (not in far future or past)
 */
export function isValidDate(date: Date): boolean {
  if (!(date instanceof Date) || isNaN(date.getTime())) return false;
  
  const now = new Date();
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const oneYearFromNow = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
  
  return date >= oneYearAgo && date <= oneYearFromNow;
}

/**
 * Deep clones an object safely
 */
export function safeDeepClone<T>(obj: T): T {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (error) {
    console.error('Failed to clone object:', error);
    return obj;
  }
}