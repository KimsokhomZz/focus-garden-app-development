import { AppState, Mood, Task, Session } from '../types';

export interface MoodAnalytics {
  averageMood: number; // 1-5 scale
  moodDistribution: { [emoji: string]: number };
  moodTrends: { date: string; mood: number; emoji: string; word: string }[];
  streaks: {
    current: number;
    longest: number;
  };
  insights: string[];
}

export interface TaskAnalytics {
  completionRate: number;
  averageTasksPerDay: number;
  totalTasksCompleted: number;
  totalFocusTime: number; // in minutes
  averageSessionLength: number;
  productivityTrends: { date: string; tasksCompleted: number; focusTime: number }[];
  insights: string[];
}

export interface CorrelationAnalytics {
  moodVsProductivity: { mood: number; productivity: number; date: string }[];
  insights: string[];
  correlationScore: number; // -1 to 1
}

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  mood: MoodAnalytics | null;
  tasks: TaskAnalytics | null;
  correlation: CorrelationAnalytics | null;
  highlights: string[];
  recommendations: string[];
}

export interface MonthlyReport {
  month: string;
  year: number;
  mood: MoodAnalytics | null;
  tasks: TaskAnalytics | null;
  correlation: CorrelationAnalytics | null;
  weeklyBreakdown: (WeeklyReport | null)[];
  achievements: string[];
  insights: string[];
}

// Mood emoji to numeric value mapping (1-5 scale)
const moodEmojiValues: { [emoji: string]: number } = {
  '😊': 5, // Happy
  '😌': 4, // Calm
  '🤔': 3, // Thoughtful
  '🎯': 4, // Focused
  '🌱': 4, // Growing
  '🔥': 5, // Motivated
  '😤': 2, // Frustrated
  '😴': 2, // Tired
  '😰': 2, // Anxious
  '🤗': 4, // Content
  '😢': 1, // Sad
  '✨': 5, // Inspired
};

export function getMoodValue(emoji: string): number {
  return moodEmojiValues[emoji] || 3; // Default to neutral if unknown
}

