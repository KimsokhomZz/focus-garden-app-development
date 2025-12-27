import { AppState, User, Day, Task, Session, Note, Mood, Plant, Achievement, Settings } from '../types';

const STORAGE_KEY = 'focus-garden-data';

// Default settings - default to light mode
const DEFAULT_SETTINGS: Settings = {
  id: 'default-settings',
  userId: '',
  pomodoroMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  dailyTaskLimit: 5,
  soundEnabled: true,
  notificationsEnabled: false,
  darkMode: false, // Default to light mode
  reducedMotion: typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  highContrast: typeof window !== 'undefined' ? window.matchMedia('(prefers-contrast: high)').matches : false,
  largeText: false,
};

// Plant species data
export const PLANT_SPECIES = [
  { name: 'Sunny Sprout', description: 'A cheerful little sprout that loves morning tasks', rarity: 'common' as const },
  { name: 'Focus Fern', description: 'Thrives on deep work sessions', rarity: 'common' as const },
  { name: 'Productivity Pine', description: 'Grows stronger with each completed day', rarity: 'uncommon' as const },
  { name: 'Mindful Moss', description: 'Appears when you consistently track your mood', rarity: 'uncommon' as const },
  { name: 'Crystal Cactus', description: 'A rare gem that sparkles with dedication', rarity: 'rare' as const },
  { name: 'Golden Bamboo', description: 'Only grows for the most focused minds', rarity: 'rare' as const },
  { name: 'Rainbow Rose', description: 'Legendary beauty for streak masters', rarity: 'legendary' as const },
  { name: 'Cosmic Crown', description: 'The ultimate achievement plant', rarity: 'legendary' as const },
];

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save app state:', error);
  }
}

export function loadAppState(): AppState | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;
    
    const state = JSON.parse(data);
    
    // Convert date strings back to Date objects
    if (state.user?.createdAt) {
      state.user.createdAt = new Date(state.user.createdAt);
    }
    
    // Handle currentDay date conversion
    if (state.currentDay?.completedAt) {
      state.currentDay.completedAt = new Date(state.currentDay.completedAt);
    }
    
    state.tasks = state.tasks?.map((task: any) => ({
      ...task,
      createdAt: new Date(task.createdAt),
      completedAt: task.completedAt ? new Date(task.completedAt) : undefined,
    })) || [];
    
    state.sessions = state.sessions?.map((session: any) => ({
      ...session,
      start: new Date(session.start),
      end: session.end ? new Date(session.end) : undefined,
    })) || [];
    
    state.notes = state.notes?.map((note: any) => ({
      ...note,
      createdAt: new Date(note.createdAt),
    })) || [];
    
    if (state.mood?.time) {
      state.mood.time = new Date(state.mood.time);
    }
    
    // Handle mood history
    state.moodHistory = state.moodHistory?.map((mood: any) => ({
      ...mood,
      time: new Date(mood.time),
    })) || [];
    
    state.plants = state.plants?.map((plant: any) => ({
      ...plant,
      collectedAt: new Date(plant.collectedAt),
    })) || [];
    
    state.achievements = state.achievements?.map((achievement: any) => ({
      ...achievement,
      unlockedAt: new Date(achievement.unlockedAt),
    })) || [];
    
    // Handle notifications timestamp conversion
    state.notifications = state.notifications?.map((notification: any) => ({
      ...notification,
      timestamp: new Date(notification.timestamp),
    })) || [];
    
    return state;
  } catch (error) {
    console.error('Failed to load app state:', error);
    return null;
  }
}

export function createGuestUser(): User {
  return {
    id: `guest-${Date.now()}`,
    isGuest: true,
    createdAt: new Date(),
    xp: 0,
    streak: 0,
    level: 1,
  };
}

export function createTodayDay(userId: string): Day {
  return {
    id: `day-${Date.now()}`,
    userId,
    date: new Date().toISOString().split('T')[0],
    completed: false,
  };
}

export function initializeAppState(): AppState {
  const user = createGuestUser();
  const settings = { ...DEFAULT_SETTINGS, userId: user.id };
  
  return {
    user,
    currentDay: createTodayDay(user.id),
    tasks: [],
    sessions: [],
    notes: [],
    mood: null,
    moodHistory: [],
    plants: [],
    achievements: [],
    settings,
  };
}

export function generateId(prefix: string = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

// Note: Level calculation is now handled in levelSystem.ts
// These are kept for backward compatibility
export function calculateLevel(xp: number): number {
  // Import from levelSystem to maintain consistency
  const { calculateLevel: newCalculateLevel } = require('./levelSystem');
  return newCalculateLevel(xp);
}

export function getXpForNextLevel(currentXp: number): number {
  const { getXPForNextLevel } = require('./levelSystem');
  return getXPForNextLevel(currentXp);
}

export function shouldSpawnPlant(dayCompleted: boolean, streak: number): boolean {
  if (!dayCompleted) return false;
  
  // Always spawn a plant when completing a day
  return true;
}

export function getRandomPlantSpecies(levelRewards?: { rarePlantChance: number; legendaryPlantChance: number }): typeof PLANT_SPECIES[0] {
  const baseRarityWeights = {
    common: 60,
    uncommon: 25,
    rare: 12,
    legendary: 3,
  };
  
  // Apply level bonuses if provided
  let rarityWeights = { ...baseRarityWeights };
  if (levelRewards) {
    rarityWeights.rare += levelRewards.rarePlantChance;
    rarityWeights.legendary += levelRewards.legendaryPlantChance;
    
    // Reduce common/uncommon to maintain balance
    const totalBonus = levelRewards.rarePlantChance + levelRewards.legendaryPlantChance;
    rarityWeights.common = Math.max(20, rarityWeights.common - totalBonus * 0.6);
    rarityWeights.uncommon = Math.max(10, rarityWeights.uncommon - totalBonus * 0.4);
  }
  
  const totalWeight = Object.values(rarityWeights).reduce((sum, weight) => sum + weight, 0);
  const random = Math.random() * totalWeight;
  
  let currentWeight = 0;
  for (const [rarity, weight] of Object.entries(rarityWeights)) {
    currentWeight += weight;
    if (random <= currentWeight) {
      const speciesOfRarity = PLANT_SPECIES.filter(species => species.rarity === rarity);
      return speciesOfRarity[Math.floor(Math.random() * speciesOfRarity.length)];
    }
  }
  
  // Fallback to common
  return PLANT_SPECIES[0];
}