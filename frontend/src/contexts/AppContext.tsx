import React, { createContext, useContext, useReducer, useState, useEffect, useCallback, useMemo } from 'react';
import { AppState, User, Day, Task, Session, Note, Mood, Plant, Achievement, Settings, TimerState, Notification } from '../types';
import { 
  saveAppState, 
  loadAppState, 
  generateId, 
  getTodayDateString,
  createTodayDay,
  createGuestUser,
  getRandomPlantSpecies,
  shouldSpawnPlant,
  PLANT_SPECIES 
} from '../utils/localStorage';
import { createCleanState } from '../utils/initialState';
import { calculateLevel, getLevelRewards } from '../utils/levelSystem';
import { getMoodValue } from '../utils/analytics';
import { checkForNewAchievements } from '../utils/achievements';
import { validateAndRepairAppState, applyDataRepairs, sanitizeInput } from '../utils/dataIntegrity';

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  timerState: TimerState;
  setTimerState: React.Dispatch<React.SetStateAction<TimerState>>;
  // Helper functions for better data integrity
  isDataValid: () => boolean;
  refreshCurrentDay: () => void;
}

type AppAction =
  | { type: 'LOAD_STATE'; state: AppState }
  | { type: 'ADD_TASK'; task: Task }
  | { type: 'COMPLETE_TASK'; taskId: string }
  | { type: 'DELETE_TASK'; taskId: string }
  | { type: 'START_SESSION'; taskId: string; goal?: string }
  | { type: 'END_SESSION'; sessionId: string; duration: number }
  | { type: 'ADD_NOTE'; note: Note }
  | { type: 'UPDATE_NOTE'; noteId: string; text: string; tags: string[] }
  | { type: 'DELETE_NOTE'; noteId: string }
  | { type: 'SET_MOOD'; mood: Mood }
  | { type: 'COMPLETE_DAY' }
  | { type: 'ADD_XP'; amount: number }
  | { type: 'UPDATE_STREAK'; increment: boolean }
  | { type: 'UPDATE_SETTINGS'; key: string; value: any }
  | { type: 'ADD_ACHIEVEMENT'; achievement: Achievement }
  | { type: 'CLEAR_LEVEL_UP_TRIGGER' }
  | { type: 'CLEAR_NEW_ACHIEVEMENTS' }
  | { type: 'CLEAR_COMPLETED_TASK' }
  | { type: 'ADD_NOTIFICATION'; notification: Notification }
  | { type: 'MARK_NOTIFICATION_READ'; notificationId: string }
  | { type: 'DELETE_NOTIFICATION'; notificationId: string }
  | { type: 'MARK_ALL_NOTIFICATIONS_READ' }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'SET_CURRENT_DAY'; day: Day }
  | { type: 'VALIDATE_DATA' };

const AppContext = createContext<AppContextType | null>(null);

// Use the enhanced data validation from utils
function validateAppState(state: AppState): boolean {
  const validation = validateAndRepairAppState(state);
  return validation.isValid && validation.errors.length === 0;
}