export function analyzeMoods(moods: Mood[], dateRange: { start: Date; end: Date }): MoodAnalytics | null {
  const filteredMoods = moods.filter(mood => {
    const moodDate = new Date(mood.time);
    return moodDate >= dateRange.start && moodDate <= dateRange.end;
  });

  if (filteredMoods.length === 0) {
    return null; // Return null instead of default values when there's no data
  }

  // Calculate average mood
  const moodValues = filteredMoods.map(mood => getMoodValue(mood.emoji));
  const averageMood = moodValues.reduce((sum, val) => sum + val, 0) / moodValues.length;

  // Calculate mood distribution
  const moodDistribution: { [emoji: string]: number } = {};
  filteredMoods.forEach(mood => {
    moodDistribution[mood.emoji] = (moodDistribution[mood.emoji] || 0) + 1;
  });

  // Create mood trends
  const moodTrends = filteredMoods.map(mood => ({
    date: new Date(mood.time).toISOString().split('T')[0],
    mood: getMoodValue(mood.emoji),
    emoji: mood.emoji,
    word: mood.word
  })).sort((a, b) => a.date.localeCompare(b.date));

  // Calculate streaks (consecutive days with mood tracking)
  const uniqueDates = [...new Set(moodTrends.map(trend => trend.date))].sort();
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  for (let i = 0; i < uniqueDates.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const prevDate = new Date(uniqueDates[i - 1]);
      const currDate = new Date(uniqueDates[i]);
      const dayDiff = (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
      
      if (dayDiff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
  }
  
  longestStreak = Math.max(longestStreak, tempStreak);
  
  // Current streak (check if today or recent days have entries)
  const today = new Date().toISOString().split('T')[0];
  const recentDates = [...uniqueDates].reverse(); // Create copy to avoid mutating original
  currentStreak = 0;
  
  for (let i = 0; i < recentDates.length; i++) {
    const date = new Date(recentDates[i]);
    const daysDiff = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    // Check if this date is within expected consecutive range
    if (daysDiff === i) {
      currentStreak = i + 1;
    } else {
      break;
    }
  }

  // Generate insights
  const insights: string[] = [];
  
  if (averageMood >= 4.5) {
    insights.push("You've been feeling consistently positive! 🌟");
  } else if (averageMood >= 3.5) {
    insights.push("Your mood has been quite balanced overall 😌");
  } else if (averageMood < 3) {
    insights.push("You might be going through a challenging period 🤗");
  }

  if (currentStreak >= 7) {
    insights.push(`Amazing! You've tracked your mood for ${currentStreak} days straight! 🔥`);
  }

  const mostCommonMood = Object.entries(moodDistribution)
    .sort(([,a], [,b]) => b - a)[0];
  
  if (mostCommonMood) {
    insights.push(`Your most common mood this period: ${mostCommonMood[0]}`);
  }

  return {
    averageMood: Math.round(averageMood * 10) / 10,
    moodDistribution,
    moodTrends,
    streaks: { current: currentStreak, longest: longestStreak },
    insights
  };
}

export function analyzeTasks(tasks: Task[], sessions: Session[], dateRange: { start: Date; end: Date }): TaskAnalytics | null {
  const filteredTasks = tasks.filter(task => {
    if (!task.completedAt) return false;
    const completedDate = new Date(task.completedAt);
    return completedDate >= dateRange.start && completedDate <= dateRange.end;
  });

  const filteredSessions = sessions.filter(session => {
    if (!session.end) return false;
    const sessionDate = new Date(session.start);
    return sessionDate >= dateRange.start && sessionDate <= dateRange.end;
  });

  const totalTasks = tasks.filter(task => {
    const createdDate = new Date(task.createdAt);
    return createdDate >= dateRange.start && createdDate <= dateRange.end;
  }).length;

  // Return null if there's no task or session activity at all
  if (totalTasks === 0 && filteredTasks.length === 0 && filteredSessions.length === 0) {
    return null;
  }

  const completionRate = totalTasks > 0 ? (filteredTasks.length / totalTasks) * 100 : 0;
  
  const daysDiff = Math.max(1, Math.ceil((dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24)));
  const averageTasksPerDay = daysDiff > 0 ? filteredTasks.length / daysDiff : 0;

  const totalFocusTime = filteredSessions.reduce((total, session) => {
    return total + (session.duration || 0);
  }, 0);

  const averageSessionLength = filteredSessions.length > 0 ? totalFocusTime / filteredSessions.length : 0;

  // Create productivity trends
  const productivityByDate: { [date: string]: { tasksCompleted: number; focusTime: number } } = {};
  
  filteredTasks.forEach(task => {
    if (task.completedAt) {
      const date = new Date(task.completedAt).toISOString().split('T')[0];
      if (!productivityByDate[date]) {
        productivityByDate[date] = { tasksCompleted: 0, focusTime: 0 };
      }
      productivityByDate[date].tasksCompleted++;
    }
  });

  filteredSessions.forEach(session => {
    const date = new Date(session.start).toISOString().split('T')[0];
    if (!productivityByDate[date]) {
      productivityByDate[date] = { tasksCompleted: 0, focusTime: 0 };
    }
    productivityByDate[date].focusTime += session.duration || 0;
  });

  const productivityTrends = Object.entries(productivityByDate)
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Generate insights
  const insights: string[] = [];
  
  if (completionRate >= 80) {
    insights.push("Excellent task completion rate! You're crushing your goals! 🎯");
  } else if (completionRate >= 60) {
    insights.push("Good job on completing most of your tasks! 👍");
  } else if (completionRate < 40) {
    insights.push("Consider setting fewer, more achievable daily tasks 🎯");
  }

  if (totalFocusTime >= 300) { // 5+ hours
    insights.push(`Impressive! You've focused for ${Math.round(totalFocusTime / 60 * 10) / 10} hours this period! 🧠`);
  }

  if (averageSessionLength >= 45) {
    insights.push("You're great at maintaining long focus sessions! 🔥");
  } else if (averageSessionLength <= 15) {
    insights.push("Try gradually increasing your focus session length 📈");
  }

  return {
    completionRate: Math.round(completionRate * 10) / 10,
    averageTasksPerDay: Math.round(averageTasksPerDay * 10) / 10,
    totalTasksCompleted: filteredTasks.length,
    totalFocusTime: Math.round(totalFocusTime),
    averageSessionLength: Math.round(averageSessionLength * 10) / 10,
    productivityTrends,
    insights
  };
}

export function analyzeCorrelation(
  moodAnalytics: MoodAnalytics | null, 
  taskAnalytics: TaskAnalytics | null
): CorrelationAnalytics | null {
  // Return null if either mood or task analytics is null (no data)
  if (!moodAnalytics || !taskAnalytics) {
    return null;
  }
  const moodsByDate = new Map<string, number>();
  moodAnalytics.moodTrends.forEach(trend => {
    moodsByDate.set(trend.date, trend.mood);
  });

  const productivityByDate = new Map<string, number>();
  taskAnalytics.productivityTrends.forEach(trend => {
    // Normalize productivity (tasks + focus time in a weighted score)
    const productivity = trend.tasksCompleted * 2 + (trend.focusTime / 30); // 30 min = 1 point
    productivityByDate.set(trend.date, productivity);
  });

  const correlationData: { mood: number; productivity: number; date: string }[] = [];
  
  // Find common dates
  for (const [date, mood] of moodsByDate) {
    const productivity = productivityByDate.get(date);
    if (productivity !== undefined) {
      correlationData.push({ date, mood, productivity });
    }
  }

  // Calculate correlation coefficient
  let correlationScore = 0;
  if (correlationData.length >= 3) {
    const n = correlationData.length;
    const sumMood = correlationData.reduce((sum, item) => sum + item.mood, 0);
    const sumProd = correlationData.reduce((sum, item) => sum + item.productivity, 0);
    const sumMoodProd = correlationData.reduce((sum, item) => sum + item.mood * item.productivity, 0);
    const sumMoodSq = correlationData.reduce((sum, item) => sum + item.mood * item.mood, 0);
    const sumProdSq = correlationData.reduce((sum, item) => sum + item.productivity * item.productivity, 0);

    const numerator = n * sumMoodProd - sumMood * sumProd;
    const denominator = Math.sqrt((n * sumMoodSq - sumMood * sumMood) * (n * sumProdSq - sumProd * sumProd));
    
    if (denominator !== 0) {
      correlationScore = numerator / denominator;
    }
  }

  // Generate insights
  const insights: string[] = [];
  
  if (correlationScore > 0.6) {
    insights.push("Strong positive correlation: You're more productive when you feel good! 📈");
  } else if (correlationScore > 0.3) {
    insights.push("Moderate positive correlation: Your mood and productivity are linked 🔗");
  } else if (correlationScore < -0.3) {
    insights.push("Your productivity seems to be independent of your mood - great resilience! 💪");
  } else {
    insights.push("Your mood and productivity patterns are still developing 📊");
  }

  return {
    moodVsProductivity: correlationData,
    insights,
    correlationScore
  };
}

export function generateWeeklyReport(state: AppState, weekStart: Date): WeeklyReport | null {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const dateRange = { start: weekStart, end: weekEnd };
  
  const moodAnalytics = analyzeMoods(state.moodHistory || [], dateRange);
  const taskAnalytics = analyzeTasks(state.tasks, state.sessions, dateRange);
  const correlationAnalytics = analyzeCorrelation(moodAnalytics, taskAnalytics);

  // Return null if there's no data to analyze
  if (!moodAnalytics && !taskAnalytics) {
    return null;
  }

  const highlights: string[] = [];
  const recommendations: string[] = [];

  // Generate highlights only if we have data
  if (taskAnalytics && taskAnalytics.completionRate >= 80) {
    highlights.push(`🎯 Excellent ${taskAnalytics.completionRate}% task completion rate!`);
  }
  
  if (moodAnalytics && moodAnalytics.averageMood >= 4) {
    highlights.push(`😊 Maintained positive mood (${moodAnalytics.averageMood}/5)`);
  }

  if (taskAnalytics && taskAnalytics.totalFocusTime >= 180) { // 3+ hours
    highlights.push(`🧠 Focused for ${Math.round(taskAnalytics.totalFocusTime / 60 * 10) / 10} hours this week!`);
  }

  // Generate recommendations only if we have data
  if (taskAnalytics && taskAnalytics.completionRate < 60) {
    recommendations.push("Consider setting fewer daily tasks to improve completion rate");
  }

  if (moodAnalytics && moodAnalytics.averageMood < 3.5) {
    recommendations.push("Try incorporating mood-boosting activities into your routine");
  }

  if (taskAnalytics && taskAnalytics.averageSessionLength < 20) {
    recommendations.push("Gradually increase your focus session length for better flow states");
  }

  return {
    weekStart: weekStart.toISOString().split('T')[0],
    weekEnd: weekEnd.toISOString().split('T')[0],
    mood: moodAnalytics,
    tasks: taskAnalytics,
    correlation: correlationAnalytics,
    highlights,
    recommendations
  };
}

export function generateMonthlyReport(state: AppState, month: number, year: number): MonthlyReport | null {
  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0);
  
  const dateRange = { start: monthStart, end: monthEnd };
  
  const moodAnalytics = analyzeMoods(state.moodHistory || [], dateRange);
  const taskAnalytics = analyzeTasks(state.tasks, state.sessions, dateRange);
  const correlationAnalytics = analyzeCorrelation(moodAnalytics, taskAnalytics);

  // Return null if there's no data to analyze
  if (!moodAnalytics && !taskAnalytics) {
    return null;
  }

  // Generate weekly breakdown
  const weeklyBreakdown: (WeeklyReport | null)[] = [];
  let currentWeekStart = new Date(monthStart);
  
  while (currentWeekStart <= monthEnd) {
    const weekReport = generateWeeklyReport(state, currentWeekStart);
    weeklyBreakdown.push(weekReport);
    
    currentWeekStart = new Date(currentWeekStart);
    currentWeekStart.setDate(currentWeekStart.getDate() + 7);
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const achievements = state.achievements
    .filter(achievement => {
      const achievementDate = new Date(achievement.unlockedAt);
      return achievementDate >= monthStart && achievementDate <= monthEnd;
    })
    .map(achievement => achievement.title);

  const insights: string[] = [
    ...(moodAnalytics?.insights || []),
    ...(taskAnalytics?.insights || []),
    ...(correlationAnalytics?.insights || [])
  ];

  return {
    month: monthNames[month - 1],
    year,
    mood: moodAnalytics,
    tasks: taskAnalytics,
    correlation: correlationAnalytics,
    weeklyBreakdown,
    achievements,
    insights
  };
}