import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar, TrendingUp, Heart, Target, BarChart3, Activity, Zap, Brain, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, ScatterChart, Scatter } from 'recharts';
import { useApp } from '../contexts/AppContext';
import { 
  analyzeMoods, 
  analyzeTasks, 
  analyzeCorrelation, 
  generateWeeklyReport, 
  generateMonthlyReport,
  getMoodValue,
  type WeeklyReport,
  type MonthlyReport 
} from '../utils/analytics';

type ViewType = 'week' | 'month' | 'overview';

const MOOD_COLORS = {
  '😊': '#FDE047', // Happy - Yellow
  '😌': '#86EFAC', // Calm - Green
  '🤔': '#93C5FD', // Thoughtful - Blue
  '🎯': '#A78BFA', // Focused - Purple
  '🌱': '#6EE7B7', // Growing - Emerald
  '🔥': '#F87171', // Motivated - Red
  '😤': '#FBBF24', // Frustrated - Amber
  '😴': '#C084FC', // Tired - Purple
  '😰': '#9CA3AF', // Anxious - Gray
  '🤗': '#F9A8D4', // Content - Pink
  '😢': '#60A5FA', // Sad - Blue
  '✨': '#DDD6FE', // Inspired - Purple
};

export function AnalyticsDashboard() {
  const { state } = useApp();
  const [viewType, setViewType] = useState<ViewType>('overview');
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Generate analytics data
  const weeklyReport = useMemo(() => {
    const weekStart = new Date(selectedDate);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Start of week
    return generateWeeklyReport(state, weekStart);
  }, [state, selectedDate]);

  const monthlyReport = useMemo(() => {
    return generateMonthlyReport(state, selectedDate.getMonth() + 1, selectedDate.getFullYear());
  }, [state, selectedDate]);

  // Only show real data for overview (no fake data)
  const overviewData = useMemo(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      
      // Only use real data - no fake data
      const completedTasks = state.tasks.filter(task => 
        task.completedAt && 
        new Date(task.completedAt).toDateString() === date.toDateString()
      ).length;
      
      const hasMood = state.mood && 
        new Date(state.mood.time).toDateString() === date.toDateString();
      
      return {
        date: date.toISOString().split('T')[0],
        mood: hasMood ? getMoodValue(state.mood!.emoji) : 0,
        productivity: completedTasks,
        focusTime: 0, // Will be calculated from real sessions
        tasksCompleted: completedTasks,
      };
    });
    
    return last30Days;
  }, [state]);

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setSelectedDate(newDate);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    setSelectedDate(newDate);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-card p-3 border border-border dark:border-glass-border rounded-lg shadow-lg dark:shadow-2xl backdrop-blur-sm">
          <p className="font-medium text-xs md:text-sm">{formatDate(label)}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-xs">
              {entry.name}: {entry.value}
              {entry.dataKey === 'mood' && entry.value > 0 && '/5'}
              {entry.dataKey === 'focusTime' && ' min'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const formatWeekRange = (selectedDate: Date) => {
    const weekStart = new Date(selectedDate);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    return {
      start: weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      end: weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    };
  };

  const formatMonthYear = (selectedDate: Date) => {
    return selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" />
            Analytics Dashboard
          </h1>
          <p className="text-muted-foreground">Track your mood, productivity, and growth patterns</p>
        </div>
        
        <Tabs value={viewType} onValueChange={(value) => setViewType(value as ViewType)}>
          <TabsList className="premium-card">
            <TabsTrigger value="overview" className="text-xs md:text-sm">Overview</TabsTrigger>
            <TabsTrigger value="week" className="text-xs md:text-sm">Week</TabsTrigger>
            <TabsTrigger value="month" className="text-xs md:text-sm">Month</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Tabs value={viewType} className="space-y-6">
        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Enhanced Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <Card className="premium-card hover:scale-105 transition-transform duration-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs md:text-sm font-medium flex items-center gap-1 md:gap-2">
                  <Heart className="w-3 h-3 md:w-4 md:h-4 text-pink-500" />
                  <span className="truncate">Avg Mood</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="text-lg md:text-2xl font-bold">
                  {overviewData.some(day => day.mood > 0) 
                    ? (overviewData.filter(day => day.mood > 0).reduce((sum, day) => sum + day.mood, 0) / 
                       overviewData.filter(day => day.mood > 0).length).toFixed(1) + '/5'
                    : '-'}
                </div>
                <p className="text-[10px] md:text-xs text-muted-foreground">Last 30 days</p>
              </CardContent>
            </Card>

            <Card className="premium-card hover:scale-105 transition-transform duration-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs md:text-sm font-medium flex items-center gap-1 md:gap-2">
                  <Target className="w-3 h-3 md:w-4 md:h-4 text-accent" />
                  <span className="truncate">Tasks/Day</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="text-lg md:text-2xl font-bold">
                  {overviewData.some(day => day.tasksCompleted > 0)
                    ? (overviewData.reduce((sum, day) => sum + day.tasksCompleted, 0) / 
                       overviewData.filter(day => day.tasksCompleted > 0).length || 1).toFixed(1)
                    : '0'}
                </div>
                <p className="text-[10px] md:text-xs text-muted-foreground">Average completed</p>
              </CardContent>
            </Card>

            <Card className="premium-card hover:scale-105 transition-transform duration-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs md:text-sm font-medium flex items-center gap-1 md:gap-2">
                  <Brain className="w-3 h-3 md:w-4 md:h-4 text-secondary" />
                  <span className="truncate">Focus Time</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="text-lg md:text-2xl font-bold">
                  {Math.round(state.sessions.reduce((acc, s) => acc + (s.duration || 0), 0) / Math.max(1, state.sessions.length))}
                </div>
                <p className="text-[10px] md:text-xs text-muted-foreground">Minutes/session</p>
              </CardContent>
            </Card>

            <Card className="premium-card hover:scale-105 transition-transform duration-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs md:text-sm font-medium flex items-center gap-1 md:gap-2">
                  <TrendingUp className="w-3 h-3 md:w-4 md:h-4 text-primary" />
                  <span className="truncate">Streak</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="text-lg md:text-2xl font-bold">{state.user?.streak || 0}</div>
                <p className="text-[10px] md:text-xs text-muted-foreground">Current streak</p>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Current Mood */}
          {state.mood && (
            <Card className="premium-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                  <Heart className="w-4 h-4 md:w-5 md:h-5" />
                  Current Mood
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="text-3xl md:text-4xl">{state.mood.emoji}</div>
                  <div className="flex-1">
                    <p className="font-medium capitalize text-sm md:text-base">{state.mood.word}</p>
                    <p className="text-xs md:text-sm text-muted-foreground">
                      Logged at {(state.mood.time instanceof Date ? state.mood.time : new Date(state.mood.time)).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Weekly Tab */}
        <TabsContent value="week" className="space-y-6">
          {/* Week Navigation */}
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={() => navigateWeek('prev')}>
              <ChevronLeft className="w-4 h-4" />
              Previous Week
            </Button>
            <h2 className="font-semibold">
              {(() => {
                const weekRange = formatWeekRange(selectedDate);
                return `${weekRange.start} to ${weekRange.end}`;
              })()}
            </h2>
            <Button variant="outline" size="sm" onClick={() => navigateWeek('next')}>
              Next Week
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {weeklyReport ? (
            <>
              {/* Enhanced Week Highlights */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                <Card className="premium-card hover:scale-105 transition-transform duration-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs md:text-sm font-medium truncate">Completion Rate</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="text-lg md:text-2xl font-bold text-accent">
                      {weeklyReport.tasks?.completionRate?.toFixed(1) || '0'}%
                    </div>
                  </CardContent>
                </Card>

                <Card className="premium-card hover:scale-105 transition-transform duration-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs md:text-sm font-medium truncate">Average Mood</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="text-lg md:text-2xl font-bold text-pink-500">
                      {weeklyReport.mood?.averageMood ? `${weeklyReport.mood.averageMood.toFixed(1)}/5` : '-'}
                    </div>
                  </CardContent>
                </Card>

                <Card className="premium-card hover:scale-105 transition-transform duration-200 col-span-2 md:col-span-1">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs md:text-sm font-medium truncate">Focus Time</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="text-lg md:text-2xl font-bold text-secondary">
                      {weeklyReport.tasks?.totalFocusTime ? Math.round(weeklyReport.tasks.totalFocusTime / 60) : '0'}h
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced Week Insights */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                <Card className="premium-card">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                      <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
                      Highlights
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {weeklyReport.highlights && weeklyReport.highlights.length > 0 ? (
                        weeklyReport.highlights.map((highlight, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <span className="text-accent text-sm">•</span>
                            <span className="text-xs md:text-sm">{highlight}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs md:text-sm text-muted-foreground italic">
                          Complete more tasks and track your mood to see highlights!
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="premium-card">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                      <Target className="w-4 h-4 md:w-5 md:h-5" />
                      Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {weeklyReport.recommendations && weeklyReport.recommendations.length > 0 ? (
                        weeklyReport.recommendations.map((rec, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <span className="text-primary text-sm">•</span>
                            <span className="text-xs md:text-sm">{rec}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs md:text-sm text-muted-foreground italic">
                          You're doing great! Keep up the excellent work.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced Week Charts */}
              {weeklyReport.tasks?.productivityTrends && weeklyReport.tasks.productivityTrends.length > 0 && (
                <Card className="premium-card">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base md:text-lg">Daily Productivity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={weeklyReport.tasks.productivityTrends}>
                        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                        <XAxis dataKey="date" tickFormatter={formatDate} fontSize={10} />
                        <YAxis fontSize={10} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar 
                          dataKey="tasksCompleted" 
                          fill="#2BD89A" 
                          name="Tasks" 
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card className="premium-card">
              <CardContent className="p-8 text-center">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-2">No weekly data yet</h3>
                <p className="text-sm text-muted-foreground">
                  Start completing tasks and tracking your mood to see weekly analytics!
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Monthly Tab */}
        <TabsContent value="month" className="space-y-6">
          {/* Month Navigation */}
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
              <ChevronLeft className="w-4 h-4" />
              Previous Month
            </Button>
            <h2 className="font-semibold">
              {formatMonthYear(selectedDate)}
            </h2>
            <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
              Next Month
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {monthlyReport ? (
            <>
              {/* Enhanced Month Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                <Card className="premium-card hover:scale-105 transition-transform duration-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs md:text-sm font-medium truncate">Monthly Completion</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="text-lg md:text-2xl font-bold text-accent">
                      {monthlyReport.tasks?.completionRate?.toFixed(1) || '0'}%
                    </div>
                  </CardContent>
                </Card>

                <Card className="premium-card hover:scale-105 transition-transform duration-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs md:text-sm font-medium truncate">Avg Daily Tasks</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="text-lg md:text-2xl font-bold text-primary">
                      {monthlyReport.tasks?.averageTasksPerDay?.toFixed(1) || '0'}
                    </div>
                  </CardContent>
                </Card>

                <Card className="premium-card hover:scale-105 transition-transform duration-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs md:text-sm font-medium truncate">Total Focus Time</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="text-lg md:text-2xl font-bold text-secondary">
                      {monthlyReport.tasks?.totalFocusTime ? Math.round(monthlyReport.tasks.totalFocusTime / 60) : '0'}h
                    </div>
                  </CardContent>
                </Card>

                <Card className="premium-card hover:scale-105 transition-transform duration-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs md:text-sm font-medium truncate">Mood Streak</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="text-lg md:text-2xl font-bold text-pink-500">
                      {monthlyReport.mood?.streaks?.longest || '0'} days
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced Month Insights */}
              <Card className="premium-card">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                    <Brain className="w-4 h-4 md:w-5 md:h-5" />
                    Monthly Insights
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2 text-sm md:text-base">Key Insights</h4>
                      <div className="space-y-2">
                        {monthlyReport.insights && monthlyReport.insights.length > 0 ? (
                          monthlyReport.insights.slice(0, 3).map((insight, index) => (
                            <div key={index} className="flex items-start gap-2">
                              <span className="text-primary text-sm">•</span>
                              <span className="text-xs md:text-sm">{insight}</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs md:text-sm text-muted-foreground italic">
                            Track your progress to see insights!
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {monthlyReport.achievements && monthlyReport.achievements.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2 text-sm md:text-base">Achievements Unlocked</h4>
                        <div className="space-y-1">
                          {monthlyReport.achievements.map((achievement, index) => (
                            <Badge key={index} variant="secondary" className="mr-1 mb-1 text-[10px] md:text-xs">
                              🏆 {achievement}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="premium-card">
              <CardContent className="p-8 text-center">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-2">No monthly data yet</h3>
                <p className="text-sm text-muted-foreground">
                  Start completing tasks and tracking your mood to see monthly analytics!
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}