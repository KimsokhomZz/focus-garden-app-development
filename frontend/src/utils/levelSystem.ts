export interface LevelInfo {
  level: number;
  title: string;
  subtitle: string;
  description: string;
  minXP: number;
  maxXP: number;
  benefits: string[];
  color: string;
  icon: string;
  badge?: string;
}

export const LEVEL_SYSTEM: LevelInfo[] = [
  {
    level: 1,
    title: "Seedling",
    subtitle: "New Gardener",
    description: "Welcome to Focus Garden! You're just starting your productivity journey.",
    minXP: 0,
    maxXP: 99,
    benefits: ["Basic task management", "Simple focus timer", "Daily mood tracking"],
    color: "from-emerald-500 to-green-600 dark:from-emerald-600 dark:to-green-700",
    icon: "🌱",
  },
  {
    level: 2,
    title: "Sprout",
    subtitle: "Growing Gardener",
    description: "You're developing good habits and consistency in your daily routine.",
    minXP: 100,
    maxXP: 249,
    benefits: ["Streak tracking", "Basic achievement system", "Plant collection starts"],
    color: "from-green-500 to-emerald-600 dark:from-green-600 dark:to-emerald-700",
    icon: "🌿",
  },
  {
    level: 3,
    title: "Bloom",
    subtitle: "Consistent Cultivator",
    description: "Your habits are taking root. You're showing real dedication to growth.",
    minXP: 250,
    maxXP: 499,
    benefits: ["Extended timer options", "Mood analytics", "Achievement bonuses +25%"],
    color: "from-emerald-500 to-teal-600 dark:from-emerald-600 dark:to-teal-700",
    icon: "🌸",
  },
  {
    level: 4,
    title: "Branch",
    subtitle: "Steady Grower",
    description: "You're branching out and exploring new ways to improve your productivity.",
    minXP: 500,
    maxXP: 999,
    benefits: ["Custom task categories", "Weekly insights", "Rare plant chances +10%"],
    color: "from-teal-500 to-cyan-600 dark:from-teal-600 dark:to-cyan-700",
    icon: "🌿",
  },
  {
    level: 5,
    title: "Grove",
    subtitle: "Flourishing Gardener",
    description: "Your productivity forest is growing strong with consistent daily habits.",
    minXP: 1000,
    maxXP: 1999,
    benefits: ["Advanced analytics", "Export features", "Achievement bonuses +50%"],
    color: "from-cyan-500 to-blue-600 dark:from-cyan-600 dark:to-blue-700",
    icon: "🌳",
  },
  {
    level: 6,
    title: "Garden",
    subtitle: "Master Cultivator",
    description: "You've created a beautiful garden of habits and consistent growth.",
    minXP: 2000,
    maxXP: 3999,
    benefits: ["Premium insights", "Monthly reports", "Legendary plant chances +15%"],
    color: "from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700",
    icon: "🏡",
  },
  {
    level: 7,
    title: "Orchard",
    subtitle: "Productivity Expert",
    description: "Your productivity orchard bears fruit daily through disciplined practice.",
    minXP: 4000,
    maxXP: 7999,
    benefits: ["Advanced customization", "Coaching insights", "XP bonuses +25%"],
    color: "from-indigo-500 to-purple-600 dark:from-indigo-600 dark:to-purple-700",
    icon: "🍃",
  },
  {
    level: 8,
    title: "Forest",
    subtitle: "Zen Master",
    description: "You've grown a vast forest of productivity, inspiring others around you.",
    minXP: 8000,
    maxXP: 15999,
    benefits: ["Mentorship features", "Community access", "All plant rarities unlocked"],
    color: "from-purple-500 to-pink-600 dark:from-purple-600 dark:to-pink-700",
    icon: "🌲",
  },
  {
    level: 9,
    title: "Eden",
    subtitle: "Productivity Sage",
    description: "You've achieved a perfect balance - a paradise of focused productivity.",
    minXP: 16000,
    maxXP: 31999,
    benefits: ["Elite status", "Beta features access", "Achievement bonuses +100%"],
    color: "from-pink-500 to-rose-600 dark:from-pink-600 dark:to-rose-700",
    icon: "🌺",
  },
  {
    level: 10,
    title: "Eternal Garden",
    subtitle: "Legendary Gardener",
    description: "You are the embodiment of focused productivity - a true inspiration to all.",
    minXP: 32000,
    maxXP: Infinity,
    benefits: ["Legendary status", "All features unlocked", "Infinite growth potential"],
    color: "from-yellow-500 via-orange-500 to-red-600 dark:from-yellow-600 dark:via-orange-600 dark:to-red-700",
    icon: "🌟",
    badge: "✨ LEGENDARY ✨"
  }
];

export function getLevelInfo(level: number): LevelInfo {
  return LEVEL_SYSTEM[Math.min(level - 1, LEVEL_SYSTEM.length - 1)] || LEVEL_SYSTEM[0];
}

export function getLevelInfoByXP(xp: number): LevelInfo {
  for (let i = LEVEL_SYSTEM.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_SYSTEM[i].minXP) {
      return LEVEL_SYSTEM[i];
    }
  }
  return LEVEL_SYSTEM[0];
}

export function calculateLevel(xp: number): number {
  for (let i = LEVEL_SYSTEM.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_SYSTEM[i].minXP) {
      return LEVEL_SYSTEM[i].level;
    }
  }
  return 1;
}

export function getXPForNextLevel(currentXP: number): number {
  const currentLevel = getLevelInfoByXP(currentXP);
  if (currentLevel.maxXP === Infinity) {
    return currentXP; // Already at max level
  }
  return currentLevel.maxXP + 1;
}

export function getProgressToNextLevel(currentXP: number): { 
  current: number; 
  needed: number; 
  percentage: number; 
  isMaxLevel: boolean;
} {
  const currentLevel = getLevelInfoByXP(currentXP);
  
  if (currentLevel.maxXP === Infinity) {
    return {
      current: currentXP - currentLevel.minXP,
      needed: 0,
      percentage: 100,
      isMaxLevel: true
    };
  }
  
  const current = currentXP - currentLevel.minXP;
  const needed = Math.max(0, (currentLevel.maxXP + 1) - currentXP);
  const total = (currentLevel.maxXP + 1) - currentLevel.minXP;
  const percentage = Math.min(100, Math.max(0, (current / total) * 100));
  
  return {
    current,
    needed,
    percentage,
    isMaxLevel: false
  };
}

export function getLevelRewards(level: number): {
  xpBonus: number;
  achievementBonus: number;
  rarePlantChance: number;
  legendaryPlantChance: number;
} {
  const levelInfo = getLevelInfo(level);
  
  let xpBonus = 0;
  let achievementBonus = 0;
  let rarePlantChance = 0;
  let legendaryPlantChance = 0;
  
  // Calculate bonuses based on level
  if (level >= 3) achievementBonus = 25;
  if (level >= 4) rarePlantChance = 10;
  if (level >= 5) achievementBonus = 50;
  if (level >= 6) legendaryPlantChance = 15;
  if (level >= 7) xpBonus = 25;
  if (level >= 8) {
    rarePlantChance = 25;
    legendaryPlantChance = 30;
  }
  if (level >= 9) achievementBonus = 100;
  if (level >= 10) {
    xpBonus = 50;
    achievementBonus = 150;
    rarePlantChance = 40;
    legendaryPlantChance = 50;
  }
  
  return {
    xpBonus,
    achievementBonus,
    rarePlantChance,
    legendaryPlantChance
  };
}