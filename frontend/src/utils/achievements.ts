import { AppState, Achievement, User, Task } from '../types';
import { generateId } from './localStorage';

// Achievement definitions
export const ACHIEVEMENT_DEFINITIONS = {
  FIRST_TASK: {
    id: 'first_task',
    title: 'Getting Started',
    description: 'Added your first task!',
    emoji: '🎯',
    xp: 10,
    condition: (state: AppState) => state.tasks.length >= 1
  },
  FIRST_COMPLETION: {
    id: 'first_completion',
    title: 'Task Master',
    description: 'Completed your first task!',
    emoji: '✅',
    xp: 15,
    condition: (state: AppState) => state.tasks.some(task => task.done)
  },
  FIRST_DAY: {
    id: 'first_day',
    title: 'Day One',
    description: 'Completed your first full day!',
    emoji: '🌅',
    xp: 25,
    condition: (state: AppState) => state.currentDay?.completed === true
  },
  FIVE_TASKS: {
    id: 'five_tasks',
    title: 'Productive',
    description: 'Completed 5 tasks in total!',
    emoji: '🚀',
    xp: 30,
    condition: (state: AppState) => state.tasks.filter(task => task.done).length >= 5
  },
  FIRST_FOCUS: {
    id: 'first_focus',
    title: 'Focus Master',
    description: 'Completed your first focus session!',
    emoji: '🎯',
    xp: 20,
    condition: (state: AppState) => state.sessions.some(session => session.end !== undefined)
  },
  STREAK_3: {
    id: 'streak_3',
    title: 'On Fire',
    description: '3 days in a row!',
    emoji: '🔥',
    xp: 40,
    condition: (state: AppState) => (state.user?.streak || 0) >= 3
  },
  STREAK_7: {
    id: 'streak_7',
    title: 'Week Warrior',
    description: '7 days in a row!',
    emoji: '⚡',
    xp: 75,
    condition: (state: AppState) => (state.user?.streak || 0) >= 7
  },
  LEVEL_5: {
    id: 'level_5',
    title: 'Rising Star',
    description: 'Reached Level 5!',
    emoji: '⭐',
    xp: 50,
    condition: (state: AppState) => (state.user?.level || 0) >= 5
  },
  LEVEL_10: {
    id: 'level_10',
    title: 'Elite Focus',
    description: 'Reached Level 10!',
    emoji: '💎',
    xp: 100,
    condition: (state: AppState) => (state.user?.level || 0) >= 10
  },
  NOTE_TAKER: {
    id: 'note_taker',
    title: 'Note Taker',
    description: 'Added 10 notes!',
    emoji: '📝',
    xp: 35,
    condition: (state: AppState) => state.notes.length >= 10
  },
  PLANT_COLLECTOR: {
    id: 'plant_collector',
    title: 'Plant Collector',
    description: 'Grew 5 plants in your garden!',
    emoji: '🌿',
    xp: 45,
    condition: (state: AppState) => state.plants.length >= 5
  },
  RARE_PLANT: {
    id: 'rare_plant',
    title: 'Lucky Gardener',
    description: 'Found a rare plant!',
    emoji: '🦄',
    xp: 60,
    condition: (state: AppState) => state.plants.some(plant => plant.rarity === 'rare')
  },
  LEGENDARY_PLANT: {
    id: 'legendary_plant',
    title: 'Garden Legend',
    description: 'Found a legendary plant!',
    emoji: '👑',
    xp: 100,
    condition: (state: AppState) => state.plants.some(plant => plant.rarity === 'legendary')
  },
  EARLY_BIRD: {
    id: 'early_bird',
    title: 'Early Bird',
    description: 'Completed a task before 9 AM!',
    emoji: '🐦',
    xp: 25,
    condition: (state: AppState) => {
      return state.tasks.some(task => {
        if (!task.completedAt) return false;
        const completedHour = new Date(task.completedAt).getHours();
        return completedHour < 9;
      });
    }
  },
  NIGHT_OWL: {
    id: 'night_owl',
    title: 'Night Owl',
    description: 'Completed a task after 9 PM!',
    emoji: '🦉',
    xp: 25,
    condition: (state: AppState) => {
      return state.tasks.some(task => {
        if (!task.completedAt) return false;
        const completedHour = new Date(task.completedAt).getHours();
        return completedHour >= 21;
      });
    }
  },
  SPEED_DEMON: {
    id: 'speed_demon',
    title: 'Speed Demon',
    description: 'Completed 3 tasks in one hour!',
    emoji: '💨',
    xp: 50,
    condition: (state: AppState) => {
      const completedTasks = state.tasks
        .filter(task => task.completedAt)
        .sort((a, b) => new Date(a.completedAt!).getTime() - new Date(b.completedAt!).getTime());
      
      for (let i = 0; i <= completedTasks.length - 3; i++) {
        const task1Time = new Date(completedTasks[i].completedAt!).getTime();
        const task3Time = new Date(completedTasks[i + 2].completedAt!).getTime();
        if (task3Time - task1Time <= 60 * 60 * 1000) { // 1 hour in milliseconds
          return true;
        }
      }
      return false;
    }
  }
};

export function checkForNewAchievements(
  currentState: AppState,
  existingAchievements: Achievement[]
): Achievement[] {
  if (!currentState.user) return [];

  const existingAchievementIds = new Set(existingAchievements.map(a => a.type));
  const newAchievements: Achievement[] = [];

  Object.values(ACHIEVEMENT_DEFINITIONS).forEach(definition => {
    if (!existingAchievementIds.has(definition.id) && definition.condition(currentState)) {
      const achievement: Achievement = {
        id: generateId('achievement'),
        userId: currentState.user!.id,
        type: definition.id,
        title: definition.title,
        description: definition.description,
        unlockedAt: new Date(),
        xp: definition.xp
      };
      newAchievements.push(achievement);
    }
  });

  return newAchievements;
}

export function getAchievementEmoji(achievementType: string): string {
  const definition = Object.values(ACHIEVEMENT_DEFINITIONS).find(def => def.id === achievementType);
  return definition?.emoji || '🏆';
}

export function calculateAchievementProgress(state: AppState): {
  [key: string]: {
    current: number;
    target: number;
    percentage: number;
  };
} {
  const progress: any = {};

  // Tasks completed
  const completedTasks = state.tasks.filter(task => task.done).length;
  progress.tasks = {
    current: completedTasks,
    target: 10,
    percentage: Math.min((completedTasks / 10) * 100, 100)
  };

  // Current streak
  const streak = state.user?.streak || 0;
  progress.streak = {
    current: streak,
    target: 7,
    percentage: Math.min((streak / 7) * 100, 100)
  };

  // Notes written
  const notesCount = state.notes.length;
  progress.notes = {
    current: notesCount,
    target: 10,
    percentage: Math.min((notesCount / 10) * 100, 100)
  };

  // Plants grown
  const plantsCount = state.plants.length;
  progress.plants = {
    current: plantsCount,
    target: 5,
    percentage: Math.min((plantsCount / 5) * 100, 100)
  };

  return progress;
}