// Enhanced reducer with better error handling and data integrity
function appReducer(state: AppState, action: AppAction): AppState {
  try {
    let newState: AppState;
    
    switch (action.type) {
      case 'VALIDATE_DATA': {
        const validation = validateAndRepairAppState(state);
        
        if (!validation.isValid) {
          console.warn('Critical state validation failed, using clean state');
          return createCleanState();
        }
        
        if (validation.warnings.length > 0) {
          console.warn('State validation warnings:', validation.warnings);
        }
        
        if (validation.repairs && Object.keys(validation.repairs).length > 0) {
          console.info('Applying data repairs:', validation.repairs);
          return applyDataRepairs(state, validation.repairs);
        }
        
        return state;
      }

      case 'LOAD_STATE': {
        // Validate loaded state before using
        if (!validateAppState(action.state)) {
          console.warn('Invalid loaded state, using clean state');
          return createCleanState();
        }
        return action.state;
      }

      case 'ADD_TASK': {
        // Validate and sanitize task before adding
        if (!action.task || !action.task.id || !action.task.title.trim()) {
          console.error('Invalid task data');
          return state;
        }

        // Sanitize task title
        const sanitizedTitle = sanitizeInput(action.task.title, 200);
        if (!sanitizedTitle) {
          console.error('Task title is empty after sanitization');
          return state;
        }

        action.task.title = sanitizedTitle;

        newState = { ...state, tasks: [...state.tasks, action.task] };
        
        // Add task creation notification
        const taskCreatedNotification: Notification = {
          id: generateId('notification'),
          type: 'task',
          title: 'Task Added!',
          message: `"${action.task.title}" was added to your tasks and earned you 5 XP`,
          timestamp: new Date(),
          read: false,
          data: { taskId: action.task.id, xp: 5 }
        };
        
        const notifications = state.notifications || [];
        newState.notifications = [taskCreatedNotification, ...notifications].slice(0, 50);
        
        // Check for new achievements
        const newAchievementsForTask = checkForNewAchievements(newState, state.achievements);
        if (newAchievementsForTask.length > 0) {
          newState = { 
            ...newState, 
            achievements: [...newState.achievements, ...newAchievementsForTask],
            newAchievements: newAchievementsForTask
          };
        }
        
        saveAppState(newState);
        return newState;
      }

      case 'COMPLETE_TASK': {
        const completedTask = state.tasks.find(task => task.id === action.taskId);
        
        // Validate task exists and isn't already completed
        if (!completedTask) {
          console.error('Task not found for completion');
          return state;
        }
        
        if (completedTask.done) {
          console.warn('Task already completed');
          return state;
        }

        const updatedTasks = state.tasks.map(task =>
          task.id === action.taskId
            ? { ...task, done: true, completedAt: new Date() }
            : task
        );
        
        newState = { 
          ...state, 
          tasks: updatedTasks,
          lastCompletedTask: completedTask
        };
        
        // Add task completion notification
        const taskNotification: Notification = {
          id: generateId('notification'),
          type: 'task',
          title: 'Task Completed!',
          message: `You completed "${completedTask.title}" and earned 15 XP`,
          timestamp: new Date(),
          read: false,
          data: { taskId: completedTask.id, xp: 15 }
        };
        
        const notifications = state.notifications || [];
        newState.notifications = [taskNotification, ...notifications].slice(0, 50);
        
        // Check for new achievements
        const newAchievementsForCompletion = checkForNewAchievements(newState, state.achievements);
        if (newAchievementsForCompletion.length > 0) {
          newState = { 
            ...newState, 
            achievements: [...newState.achievements, ...newAchievementsForCompletion],
            newAchievements: newAchievementsForCompletion
          };
        }
        
        saveAppState(newState);
        return newState;
      }

      case 'DELETE_TASK': {
        const taskExists = state.tasks.some(task => task.id === action.taskId);
        if (!taskExists) {
          console.warn('Cannot delete non-existent task');
          return state;
        }

        const filteredTasks = state.tasks.filter(task => task.id !== action.taskId);
        const newState = { ...state, tasks: filteredTasks };
        saveAppState(newState);
        return newState;
      }

      case 'START_SESSION': {
        // Validate task exists
        const taskExists = state.tasks.some(task => task.id === action.taskId);
        if (!taskExists) {
          console.error('Cannot start session for non-existent task');
          return state;
        }

        // Check for existing active session for this task
        const existingActiveSession = state.sessions.find(s => 
          s.taskId === action.taskId && !s.end
        );

        if (existingActiveSession) {
          console.info(`Active session already exists for task ${action.taskId}`);
          return state; // Don't create duplicate session
        }

        const session: Session = {
          id: generateId('session'),
          taskId: action.taskId,
          start: new Date(),
          goal: action.goal,
        };
        
        const newState = { ...state, sessions: [...state.sessions, session] };
        saveAppState(newState);
        return newState;
      }

      case 'END_SESSION': {
        // Defensive programming - check if session exists before trying to end it
        const sessionExists = state.sessions.some(session => session.id === action.sessionId);
        if (!sessionExists) {
          // Log as info instead of warning since this can happen during normal operation
          console.info(`Session ${action.sessionId} not found or already ended`);
          return state;
        }

        // Check if session is already ended
        const existingSession = state.sessions.find(session => session.id === action.sessionId);
        if (existingSession?.end) {
          console.info(`Session ${action.sessionId} already ended`);
          return state;
        }

        const updatedSessions = state.sessions.map(session =>
          session.id === action.sessionId && !session.end
            ? { ...session, end: new Date(), duration: Math.max(0, action.duration) }
            : session
        );
        
        const newState = { ...state, sessions: updatedSessions };
        saveAppState(newState);
        return newState;
      }

      case 'ADD_NOTE': {
        if (!action.note || !action.note.id || !action.note.text.trim()) {
          console.error('Invalid note data');
          return state;
        }

        const newState = { ...state, notes: [...state.notes, action.note] };
        saveAppState(newState);
        return newState;
      }

      case 'UPDATE_NOTE': {
        const noteExists = state.notes.some(note => note.id === action.noteId);
        if (!noteExists) {
          console.warn('Cannot update non-existent note');
          return state;
        }

        const updatedNotes = state.notes.map(note =>
          note.id === action.noteId
            ? { ...note, text: action.text, tags: action.tags }
            : note
        );
        const newState = { ...state, notes: updatedNotes };
        saveAppState(newState);
        return newState;
      }

      case 'DELETE_NOTE': {
        const noteExists = state.notes.some(note => note.id === action.noteId);
        if (!noteExists) {
          console.warn('Cannot delete non-existent note');
          return state;
        }

        const filteredNotes = state.notes.filter(note => note.id !== action.noteId);
        const newState = { ...state, notes: filteredNotes };
        saveAppState(newState);
        return newState;
      }

      case 'SET_MOOD': {
        if (!action.mood || !action.mood.emoji || !action.mood.word) {
          console.error('Invalid mood data');
          return state;
        }

        const moodWithValue = { 
          ...action.mood, 
          value: getMoodValue(action.mood.emoji) 
        };
        const newMoodHistory = state.moodHistory ? [...state.moodHistory, moodWithValue] : [moodWithValue];
        const newState = { 
          ...state, 
          mood: moodWithValue,
          moodHistory: newMoodHistory
        };
        saveAppState(newState);
        return newState;
      }

      case 'COMPLETE_DAY': {
        if (!state.currentDay || !state.user) {
          console.error('Cannot complete day without current day or user');
          return state;
        }

        if (state.currentDay.completed) {
          console.warn('Day already completed');
          return state;
        }

        const completedDay = { ...state.currentDay, completed: true, completedAt: new Date() };
        
        // Spawn a new plant with level bonuses
        const levelRewards = getLevelRewards(state.user.level);
        const shouldSpawn = shouldSpawnPlant(true, state.user.streak);
        let newPlants = state.plants;
        
        if (shouldSpawn) {
          const species = getRandomPlantSpecies(levelRewards);
          const plant: Plant = {
            id: generateId('plant'),
            userId: state.user.id,
            dayId: completedDay.id,
            species: species.name,
            rarity: species.rarity,
            stage: 1,
            name: species.name,
            description: species.description,
            collectedAt: new Date(),
          };
          newPlants = [...state.plants, plant];
        }

        const newState = {
          ...state,
          currentDay: completedDay,
          plants: newPlants,
        };
        
        saveAppState(newState);
        return newState;
      }

      case 'ADD_XP': {
        if (!state.user) {
          console.error('Cannot add XP without user');
          return state;
        }

        if (typeof action.amount !== 'number' || action.amount < 0) {
          console.error('Invalid XP amount');
          return state;
        }

        const oldLevel = state.user.level;
        const levelRewards = getLevelRewards(oldLevel);
        
        // Apply level bonuses to XP gain
        const bonusMultiplier = 1 + (levelRewards.xpBonus / 100);
        const adjustedXP = Math.round(action.amount * bonusMultiplier);
        
        const newXp = Math.max(0, state.user.xp + adjustedXP);
        const newLevel = calculateLevel(newXp);
        
        const updatedUser = {
          ...state.user,
          xp: newXp,
          level: Math.max(1, newLevel),
        };

        const newState = { ...state, user: updatedUser };
        
        // Trigger level up notification if level increased
        if (newLevel > oldLevel) {
          newState.levelUpTriggered = { newLevel, totalXP: newXp };
          
          // Add level up notification
          const levelNotification: Notification = {
            id: generateId('notification'),
            type: 'level',
            title: 'Level Up!',
            message: `Welcome to Level ${newLevel}! Your garden is growing beautifully.`,
            timestamp: new Date(),
            read: false,
            data: { newLevel, totalXP: newXp }
          };
          
          const notifications = state.notifications || [];
          newState.notifications = [levelNotification, ...notifications].slice(0, 50);
        }
        
        saveAppState(newState);
        return newState;
      }

      case 'UPDATE_STREAK': {
        if (!state.user) {
          console.error('Cannot update streak without user');
          return state;
        }

        const newStreak = action.increment ? state.user.streak + 1 : 0;
        const updatedUser = { ...state.user, streak: Math.max(0, newStreak) };

        const newState = { ...state, user: updatedUser };
        saveAppState(newState);
        return newState;
      }

      case 'UPDATE_SETTINGS': {
        if (!action.key || action.value === undefined) {
          console.error('Invalid settings update');
          return state;
        }

        const updatedSettings = { ...state.settings, [action.key]: action.value };
        const newState = { ...state, settings: updatedSettings };
        saveAppState(newState);
        return newState;
      }

      case 'ADD_ACHIEVEMENT': {
        if (!action.achievement || !action.achievement.id) {
          console.error('Invalid achievement data');
          return state;
        }

        // Prevent duplicate achievements
        const achievementExists = state.achievements.some(ach => ach.id === action.achievement.id);
        if (achievementExists) {
          console.warn('Achievement already exists');
          return state;
        }

        const newState = { ...state, achievements: [...state.achievements, action.achievement] };
        
        // Add achievement notification
        const achievementNotification: Notification = {
          id: generateId('notification'),
          type: 'achievement',
          title: 'Achievement Unlocked!',
          message: `${action.achievement.title}: ${action.achievement.description}`,
          timestamp: new Date(),
          read: false,
          data: { 
            achievementId: action.achievement.id, 
            xp: action.achievement.xp,
            type: action.achievement.type
          }
        };
        
        const notifications = state.notifications || [];
        newState.notifications = [achievementNotification, ...notifications].slice(0, 50);
        
        saveAppState(newState);
        return newState;
      }

      case 'CLEAR_LEVEL_UP_TRIGGER': {
        const { levelUpTriggered, ...stateWithoutTrigger } = state;
        return stateWithoutTrigger;
      }

      case 'CLEAR_NEW_ACHIEVEMENTS': {
        const { newAchievements, ...stateWithoutNewAchievements } = state;
        return stateWithoutNewAchievements;
      }

      case 'CLEAR_COMPLETED_TASK': {
        const { lastCompletedTask, ...stateWithoutCompletedTask } = state;
        return stateWithoutCompletedTask;
      }

      case 'ADD_NOTIFICATION': {
        if (!action.notification || !action.notification.id) {
          console.error('Invalid notification data');
          return state;
        }

        const notifications = state.notifications || [];
        const newState = { 
          ...state, 
          notifications: [action.notification, ...notifications].slice(0, 50)
        };
        saveAppState(newState);
        return newState;
      }

      case 'MARK_NOTIFICATION_READ': {
        const notifications = state.notifications || [];
        const notificationExists = notifications.some(n => n.id === action.notificationId);
        
        if (!notificationExists) {
          console.warn('Cannot mark non-existent notification as read');
          return state;
        }

        const updatedNotifications = notifications.map(notification =>
          notification.id === action.notificationId 
            ? { ...notification, read: true }
            : notification
        );
        const newState = { ...state, notifications: updatedNotifications };
        saveAppState(newState);
        return newState;
      }

      case 'DELETE_NOTIFICATION': {
        const notifications = state.notifications || [];
        const notificationExists = notifications.some(n => n.id === action.notificationId);
        
        if (!notificationExists) {
          console.warn('Cannot delete non-existent notification');
          return state;
        }

        const filteredNotifications = notifications.filter(notification => 
          notification.id !== action.notificationId
        );
        const newState = { ...state, notifications: filteredNotifications };
        saveAppState(newState);
        return newState;
      }

      case 'MARK_ALL_NOTIFICATIONS_READ': {
        const notifications = state.notifications || [];
        const updatedNotifications = notifications.map(notification => ({
          ...notification,
          read: true
        }));
        const newState = { ...state, notifications: updatedNotifications };
        saveAppState(newState);
        return newState;
      }

      case 'COMPLETE_ONBOARDING': {
        // Prevent multiple onboarding completions
        if (state.onboardingCompleted) {
          console.warn('Onboarding already completed');
          return state;
        }

        let updatedState = { ...state, onboardingCompleted: true };
        
        if (!state.user) {
          const newUser = {
            id: generateId('user'),
            isGuest: true,
            createdAt: new Date(),
            xp: 0,
            streak: 0,
            level: 1,
          };
          
          const newCurrentDay = createTodayDay(newUser.id);
          
          // Update settings with the new user ID
          const updatedSettings = {
            ...state.settings,
            id: generateId('settings'),
            userId: newUser.id,
          };
          
          updatedState = {
            ...updatedState,
            user: newUser,
            currentDay: newCurrentDay,
            settings: updatedSettings,
          };
        }
        
        saveAppState(updatedState);
        return updatedState;
      }

      case 'SET_CURRENT_DAY': {
        if (!action.day || !action.day.id) {
          console.error('Invalid day data');
          return state;
        }

        const newState = { ...state, currentDay: action.day };
        saveAppState(newState);
        return newState;
      }

      default:
        return state;
    }
  } catch (error) {
    console.error('Reducer error:', error);
    // Return current state on any error to prevent crashes
    return state;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Enhanced initial state with validation
  const initialState: AppState = useMemo(() => ({
    user: null,
    currentDay: null,
    tasks: [],
    sessions: [],
    notes: [],
    mood: null,
    moodHistory: [],
    plants: [],
    achievements: [],
    notifications: [],
    settings: {
      id: 'temp-settings',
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
    },
    onboardingCompleted: false,
  }), []);
  
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [timerState, setTimerState] = useState<TimerState>({
    status: 'idle',
    currentTask: null,
    timeRemaining: 25 * 60,
    goal: '',
    session: null,
  });

  // Data validation helper
  const isDataValid = useCallback(() => validateAppState(state), [state]);

  // Current day refresh helper
  const refreshCurrentDay = useCallback(() => {
    if (!state.user) return;
    
    const todayDateString = getTodayDateString();
    const needsNewDay = !state.currentDay || state.currentDay.date !== todayDateString;
    
    if (needsNewDay) {
      const newCurrentDay = createTodayDay(state.user.id);
      dispatch({ 
        type: 'SET_CURRENT_DAY',
        day: newCurrentDay
      });
    }
  }, [state.user, state.currentDay]);

  // Load state on mount with error handling
  useEffect(() => {
    try {
      const savedState = loadAppState();
      if (savedState && validateAppState(savedState)) {
        dispatch({ type: 'LOAD_STATE', state: savedState });
      } else if (savedState) {
        console.warn('Invalid saved state detected, using clean state');
        // Attempt to migrate or use clean state
        const cleanState = createCleanState();
        dispatch({ type: 'LOAD_STATE', state: cleanState });
      }
    } catch (error) {
      console.error('Error loading saved state:', error);
    }
  }, []);

  // Ensure currentDay exists and is for today's date
  useEffect(() => {
    if (!state.user) return;

    const todayDateString = getTodayDateString();
    const needsNewDay = !state.currentDay || state.currentDay.date !== todayDateString;
    
    if (needsNewDay) {
      const newCurrentDay = createTodayDay(state.user.id);
      dispatch({ 
        type: 'SET_CURRENT_DAY',
        day: newCurrentDay
      });
    }
  }, [state.user, state.currentDay]);

  // Update timer based on settings with validation
  useEffect(() => {
    if (timerState.status === 'idle' && state.settings.pomodoroMinutes) {
      const minutes = Math.max(1, Math.min(120, state.settings.pomodoroMinutes)); // Clamp between 1-120 minutes
      setTimerState(prev => ({
        ...prev,
        timeRemaining: minutes * 60,
      }));
    }
  }, [state.settings.pomodoroMinutes, timerState.status]);

  // Data integrity check every minute
  useEffect(() => {
    const intervalId = setInterval(() => {
      dispatch({ type: 'VALIDATE_DATA' });
    }, 60000); // Check every minute

    return () => clearInterval(intervalId);
  }, []);

  const contextValue = useMemo(() => ({
    state,
    dispatch,
    timerState,
    setTimerState,
    isDataValid,
    refreshCurrentDay,
  }), [state, timerState, isDataValid, refreshCurrentDay]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}