import React, { useState } from 'react';
import { Heart, TrendingUp, Brain, Calendar, ArrowLeft, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import MoodTracker from './MoodTracker';
import ConfidenceTracker from './ConfidenceTracker';
import { useApp } from '../contexts/AppContext';

interface WellnessViewProps {
  onBack?: () => void;
}

function WellnessView({ onBack }: WellnessViewProps) {
  const { state } = useApp();
  const [activeTracker, setActiveTracker] = useState<'mood' | 'confidence' | null>(null);

  // Calculate real wellness data from app state
  const moodHistory = state.moodHistory || [];
  const recentMoods = moodHistory.slice(-7); // Last 7 entries
  const avgMoodScore = recentMoods.length > 0 
    ? recentMoods.reduce((acc, mood) => acc + (mood.value || 3), 0) / recentMoods.length 
    : 0;
  
  // Get mood tracking streak (consecutive days)
  const moodStreak = getMoodStreak(moodHistory);
  
  // Calculate weekly tracking stats
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const thisWeekMoods = moodHistory.filter(mood => new Date(mood.time) >= weekStart);
  const uniqueMoodDays = [...new Set(thisWeekMoods.map(mood => new Date(mood.time).toISOString().split('T')[0]))].length;
  
  const wellnessStats = {
    moodScore: avgMoodScore,
    confidenceLevel: 0, // We don't have confidence data yet
    weeklyGrowth: 0, // We don't have historical comparison yet
    streakDays: moodStreak,
    totalSessions: moodHistory.length,
    weeklyMoodDays: uniqueMoodDays
  };

  function getMoodStreak(moods: any[]): number {
    if (moods.length === 0) return 0;
    
    // Group by date and find consecutive days
    const dates = moods.map(mood => new Date(mood.time).toISOString().split('T')[0]);
    const uniqueDates = [...new Set(dates)].sort().reverse(); // Most recent first
    
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    
    for (let i = 0; i < uniqueDates.length; i++) {
      const date = new Date(uniqueDates[i]);
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - i);
      const expectedDateString = expectedDate.toISOString().split('T')[0];
      
      if (uniqueDates[i] === expectedDateString) {
        streak = i + 1;
      } else {
        break;
      }
    }
    
    return streak;
  }

  const getMoodColor = (score: number) => {
    if (score >= 4) return 'text-green-600';
    if (score >= 3) return 'text-yellow-600';
    if (score >= 2) return 'text-orange-600';
    return 'text-red-600';
  };

  if (activeTracker === 'mood') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveTracker(null)}
            className="p-2"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-2xl font-bold">Mood Tracking</h1>
        </div>
        <MoodTracker compact={false} />
      </div>
    );
  }

  if (activeTracker === 'confidence') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveTracker(null)}
            className="p-2"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-2xl font-bold">Confidence Tracking</h1>
        </div>
        <ConfidenceTracker compact={false} />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-3 mb-4">
          {onBack && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="absolute left-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          )}
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold text-foreground">Wellness Dashboard</h1>
        <p className="text-muted-foreground">
          Track your emotional well-being and build confidence through mindful reflection
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="premium-card bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200/50 dark:border-green-700/30">
          <CardContent className="p-4 sm:p-5 text-center">
            <div className={`text-2xl font-bold mb-1 ${getMoodColor(wellnessStats.moodScore)}`}>
              {wellnessStats.moodScore > 0 ? `${wellnessStats.moodScore.toFixed(1)}/5` : '-'}
            </div>
            <div className="text-sm text-muted-foreground">Avg Mood</div>
          </CardContent>
        </Card>

        <Card className="premium-card bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-200/50 dark:border-blue-700/30">
          <CardContent className="p-4 sm:p-5 text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">
{wellnessStats.confidenceLevel > 0 ? `${wellnessStats.confidenceLevel}%` : '-'}
            </div>
            <div className="text-sm text-muted-foreground">Confidence</div>
          </CardContent>
        </Card>

        <Card className="premium-card bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200/50 dark:border-purple-700/30">
          <CardContent className="p-4 sm:p-5 text-center">
            <div className="text-2xl font-bold text-purple-600 mb-1">
{wellnessStats.weeklyGrowth > 0 ? `+${wellnessStats.weeklyGrowth}%` : '-'}
            </div>
            <div className="text-sm text-muted-foreground">Weekly Growth</div>
          </CardContent>
        </Card>

        <Card className="premium-card bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 border-orange-200/50 dark:border-orange-700/30">
          <CardContent className="p-4 sm:p-5 text-center">
            <div className="text-2xl font-bold text-orange-600 mb-1">
              {wellnessStats.streakDays}
            </div>
            <div className="text-sm text-muted-foreground">Day Streak</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Trackers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div onClick={() => setActiveTracker('mood')} className="cursor-pointer">
          <MoodTracker compact={true} />
        </div>
        
        <div onClick={() => setActiveTracker('confidence')} className="cursor-pointer">
          <ConfidenceTracker compact={true} />
        </div>
      </div>

      {/* Weekly Overview */}
      <Card className="premium-card bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-950/20 dark:to-gray-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            This Week's Journey
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 px-4 sm:px-6 pb-4 sm:pb-6">
          {/* Mood Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-500" />
                <span className="font-medium">Mood Tracking</span>
              </div>
              <Badge variant="outline" className="bg-green-100 text-green-700">
                {wellnessStats.weeklyMoodDays}/7 days
              </Badge>
            </div>
            <Progress value={(wellnessStats.weeklyMoodDays / 7) * 100} className="h-2" />
            <p className="text-sm text-muted-foreground">
              {wellnessStats.weeklyMoodDays > 0 
                ? wellnessStats.weeklyMoodDays >= 5 
                  ? "You've been consistently tracking your mood. Great self-awareness!" 
                  : "Keep building your mood tracking habit. Every check-in counts!"
                : "Start by tracking your mood today. Understanding your emotions is the first step to wellness."}
            </p>
          </div>

          {/* Confidence Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                <span className="font-medium">Confidence Building</span>
              </div>
              <Badge variant="outline" className="bg-blue-100 text-blue-700">
                0/7 days
              </Badge>
            </div>
            <Progress value={0} className="h-2" />
            <p className="text-sm text-muted-foreground">
              Confidence tracking coming soon! Track your mood for now to build self-awareness.
            </p>
          </div>

          {/* Focus Connection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-500" />
                <span className="font-medium">Focus & Well-being</span>
              </div>
              <Badge variant="outline" className="bg-purple-100 text-purple-700">
                {state.sessions.length > 0 ? 'Active' : 'Start Tracking'}
              </Badge>
            </div>
            <Progress value={state.sessions.length > 0 ? 75 : 0} className="h-2" />
            <p className="text-sm text-muted-foreground">
              {state.sessions.length > 0 
                ? "Your focus sessions are contributing to your overall well-being!"
                : "Complete focus sessions to see the connection with your well-being."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Insights & Tips */}
      <Card className="premium-card bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/20 dark:to-yellow-950/20 border-amber-200/50 dark:border-amber-700/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Personal Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 px-4 sm:px-6 pb-4 sm:pb-6">
          <div className="space-y-3">
            <div className="p-4 bg-white/60 dark:bg-card/60 rounded-lg border border-amber-200/50 dark:border-amber-700/30">
              <h4 className="font-medium text-amber-800 mb-2">🌱 Growth Pattern</h4>
              <p className="text-sm text-amber-700">
                Your confidence tends to be higher on days when you complete more tasks. 
                Consider setting smaller, achievable goals to build momentum.
              </p>
            </div>
            
            <div className="p-4 bg-white/60 dark:bg-card/60 rounded-lg border border-amber-200/50 dark:border-amber-700/30">
              <h4 className="font-medium text-amber-800 mb-2">🎯 Focus Connection</h4>
              <p className="text-sm text-amber-700">
                Your mood tracking shows you feel most positive after focused work sessions. 
                Try incorporating short breaks for reflection during your Pomodoros.
              </p>
            </div>
            
            <div className="p-4 bg-white/60 dark:bg-card/60 rounded-lg border border-amber-200/50 dark:border-amber-700/30">
              <h4 className="font-medium text-amber-800 mb-2">💡 Mindful Tip</h4>
              <p className="text-sm text-amber-700">
                Regular check-ins with yourself help build emotional intelligence. 
                Consider setting a daily reminder to pause and reflect on your feelings.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          onClick={() => setActiveTracker('mood')}
          className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
        >
          <Heart className="w-4 h-4 mr-2" />
          Track Mood
        </Button>
        
        <Button
          onClick={() => setActiveTracker('confidence')}
          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          Track Confidence
        </Button>
      </div>
    </div>
  );
}

export default React.memo(WellnessView);