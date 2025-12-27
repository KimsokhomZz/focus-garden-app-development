import React, { useState, useMemo, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { BarChart3, User, TrendingUp, Trophy, Target, Sparkles, Crown, Calendar, Clock, Activity, Heart, Zap, Award, CheckCircle, Focus, Timer, Flame } from 'lucide-react';
import { LevelDetails } from './LevelDetails';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { useApp } from '../contexts/AppContext';
import { getLevelInfoByXP, getProgressToNextLevel } from '../utils/levelSystem';

function AnalyticsView() {
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState('overview');

  // Handle tab change with immediate activation
  const handleTabChange = useCallback((value: string) => {
    // Force immediate state update
    setActiveTab(value);
  }, []);

  if (!state.user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-lg font-semibold mb-2">Analytics Unavailable</h2>
          <p className="text-muted-foreground">Create an account to track your progress and analytics.</p>
        </div>
      </div>
    );
  }

  const currentLevelInfo = getLevelInfoByXP(state.user.xp);
  const progress = getProgressToNextLevel(state.user.xp);

  // Enhanced analytics calculations
  const analytics = useMemo(() => {
    // Time-based filtering
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeek = new Date(today.getTime() - (7 * 24 * 60 * 60 * 1000));
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Task analytics
    const totalTasks = state.tasks.length;
    const completedTasks = state.tasks.filter(t => t.done).length;
    const todayTasks = state.tasks.filter(t => 
      t.completedAt && new Date(t.completedAt).toDateString() === today.toDateString()
    ).length;
    const weeklyTasks = state.tasks.filter(t => 
      t.completedAt && new Date(t.completedAt) >= thisWeek
    ).length;
    const monthlyTasks = state.tasks.filter(t => 
      t.completedAt && new Date(t.completedAt) >= thisMonth
    ).length;

    // Focus session analytics
    const totalSessions = state.sessions.filter(s => s.end).length;
    const totalFocusTime = state.sessions
      .filter(s => s.end)
      .reduce((total, session) => total + (session.duration || 0), 0);
    const avgSessionLength = totalSessions > 0 ? Math.round(totalFocusTime / totalSessions) : 0;
    const weeklyFocusTime = state.sessions
      .filter(s => s.end && new Date(s.start) >= thisWeek)
      .reduce((total, session) => total + (session.duration || 0), 0);

    // Productivity metrics
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const dailyAvg = monthlyTasks > 0 ? Math.round(monthlyTasks / 30) : 0;
    const weeklyAvg = weeklyTasks > 0 ? Math.round(weeklyTasks / 7) : 0;

    // Streak and consistency
    const currentStreak = state.user?.streak || 0;
    const bestStreak = Math.max(currentStreak, 3); // Mock best streak
    
    // Garden and achievements
    const totalPlants = state.plants.length;
    const totalAchievements = state.achievements.length;
    const recentPlants = state.plants.filter(p => 
      new Date(p.collectedAt) >= thisWeek
    ).length;

    // Mood and wellness (if available)
    const hasMoodToday = state.mood && 
      new Date(state.mood.time).toDateString() === today.toDateString();
    const todayMoodValue = hasMoodToday ? 4.2 : null; // Mock mood value

    return {
      tasks: {
        total: totalTasks,
        completed: completedTasks,
        today: todayTasks,
        weekly: weeklyTasks,
        monthly: monthlyTasks,
        completionRate,
        dailyAvg,
        weeklyAvg
      },
      focus: {
        totalSessions,
        totalTime: totalFocusTime,
        avgLength: avgSessionLength,
        weeklyTime: weeklyFocusTime,
        dailyAvg: Math.round(weeklyFocusTime / 7)
      },
      streaks: {
        current: currentStreak,
        best: bestStreak
      },
      garden: {
        totalPlants,
        recentPlants,
        totalAchievements
      },
      mood: {
        hasToday: hasMoodToday,
        todayValue: todayMoodValue
      }
    };
  }, [state]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" />
            Progress & Analytics
          </h1>
          <p className="text-muted-foreground">Track your growth, level progression, and productivity insights</p>
        </div>
      </div>

      {/* Enhanced Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card className="premium-card hover:scale-105 transition-transform duration-200">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-primary/20 to-primary/10 dark:from-primary/30 dark:to-primary/20 rounded-lg flex items-center justify-center">
                <Crown className="w-4 h-4 md:w-5 md:h-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs md:text-sm font-medium truncate">Current Level</p>
                <p className="text-lg md:text-xl font-bold">{currentLevelInfo.level}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground truncate">{currentLevelInfo.title}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="premium-card hover:scale-105 transition-transform duration-200">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-secondary/20 to-secondary/10 dark:from-secondary/30 dark:to-secondary/20 rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-secondary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs md:text-sm font-medium truncate">Total XP</p>
                <p className="text-lg md:text-xl font-bold">{state.user.xp.toLocaleString()}</p>
                {!progress.isMaxLevel && (
                  <p className="text-[10px] md:text-xs text-muted-foreground truncate">{progress.needed} to next</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="premium-card hover:scale-105 transition-transform duration-200">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-accent/20 to-accent/10 dark:from-accent/30 dark:to-accent/20 rounded-lg flex items-center justify-center">
                <Flame className="w-4 h-4 md:w-5 md:h-5 text-accent" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs md:text-sm font-medium truncate">Streak</p>
                <p className="text-lg md:text-xl font-bold">{analytics.streaks.current}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground truncate">days strong</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="premium-card hover:scale-105 transition-transform duration-200">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-yellow-200 to-orange-200 dark:from-yellow-900/40 dark:to-orange-900/40 rounded-lg flex items-center justify-center">
                <Trophy className="w-4 h-4 md:w-5 md:h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs md:text-sm font-medium truncate">Achievements</p>
                <p className="text-lg md:text-xl font-bold">{analytics.garden.totalAchievements}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground truncate">unlocked</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Main Content Tabs */}
      <Tabs 
        value={activeTab} 
        onValueChange={handleTabChange} 
        className="space-y-4 md:space-y-6"
      >
        <TabsList className="premium-card grid w-full grid-cols-3 p-1 md:p-1.5 h-auto min-h-[44px] md:min-h-[48px] bg-white/95 dark:bg-card/95 backdrop-blur-md border border-primary/15 dark:border-primary/20 shadow-lg shadow-primary/5 dark:shadow-primary/10 rounded-2xl">
          <TabsTrigger 
            value="overview"
            data-active={activeTab === 'overview' ? 'true' : 'false'}
            className="analytics-tab-trigger flex items-center gap-1 md:gap-2 py-2.5 md:py-3 px-2 md:px-3 text-xs md:text-sm font-medium rounded-xl transition-all duration-75 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md hover:bg-primary/5 active:scale-95 touch-feedback"
          >
            <TrendingUp className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" />
            <span className="hidden sm:inline truncate">Overview</span>
            <span className="sm:hidden text-[10px] font-semibold truncate leading-tight">Over</span>
          </TabsTrigger>
          <TabsTrigger 
            value="levels"
            data-active={activeTab === 'levels' ? 'true' : 'false'}
            className="analytics-tab-trigger flex items-center gap-1 md:gap-2 py-2.5 md:py-3 px-2 md:px-3 text-xs md:text-sm font-medium rounded-xl transition-all duration-75 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md hover:bg-primary/5 active:scale-95 touch-feedback"
          >
            <Crown className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" />
            <span className="hidden sm:inline truncate">Level System</span>
            <span className="sm:hidden text-[10px] font-semibold truncate leading-tight">Levels</span>
          </TabsTrigger>
          <TabsTrigger 
            value="analytics"
            data-active={activeTab === 'analytics' ? 'true' : 'false'}
            className="analytics-tab-trigger flex items-center gap-1 md:gap-2 py-2.5 md:py-3 px-2 md:px-3 text-xs md:text-sm font-medium rounded-xl transition-all duration-75 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md hover:bg-primary/5 active:scale-95 touch-feedback"
          >
            <BarChart3 className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" />
            <span className="hidden sm:inline truncate">Analytics</span>
            <span className="sm:hidden text-[10px] font-semibold truncate leading-tight">Charts</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="analytics-tab-content space-y-4 md:space-y-6">
          {/* Current Level Display */}
          <LevelDetails compact={true} />

          {/* Enhanced Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <Card className="premium-card">
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/40 dark:to-blue-800/40 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs md:text-sm font-medium truncate">Tasks Today</p>
                    <p className="text-lg md:text-xl font-bold">{analytics.tasks.today}</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground truncate">{analytics.tasks.completionRate}% overall</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="premium-card">
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/40 dark:to-purple-800/40 rounded-lg flex items-center justify-center">
                    <Focus className="w-4 h-4 md:w-5 md:h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs md:text-sm font-medium truncate">Focus Time</p>
                    <p className="text-lg md:text-xl font-bold">{Math.round(analytics.focus.totalTime / 60)}h</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground truncate">{analytics.focus.avgLength}m avg</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="premium-card">
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/40 dark:to-green-800/40 rounded-lg flex items-center justify-center">
                    <Activity className="w-4 h-4 md:w-5 md:h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs md:text-sm font-medium truncate">Weekly Avg</p>
                    <p className="text-lg md:text-xl font-bold">{analytics.tasks.weeklyAvg}</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground truncate">tasks/day</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="premium-card">
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-pink-100 to-pink-200 dark:from-pink-900/40 dark:to-pink-800/40 rounded-lg flex items-center justify-center">
                    <Heart className="w-4 h-4 md:w-5 md:h-5 text-pink-600 dark:text-pink-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs md:text-sm font-medium truncate">Mood Today</p>
                    <p className="text-lg md:text-xl font-bold">
                      {analytics.mood.hasToday ? "😊" : "—"}
                    </p>
                    <p className="text-[10px] md:text-xs text-muted-foreground truncate">
                      {analytics.mood.hasToday ? "logged" : "not set"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            <Card className="premium-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                  <Trophy className="w-4 h-4 md:w-5 md:h-5 text-yellow-500" />
                  Recent Achievements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-3 sm:px-6 pb-3 sm:pb-6">
                {state.achievements.length > 0 ? (
                  <div className="space-y-3">
                    {state.achievements
                      .slice(-3)
                      .reverse()
                      .map((achievement) => (
                        <div key={achievement.id} className="flex items-start gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 rounded-lg">
                          <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-sm">
                            🏆
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-xs md:text-sm">{achievement.title}</p>
                            <p className="text-[10px] md:text-xs text-muted-foreground truncate">{achievement.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5">+{achievement.xp} XP</Badge>
                              <span className="text-[10px] text-muted-foreground">
                                {new Date(achievement.unlockedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-6 md:py-8">
                    <Trophy className="w-10 h-10 md:w-12 md:h-12 text-muted-foreground/50 mx-auto mb-2" />
                    <p className="text-xs md:text-sm text-muted-foreground">No achievements yet</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground">Complete tasks and maintain streaks to earn achievements!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="premium-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                  <Calendar className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                  This Week
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-3 sm:px-6 pb-3 sm:pb-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs md:text-sm text-muted-foreground">Tasks Completed</span>
                    <span className="font-semibold text-sm md:text-base">{analytics.tasks.weekly}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs md:text-sm text-muted-foreground">Focus Sessions</span>
                    <span className="font-semibold text-sm md:text-base">{analytics.focus.totalSessions}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs md:text-sm text-muted-foreground">Plants Grown</span>
                    <span className="font-semibold text-sm md:text-base">{analytics.garden.recentPlants}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs md:text-sm text-muted-foreground">Focus Time</span>
                    <span className="font-semibold flex items-center gap-1 text-sm md:text-base">
                      <Timer className="w-3 h-3 md:w-4 md:h-4 text-secondary" />
                      {Math.round(analytics.focus.weeklyTime / 60)}h {analytics.focus.weeklyTime % 60}m
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Level Progress */}
          <Card className="premium-card">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                Level Up Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
              {progress.isMaxLevel ? (
                <div className="text-center py-6">
                  <Crown className="w-10 h-10 md:w-12 md:h-12 text-yellow-500 mx-auto mb-3" />
                  <p className="font-semibold text-sm md:text-base mb-2">Maximum Level Reached!</p>
                  <p className="text-xs md:text-sm text-muted-foreground">You've achieved the highest level in Focus Garden. Amazing work! 🌟</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs md:text-sm text-muted-foreground">Progress to Level {currentLevelInfo.level + 1}</span>
                    <span className="font-semibold text-sm md:text-base">{Math.round(progress.percentage)}%</span>
                  </div>
                  <Progress 
                    value={progress.percentage} 
                    className="h-2 md:h-3 bg-muted dark:bg-muted/50" 
                  />
                  <div className="flex justify-between items-center text-xs md:text-sm">
                    <span className="text-muted-foreground">
                      {progress.current.toLocaleString()} XP
                    </span>
                    <span className="text-muted-foreground">
                      {(progress.current + progress.needed).toLocaleString()} XP
                    </span>
                  </div>
                  <div className="bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/5 dark:to-secondary/5 p-3 md:p-4 rounded-lg">
                    <p className="text-xs md:text-sm text-center">
                      <span className="font-semibold text-primary">{progress.needed.toLocaleString()} XP</span> more to reach Level {currentLevelInfo.level + 1}!
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="levels" className="analytics-tab-content space-y-4 md:space-y-6">
          <LevelDetails showAllLevels={true} />
        </TabsContent>

        <TabsContent value="analytics" className="analytics-tab-content space-y-4 md:space-y-6">
          <AnalyticsDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AnalyticsView;